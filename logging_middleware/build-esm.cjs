// Converts the CommonJS build to an ESM module for use in Vite/React projects
const fs = require('fs');
const path = require('path');

const esmContent = `let authToken = '';

export const initLogger = (token) => {
    authToken = token;
};

export const Log = async (stack, level, pkg, message) => {
    try {
        const res = await fetch('http://4.224.186.213/evaluation-service/logs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: \`Bearer \${authToken}\`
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
`;

fs.writeFileSync(path.join(__dirname, 'dist', 'index.mjs'), esmContent, 'utf8');
console.log('ESM build written to dist/index.mjs');
