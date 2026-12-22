const fs = require('fs');
const path = require('path');
const { createLogger, format, transports } = require('winston');

const logsDir = path.resolve(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

const SENSITIVE_KEYS = ['password', 'token', 'secret', 'apikey', 'authorization'];

/**
 * Redacts sensitive fields from metadata objects before logging.
 * @param {object} meta
 * @returns {object}
 */
function sanitizeMeta(meta) {
    if (!meta || typeof meta !== 'object') return meta;
    const sanitized = Array.isArray(meta) ? [] : {};
    for (const [key, value] of Object.entries(meta)) {
        if (SENSITIVE_KEYS.some((s) => key.toLowerCase().includes(s))) {
            sanitized[key] = '***REDACTED***';
        } else if (value && typeof value === 'object') {
            sanitized[key] = sanitizeMeta(value);
        } else {
            sanitized[key] = value;
        }
    }
    return sanitized;
}

const logFormat = format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.printf(({ timestamp, level, message, ...meta }) => {
        const cleanMeta = sanitizeMeta(meta);
        const metaStr = Object.keys(cleanMeta).length ? ` ${JSON.stringify(cleanMeta)}` : '';
        return `[${timestamp}] [${level.toUpperCase()}]: ${message}${metaStr}`;
    })
);

const Logger = createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: logFormat,
    transports: [
        new transports.Console(),
        new transports.File({
            filename: path.join(logsDir, 'execution.log'),
            maxsize: 5 * 1024 * 1024,
            maxFiles: 3,
        }),
        new transports.File({
            filename: path.join(logsDir, 'errors.log'),
            level: 'error',
            maxsize: 5 * 1024 * 1024,
            maxFiles: 3,
        }),
    ],
});

module.exports = Logger;
