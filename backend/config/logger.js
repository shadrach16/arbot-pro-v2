/**
 * Winston Logger Configuration
 * 
 * Structured logging with different transports for development and production.
 */

const winston = require('winston');
const path = require('path');

const { combine, timestamp, printf, colorize, json, errors } = winston.format;

// Log directory
const LOG_DIR = path.join(__dirname, '..', 'logs');

// Custom format for development (pretty print)
const devFormat = combine(
  colorize({ all: true }),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  errors({ stack: true }),
  printf(({ level, message, timestamp, stack, ...meta }) => {
    let log = `${timestamp} [${level}]: ${message}`;
    
    // Add metadata if present
    if (Object.keys(meta).length > 0) {
      // Filter out sensitive data
      const safeMeta = filterSensitiveData(meta);
      if (Object.keys(safeMeta).length > 0) {
        log += ` ${JSON.stringify(safeMeta)}`;
      }
    }
    
    // Add stack trace for errors
    if (stack) {
      log += `\n${stack}`;
    }
    
    return log;
  })
);

// Production format (JSON for log aggregation)
const prodFormat = combine(
  timestamp(),
  errors({ stack: true }),
  json({
    replacer: (key, value) => {
      // Filter sensitive data in JSON format
      const sensitiveKeys = ['password', 'token', 'secret', 'authorization', 'apikey', 'privatekey'];
      if (sensitiveKeys.some(k => key.toLowerCase().includes(k))) {
        return '[REDACTED]';
      }
      return value;
    }
  })
);

/**
 * Filter sensitive data from log metadata
 * @param {object} meta - Metadata object
 * @returns {object} Filtered metadata
 */
function filterSensitiveData(meta) {
  const sensitiveKeys = ['password', 'token', 'secret', 'authorization', 'apikey', 'privatekey', 'jwt'];
  const filtered = { ...meta };
  
  for (const key of Object.keys(filtered)) {
    if (sensitiveKeys.some(k => key.toLowerCase().includes(k))) {
      filtered[key] = '[REDACTED]';
    } else if (typeof filtered[key] === 'object' && filtered[key] !== null) {
      filtered[key] = filterSensitiveData(filtered[key]);
    }
  }
  
  return filtered;
}

// Determine log level
const logLevel = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug');

// Create transports array
const transports = [
  // Console transport (always)
  new winston.transports.Console({
    format: process.env.NODE_ENV === 'production' ? prodFormat : devFormat,
  }),
];

// Add file transports in production
if (process.env.NODE_ENV === 'production') {
  // Ensure log directory exists
  const fs = require('fs');
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
  
  // Combined log
  transports.push(
    new winston.transports.File({
      filename: path.join(LOG_DIR, 'combined.log'),
      format: prodFormat,
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
      tailable: true,
    })
  );
  
  // Error log
  transports.push(
    new winston.transports.File({
      filename: path.join(LOG_DIR, 'error.log'),
      level: 'error',
      format: prodFormat,
      maxsize: 10 * 1024 * 1024,
      maxFiles: 5,
      tailable: true,
    })
  );
}

// Create logger instance
const logger = winston.createLogger({
  level: logLevel,
  transports,
  exitOnError: false,
});

// Stream for morgan HTTP logging
logger.stream = {
  write: (message) => {
    logger.http(message.trim());
  },
};

/**
 * Create a child logger with additional context
 * @param {object} context - Context to add to all logs
 * @returns {winston.Logger}
 */
function createChildLogger(context) {
  return logger.child(context);
}

/**
 * Request logging middleware
 */
function requestLogger(req, res, next) {
  const start = Date.now();
  
  // Generate request ID
  const requestId = req.headers['x-request-id'] || 
    `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  req.requestId = requestId;
  
  // Log request start
  logger.http(`→ ${req.method} ${req.originalUrl}`, {
    requestId,
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  
  // Log response on finish
  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 400 ? 'warn' : 'http';
    
    logger[level](`← ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`, {
      requestId,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      duration,
      userId: req.user?.id,
    });
  });
  
  next();
}

module.exports = {
  logger,
  createChildLogger,
  requestLogger,
};
