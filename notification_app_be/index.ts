import express, { Request, Response } from 'express';
import cors from 'cors';
import { Log, initLogger } from 'logging_middleware';

const app = express();
app.use(cors());
app.use(express.json());

let AUTH_TOKEN = '';
const BASE_URL = 'http://4.224.186.213/evaluation-service/notifications';

async function authenticate() {
    try {
        const authReq = {
            email: 'arunadhithya.v2022@vitstudent.ac.in',
            name: 'arun adhithya v',
            rollNo: '22mis0133',
            accessCode: 'SfFuWg',
            clientID: '5e631ed1-a51d-49a9-a1d9-a50d20d8cbd2',
            clientSecret: 'kCCQpqyRWqPgEBhb'
        };
        const res = await fetch('http://4.224.186.213/evaluation-service/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(authReq)
        });
        const data = await res.json();
        AUTH_TOKEN = data.access_token;
        initLogger(AUTH_TOKEN);
        console.log('Successfully authenticated and got fresh token.');
    } catch (e) {
        console.error('Failed to authenticate:', e);
    }
}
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
        Log('backend', 'info', 'controller', 'Fetched notifications');
        res.json(data);
    } catch (error: any) {
        Log('backend', 'error', 'controller', 'Fetch notifications failed');
        res.status(500).json({ error: error.message });
    }
});

// Stage 6: Get Priority Notifications
app.get('/api/notifications/priority', async (req: Request, res: Response) => {
    try {
        // Fetch multiple pages to get a larger pool for prioritization
        const allNotifications: Notification[] = [];
        for (let page = 1; page <= 5; page++) {
            const response = await fetch(`${BASE_URL}?limit=10&page=${page}`, {
                headers: { 'Authorization': `Bearer ${AUTH_TOKEN}` }
            });
            if (!response.ok) break;
            const data = await response.json();
            const items: Notification[] = data.notifications || [];
            if (items.length === 0) break;
            allNotifications.push(...items);
        }

        // Sort by weight first (descending), then by Timestamp (descending)
        allNotifications.sort((a, b) => {
            const weightA = typeWeights[a.Type] || 0;
            const weightB = typeWeights[b.Type] || 0;
            if (weightA !== weightB) {
                return weightB - weightA;
            }
            return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
        });

        // Return top 10
        const top10 = allNotifications.slice(0, 10);
        
        Log('backend', 'info', 'controller', `Top 10 from ${allNotifications.length} total`);
        res.json({ notifications: top10 });
    } catch (error: any) {
        Log('backend', 'error', 'controller', 'Priority fetch failed');
        res.status(500).json({ error: error.message });
    }
});

const PORT = 3001;

async function startServer() {
    await authenticate();
    const server = app.listen(PORT, () => {
        console.log(`Backend server running on http://localhost:${PORT}`);
        Log('backend', 'info', 'service', `Server started on port ${PORT}`);
    });

    server.on('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'EADDRINUSE') {
            console.error(`Port ${PORT} is already in use. Please kill the existing process and restart.`);
        } else {
            console.error('Server error:', err);
        }
        process.exit(1);
    });
}

startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
});
