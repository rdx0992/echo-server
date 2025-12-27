const winston = require('winston');
const DailyRotateFile = require('winston-daily-rotate-file');
const config = require('./nconf');

// Create logs directory if it doesn't exist
const fs = require('fs');
const logsDir = './logs';
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Create transports
const transports = [];

// Console transport for development
if (process.env.NODE_ENV !== 'production') {
  transports.push(
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  );
}

// File transport with daily rotation
transports.push(
  new DailyRotateFile({
    filename: 'logs/echo-server-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d',
    format: logFormat
  })
);

// Error log file
transports.push(
  new DailyRotateFile({
    filename: 'logs/error-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d',
    level: 'error',
    format: logFormat
  })
);

// Create logger
const logger = winston.createLogger({
  level: config.get('logs:level') || process.env.LOG_LEVEL || 'info',
  format: logFormat,
  defaultMeta: { service: 'echo-server' },
  transports
});

module.exports = logger;
