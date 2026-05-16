import express, { Request, Response } from 'express';
import cors from 'cors';
import { Log } from 'logging_middleware';

const app = express();
app.use(cors());
app.use(express.json());

const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhcnVuYWRoaXRoeWEudjIwMjJAdml0c3R1ZGVudC5hYy5pbiIsImV4cCI6MTc3ODkyNzY1OSwiaWF0IjoxNzc4OTI2NzU5LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiNjQ4YTZiNzUtY2QwZi00MzNhLWExNTQtNjEyNGVmODkyNzIwIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiYXJ1biBhZGhpdGh5YSB2Iiwic3ViIjoiNWU2MzFlZDEtYTUxZC00OWE5LWExZDktYTUwZDIwZDhjYmQyIn0sImVtYWlsIjoiYXJ1bmFkaGl0aHlhLnYyMDIyQHZpdHN0dWRlbnQuYWMuaW4iLCJuYW1lIjoiYXJ1biBhZGhpdGh5YSB2Iiwicm9sbE5vIjoiMjJtaXMwMTMzIiwiYWNjZXNzQ29kZSI6IlNmRnVXZyIsImNsaWVudElEIjoiNWU2MzFlZDEtYTUxZC00OWE5LWExZDktYTUwZDIwZDhjYmQyIiwiY2xpZW50U2VjcmV0Ijoia0NDUXBxeVJXcVBnRUJoYiJ9.lNiCX3UnqcxaNagmcp1eDzRouscj0Rm62KcsSCpdTm0';
const BASE_URL = 'http://4.224.186.213/evaluation-service/notifications';

interface Notification {
    ID: string;
    Type: string;
    Message: string;
    Timestamp: string;
}

const typeWeights: Record<string, number> = {
    'Placement': 3,
    'Result': 2,
    'Event': 1
};

// Proxy to fetch all notifications
app.get('/api/notifications', async (req: Request, res: Response) => {
    try {
        const queryParams = new URLSearchParams(req.query as any).toString();
        const url = queryParams ? `${BASE_URL}?${queryParams}` : BASE_URL;

        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch notifications: ${response.statusText}`);
        }

        const data = await response.json();
        Log('backend', 'info', 'controller', `Fetched notifications successfully with query: ${queryParams}`);
        res.json(data);
    } catch (error: any) {
        Log('backend', 'error', 'controller', `Error fetching notifications: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
});

// Stage 6: Get Priority Notifications
app.get('/api/notifications/priority', async (req: Request, res: Response) => {
    try {
        // Fetch a large batch to prioritize
        const response = await fetch(`${BASE_URL}?limit=100`, {
            headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch notifications: ${response.statusText}`);
        }

        const data = await response.json();
        const notifications: Notification[] = data.notifications || [];

        // Sort by weight first (descending), then by Timestamp (descending)
        notifications.sort((a, b) => {
            const weightA = typeWeights[a.Type] || 0;
            const weightB = typeWeights[b.Type] || 0;
            if (weightA !== weightB) {
                return weightB - weightA;
            }
            return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
        });

        // Return top 10
        const top10 = notifications.slice(0, 10);
        
        Log('backend', 'info', 'controller', 'Fetched and computed top 10 priority notifications');
        res.json({ notifications: top10 });
    } catch (error: any) {
        Log('backend', 'error', 'controller', `Error fetching priority notifications: ${error.message}`);
        res.status(500).json({ error: error.message });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
    Log('backend', 'info', 'service', `Backend server started on port ${PORT}`);
});
