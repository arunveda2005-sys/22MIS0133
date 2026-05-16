"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Log = exports.initLogger = void 0;
let authToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhcnVuYWRoaXRoeWEudjIwMjJAdml0c3R1ZGVudC5hYy5pbiIsImV4cCI6MTc3ODkyOTgzMSwiaWF0IjoxNzc4OTI4OTMxLCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiMDZiYjM0NWItYjFiNC00ZTJmLWI0NmQtYWQyODFiNDdkYWM2IiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoiYXJ1biBhZGhpdGh5YSB2Iiwic3ViIjoiNWU2MzFlZDEtYTUxZC00OWE5LWExZDktYTUwZDIwZDhjYmQyIn0sImVtYWlsIjoiYXJ1bmFkaGl0aHlhLnYyMDIyQHZpdHN0dWRlbnQuYWMuaW4iLCJuYW1lIjoiYXJ1biBhZGhpdGh5YSB2Iiwicm9sbE5vIjoiMjJtaXMwMTMzIiwiYWNjZXNzQ29kZSI6IlNmRnVXZyIsImNsaWVudElEIjoiNWU2MzFlZDEtYTUxZC00OWE5LWExZDktYTUwZDIwZDhjYmQyIiwiY2xpZW50U2VjcmV0Ijoia0NDUXBxeVJXcVBnRUJoYiJ9.XIrrURnsl2TBeF8OpKMp1VGvtL3vbNKFFR_XLhDcDE4';
const initLogger = (token) => {
    authToken = token;
};
exports.initLogger = initLogger;
const Log = (stack, level, pkg, message) => __awaiter(void 0, void 0, void 0, function* () {
    if (!authToken) {
        console.warn('Logger not initialized with auth token.');
    }
    try {
        const response = yield fetch('http://4.224.186.213/evaluation-service/logs', {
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
            const errBody = yield response.text();
            console.error('Failed to send log:', response.status, errBody);
        }
    }
    catch (err) {
        console.error('Error sending log:', err.message);
    }
});
exports.Log = Log;
