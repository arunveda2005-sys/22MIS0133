export type Stack = 'backend' | 'frontend';
export type Level = 'debug' | 'info' | 'warn' | 'error' | 'fatal';
export type Package = 
  | 'cache' | 'controller' | 'cron_job' | 'db' | 'domain' | 'handler' | 'repository' | 'route' | 'service'
  | 'api' | 'component' | 'hook' | 'page' | 'state' | 'style'
  | 'auth' | 'config' | 'middleware' | 'utils';

let authToken: string = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhcnVuYWRoaXRoeWEudjIwMjJAdml0c3R1ZGVudC5hYy5pbiIsImV4cCI6MTc3ODkyNzY1OSwiaWF0IjoxNzc4OTI2NzU5LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiNjQ4YTZiNzUtY2QwZi00MzNhLWExNTQtNjEyNGVmODkyNzIwIiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiYXJ1biBhZGhpdGh5YSB2Iiwic3ViIjoiNWU2MzFlZDEtYTUxZC00OWE5LWExZDktYTUwZDIwZDhjYmQyIn0sImVtYWlsIjoiYXJ1bmFkaGl0aHlhLnYyMDIyQHZpdHN0dWRlbnQuYWMuaW4iLCJuYW1lIjoiYXJ1biBhZGhpdGh5YSB2Iiwicm9sbE5vIjoiMjJtaXMwMTMzIiwiYWNjZXNzQ29kZSI6IlNmRnVXZyIsImNsaWVudElEIjoiNWU2MzFlZDEtYTUxZC00OWE5LWExZDktYTUwZDIwZDhjYmQyIiwiY2xpZW50U2VjcmV0Ijoia0NDUXBxeVJXcVBnRUJoYiJ9.lNiCX3UnqcxaNagmcp1eDzRouscj0Rm62KcsSCpdTm0';

export const initLogger = (token: string) => {
    authToken = token;
};

export const Log = async (stack: Stack, level: Level, pkg: Package, message: string) => {
    if (!authToken) {
        console.warn('Logger not initialized with auth token.');
    }

    try {
        const response = await fetch('http://4.224.186.213/evaluation-service/logs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                stack: stack,
                level: level,
                package: pkg,
                message: message
            })
        });

        if (!response.ok) {
            const errBody = await response.text();
            console.error('Failed to send log:', response.status, errBody);
        }
    } catch (err: any) {
        console.error('Error sending log:', err.message);
    }
};
