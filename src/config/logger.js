const winston = require('winston');
const path = require('path');


const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
);

const consoleFormat = winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message, service, ...metadata }) => {
        let msg = `${timestamp} [${level}] [${service || 'APP'}]: ${message}`;

        if (Object.keys(metadata).length > 0) {
            msg += ` ${JSON.stringify(metadata)}`;
        }

        return msg;
    })
);

const fs = require('fs');
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}


const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: logFormat,
    defaultMeta: { service: 'api-vendas' },
    transports: [

        new winston.transports.File({
            filename: path.join(logsDir, 'error.log'),
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),

        new winston.transports.File({
            filename: path.join(logsDir, 'combined.log'),
            maxsize: 5242880,
            maxFiles: 5,
        }),

        new winston.transports.File({
            filename: path.join(logsDir, 'http.log'),
            level: 'http',
            maxsize: 5242880,
            maxFiles: 5,
        }),
    ],
});
if (process.env.NODE_ENV !== 'production') {
    logger.add(new winston.transports.Console({
        format: consoleFormat,
    }));
}

const logInfo = (message, metadata = {}) => {
    logger.info(message, metadata);
};

const logError = (message, error = null, metadata = {}) => {
    const errorMeta = error ? {
        error: {
            message: error.message,
            stack: error.stack,
            code: error.code,
        },
        ...metadata
    } : metadata;

    logger.error(message, errorMeta);
};

const logWarn = (message, metadata = {}) => {
    logger.warn(message, metadata);
};

const logDebug = (message, metadata = {}) => {
    logger.debug(message, metadata);
};

const logHttp = (message, metadata = {}) => {
    logger.http(message, metadata);
};


const httpLogger = (req, res, next) => {
    const start = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - start;
        const metadata = {
            method: req.method,
            url: req.originalUrl || req.url,
            status: res.statusCode,
            duration: `${duration}ms`,
            ip: req.ip || req.connection.remoteAddress,
            userAgent: req.get('user-agent'),
            idempotencyKey: req.headers['idempotency-key'],
        };

        logHttp(`${req.method} ${req.originalUrl || req.url}`, metadata);
    });

    next();
};

module.exports = {
    logger,
    logInfo,
    logError,
    logWarn,
    logDebug,
    logHttp,
    httpLogger,
};
