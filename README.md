# Campus Notification Platform

A full-stack campus notification system that delivers real-time updates about Placements, Events, and Results to students. Built with TypeScript, React, Express, and Material UI.

## Project Structure

```
├── logging_middleware/        # Reusable logging package (TypeScript)
├── notification_system_design.md  # System architecture and design decisions
├── notification_app_be/       # Express.js REST API backend
├── notification_app_fe/       # React + Vite frontend (Material UI)
└── .gitignore
```

## Getting Started

### Prerequisites
- Node.js v18+
- npm

### 1. Install dependencies

```bash
# Backend
cd notification_app_be
npm install

# Frontend
cd ../notification_app_fe
npm install
```

### 2. Run the backend

```bash
cd notification_app_be
npm start
```

Server starts at `http://localhost:3001`

### 3. Run the frontend

Open a **new terminal**:

```bash
cd notification_app_fe
npm run dev
```

Frontend runs at `http://localhost:3000`

---

## Features

- **All Notifications** — paginated list with type and limit filters
- **Priority Inbox** — top 10 notifications ranked by importance (Placement > Result > Event) and recency
- **Read / Unread tracking** — new notifications are highlighted; clicking marks them as read (persisted via localStorage)
- **Responsive design** — works on both desktop and mobile

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | Fetch notifications (supports `limit`, `page`, `notification_type`) |
| GET | `/api/notifications/priority` | Fetch top 10 priority-ranked notifications |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite, Material UI |
| Backend | Node.js, Express 5, TypeScript, ts-node |
| Logging | Custom reusable middleware package |
