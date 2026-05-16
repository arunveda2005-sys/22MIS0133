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
let authToken = '';
const initLogger = (token) => {
    authToken = token;
};
exports.initLogger = initLogger;
const Log = (stack, level, pkg, message) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const res = yield fetch('http://4.224.186.213/evaluation-service/logs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${authToken}`
            },
            body: JSON.stringify({ stack, level, package: pkg, message })
        });
        if (!res.ok) {
            const body = yield res.text();
            console.error('Log failed:', res.status, body);
        }
    }
    catch (err) {
        console.error('Log error:', err.message);
    }
});
exports.Log = Log;
