# Notification System Design

## Stage 1

### Core Actions
1. **Fetch Notifications**: Retrieve a paginated list of notifications for a student.
2. **Mark as Read**: Mark a specific notification or all notifications as read.
3. **Fetch Priority Notifications**: Retrieve a list of high-priority unread notifications.

### REST API Endpoints
**1. Fetch Notifications**
- **Endpoint**: `GET /api/v1/notifications`
- **Headers**: `Authorization: Bearer <token>`
- **Query Parameters**: `limit` (int), `page` (int), `notification_type` (string)
- **Response**:
```json
{
  "notifications": [
    {
      "id": "uuid",
      "type": "Placement",
      "message": "Interview scheduled",
      "timestamp": "2026-05-16T10:00:00Z",
      "isRead": false
    }
  ],
  "total": 1
}
```

**2. Mark Notification as Read**
- **Endpoint**: `PATCH /api/v1/notifications/{id}/read`
- **Headers**: `Authorization: Bearer <token>`
- **Request Body**: `{"isRead": true}`
- **Response**: `204 No Content`

### Real-Time Mechanism
**Server-Sent Events (SSE)** is the ideal mechanism for real-time notifications. Since notifications are mostly a one-way data flow (Server -> Client), SSE is much lighter and easier to scale than WebSockets. When the client logs in, it opens an SSE connection, and the server pushes new notification payloads over this connection as they arrive.

---

## Stage 2

### Persistent Storage Choice
I recommend a **Relational Database (SQL)** like **PostgreSQL**. Notifications typically have a well-defined schema, and SQL handles structured data, relationships (Students <-> Notifications), and complex querying with filtering/sorting extremely well. PostgreSQL also supports table partitioning, which is essential for scaling time-series-like notification data.

### DB Schema
- `students` (id UUID PK, name VARCHAR, email VARCHAR)
- `notifications` (id UUID PK, type ENUM, message TEXT, created_at TIMESTAMP)
- `student_notifications` (student_id UUID FK, notification_id UUID FK, is_read BOOLEAN DEFAULT FALSE, PRIMARY KEY (student_id, notification_id))

### Scaling Problems & Solutions
**Problem**: The `student_notifications` table will grow exponentially. With 50,000 students receiving 10 notifications a day, the table will have millions of rows in weeks, causing slow index traversal and writes.
**Solution**:
1. **Partitioning**: Partition the `student_notifications` table by `created_at` (e.g., monthly). This keeps active index sizes small.
2. **Archiving**: Move notifications older than 6 months to cold storage.

### Example Queries
```sql
-- Fetch Unread Notifications
SELECT n.id, n.type, n.message, n.created_at 
FROM notifications n
JOIN student_notifications sn ON n.id = sn.notification_id
WHERE sn.student_id = ? AND sn.is_read = false
ORDER BY n.created_at DESC LIMIT 20 OFFSET 0;
```

---

## Stage 3

### Query Analysis
```sql
SELECT * FROM notifications WHERE studentID = 1042 AND isRead = false ORDER BY createdAt ASC;
```
1. **Is it accurate?**: It correctly filters unread notifications, but orders by `createdAt ASC` (oldest first). Users typically want to see the newest notifications first (`DESC`). It also lacks pagination (`LIMIT`), which could return thousands of rows.
2. **Why is this slow?**: Without a composite index, the database will perform a full table scan or index scan over all rows for the student, loading them into memory to sort.
3. **What to change & Computation Cost**:
   - Change: `ORDER BY createdAt DESC LIMIT 20;`
   - Add Index: `CREATE INDEX idx_student_unread ON notifications (studentID, isRead, createdAt DESC);`
   - Cost: Drops from `O(N)` (scanning all records) to `O(log N)` for the index lookup plus `O(1)` to fetch the limited 20 rows.
4. **Adding indexes on every column?**: This is highly ineffective. Every index must be updated on every `INSERT`/`UPDATE`/`DELETE`. Indexing every column drastically increases write latency and storage costs while providing no read benefit for queries that don't filter by those columns.

### Placement Query
```sql
SELECT DISTINCT studentID 
FROM notifications 
WHERE notificationType = 'Placement' AND createdAt >= NOW() - INTERVAL '7 days';
```

---

## Stage 4

### Performance Improvement Strategies
**Solution**: Introduce an In-Memory Cache (e.g., **Redis**).
1. Instead of hitting the DB on every page load, cache the unread notification count and the first page (top 20) of notifications for active students.
2. When a new notification is generated, write to the DB and update the Redis cache asynchronously.

**Tradeoffs**:
- **Pros**: Drastically reduces database load and provides single-digit millisecond latency.
- **Cons**: Redis consumes RAM, which is more expensive than disk storage. Cache invalidation logic can be complex, potentially leading to stale notification counts if out-of-sync.

---

## Stage 5

### Shortcomings of the Pseudocode
The current pseudocode is **synchronous and sequential**.
1. Looping through 50,000 students and making network calls (`send_email`, `push_to_app`) will take a long time, tying up the server thread and potentially causing a timeout.
2. If it fails midway (e.g., at student 25,000), the process crashes. There's no mechanism to resume, and rerunning it will send duplicates to the first 24,999 students.
3. Saving to DB and sending emails shouldn't be coupled synchronously in the loop.

### Handling Mid-way Failures
If it failed for 200 students, we need a robust retry mechanism. With the current logic, identifying the 200 failed students is difficult. By shifting to an asynchronous Message Queue, failed tasks are pushed to a Dead Letter Queue (DLQ) and can be easily retried without affecting successful sends.

### Redesign & Revised Pseudocode
Use a **Message Broker (RabbitMQ / Kafka / Redis PubSub)**. The main thread should bulk-insert the notification payload to the DB, and then enqueue 50,000 lightweight tasks. Background workers will consume these tasks independently.

```python
function notify_all(student_ids: array, message: string):
    # 1. Save core notification payload to DB once
    notification_id = save_notification_to_db(message)
    
    # 2. Bulk insert mapping for all students (fast)
    batch_insert_student_notifications(student_ids, notification_id)
    
    # 3. Asynchronously enqueue tasks
    for student_id in student_ids:
        enqueue_task("deliver_notification", student_id, message)

# This runs on background worker nodes
function process_task(student_id: string, message: string):
    try:
        send_email(student_id, message)
        push_to_app(student_id, message)
    except DeliveryFailedError as e:
        log_error("backend", "error", "service", f"Failed to notify {student_id}")
        enqueue_task_with_delay("deliver_notification", student_id, message) # Retry mechanism
```

---

## Stage 6

### Approach to Maintaining Top 10 Efficiently
The priority algorithm states that weight is (`Placement` > `Result` > `Event`) and tie-breakers use recency (`Timestamp` descending).
If we are streaming thousands of notifications in real-time, sorting the entire list `O(N log N)` repeatedly is inefficient. 
Instead, we can maintain the top 10 using a **Min-Heap (Priority Queue)** of size 10. 
- When a new notification arrives, we compare it with the root of the Min-Heap (the least important notification among the top 10). 
- If the new notification has a higher priority, we extract the root and insert the new notification.
- This allows maintaining the top 10 dynamically in `O(log K)` time (where K=10, so essentially `O(1)`).

*(For the implementation of fetching and prioritizing notifications, refer to the `notification_app_be` code.)*
