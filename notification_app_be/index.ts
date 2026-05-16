import express, { Request, Response } from 'express';
import cors from 'cors';
import { Log, initLogger } from 'logging_middleware';

const app = express();
app.use(cors());
app.use(express.json());

let AUTH_TOKEN = '';
const NOTIFICATIONS_API = 'http://4.224.186.213/evaluation-service/notifications';

// Fetch a fresh access token using stored credentials
async function authenticate() {
    try {
        const credentials = {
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
            body: JSON.stringify(credentials)
        });

        const data = await res.json();
        AUTH_TOKEN = data.access_token;
        initLogger(AUTH_TOKEN);
        console.log('Auth token refreshed successfully.');
    } catch (err) {
        console.error('Authentication failed:', err);
    }
}

interface Notification {
    ID: string;
    Type: string;
    Message: string;
    Timestamp: string;
}

// Priority weights: Placement > Result > Event
const typeWeights: Record<string, number> = {
    Placement: 3,
    Result: 2,
    Event: 1
};

// GET /api/notifications — proxies the upstream notification API
app.get('/api/notifications', async (req: Request, res: Response) => {
    try {
        const queryParams = new URLSearchParams(req.query as Record<string, string>).toString();
        const url = queryParams ? `${NOTIFICATIONS_API}?${queryParams}` : NOTIFICATIONS_API;

        const response = await fetch(url, {
            headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
        });

        if (!response.ok) {
            throw new Error(`Upstream API error: ${response.statusText}`);
        }

        const data = await response.json();
        Log('backend', 'info', 'controller', 'Fetched notifications');
        res.json(data);
    } catch (err: any) {
        Log('backend', 'error', 'controller', 'Fetch notifications failed');
        res.status(500).json({ error: err.message });
    }
});

// GET /api/notifications/priority — returns top 10 notifications ranked by priority
// Priority is determined by: type weight (Placement > Result > Event) + recency
app.get('/api/notifications/priority', async (req: Request, res: Response) => {
    try {
        Log('backend', 'info', 'controller', 'Computing priority notifications');

        // Pull multiple pages to get a wider pool for ranking
        const pool: Notification[] = [];
        for (let page = 1; page <= 5; page++) {
            const response = await fetch(`${NOTIFICATIONS_API}?limit=10&page=${page}`, {
                headers: { Authorization: `Bearer ${AUTH_TOKEN}` }
            });
            if (!response.ok) break;
            const data = await response.json();
            const items: Notification[] = data.notifications || [];
            if (items.length === 0) break;
            pool.push(...items);
        }

        // Sort: higher weight first, then newer timestamps as tiebreaker
        pool.sort((a, b) => {
            const wA = typeWeights[a.Type] ?? 0;
            const wB = typeWeights[b.Type] ?? 0;
            if (wA !== wB) return wB - wA;
            return new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime();
        });

        const top10 = pool.slice(0, 10);
        Log('backend', 'info', 'controller', `Top 10 from ${pool.length} total`);
        res.json({ notifications: top10 });
    } catch (err: any) {
        Log('backend', 'error', 'controller', 'Priority fetch failed');
        res.status(500).json({ error: err.message });
    }
});

const PORT = 3001;

async function startServer() {
    await authenticate();
    const server = app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
        Log('backend', 'info', 'service', `Server started on port ${PORT}`);
    });

    server.on('error', (err: NodeJS.ErrnoException) => {
        if (err.code === 'EADDRINUSE') {
            console.error(`Port ${PORT} is already in use.`);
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
