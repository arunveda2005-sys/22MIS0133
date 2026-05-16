export type Stack = 'backend' | 'frontend';
export type Level = 'debug' | 'info' | 'warn' | 'error' | 'fatal';
export type Package =
  | 'cache' | 'controller' | 'cron_job' | 'db' | 'domain'
  | 'handler' | 'repository' | 'route' | 'service'
  | 'api' | 'component' | 'hook' | 'page' | 'state' | 'style'
  | 'auth' | 'config' | 'middleware' | 'utils';

let authToken = '';

export const initLogger = (token: string) => {
    authToken = token;
};

export const Log = async (stack: Stack, level: Level, pkg: Package, message: string) => {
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
    } catch (err: any) {
        console.error('Log error:', err.message);
    }
};
