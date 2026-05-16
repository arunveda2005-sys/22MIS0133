// build-esm.cjs - Converts the CJS dist/index.js into an ESM dist/index.mjs
const fs = require('fs');
const path = require('path');

const cjsPath = path.join(__dirname, 'dist', 'index.js');
if (!fs.existsSync(cjsPath)) {
    console.error('CJS build not found at', cjsPath);
    process.exit(1);
}

const cjsContent = fs.readFileSync(cjsPath, 'utf8');

// Extract the authToken value from the CJS file
const tokenMatch = cjsContent.match(/let authToken = '([^']+)'/);
const token = tokenMatch ? tokenMatch[1] : '';

const esmContent = `// ESM version of logging_middleware
let authToken = '${token}';

export const initLogger = (token) => {
    authToken = token;
};

export const Log = async (stack, level, pkg, message) => {
    if (!authToken) {
        console.warn('Logger not initialized with auth token.');
    }
    try {
        const response = await fetch('http://4.224.186.213/evaluation-service/logs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': \`Bearer \${authToken}\`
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
    } catch (err) {
        console.error('Error sending log:', err.message);
    }
};
`;

fs.writeFileSync(path.join(__dirname, 'dist', 'index.mjs'), esmContent, 'utf8');
console.log('ESM build written to dist/index.mjs');
