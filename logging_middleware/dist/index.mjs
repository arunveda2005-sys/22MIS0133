let authToken = '';

export const initLogger = (token) => {
    authToken = token;
};

export const Log = async (stack, level, pkg, message) => {
    try {
        const res = await fetch('http://4.224.186.213/evaluation-service/logs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${authToken}`
            },
            body: JSON.stringify({ stack, level, package: pkg, message })
        });
        if (!res.ok) {
            const body = await res.text();
            console.error('Log failed:', res.status, body);
        }
    } catch (err) {
        console.error('Log error:', err.message);
    }
};
