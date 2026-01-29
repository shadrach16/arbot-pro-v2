/**
 * Rate Limiting Middleware
 * 
 * Configurable rate limiting for different endpoint types.
 */

const rateLimit = require('express-rate-limit');
const { config } = require('../config/config');
const { ERROR_CODES } = require('../config/constants');

/**
 * Standard rate limiter for general API endpoints
 */
const standardLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    success: false,
    error: {
      code: ERROR_CODES.SRV_RATE_LIMITED,
      message: 'Too many requests, please try again later',
      retryAfter: Math.ceil(config.rateLimit.windowMs / 1000),
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Disable validation to suppress IPv6 warning in development
  validate: { xForwardedForHeader: false, default: true },
});

/**
 * Strict rate limiter for authentication endpoints
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: config.rateLimit.authMax,
  message: {
    success: false,
    error: {
      code: ERROR_CODES.SRV_RATE_LIMITED,
      message: 'Too many authentication attempts, please try again in 15 minutes',
      retryAfter: 900,
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  validate: { xForwardedForHeader: false, default: true },
});

/**
 * Very strict limiter for password reset
 */
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,
  message: {
    success: false,
    error: {
      code: ERROR_CODES.SRV_RATE_LIMITED,
      message: 'Too many password reset attempts, please try again in 1 hour',
      retryAfter: 3600,
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false, default: true },
});

/**
 * Relaxed limiter for read-heavy endpoints
 */
const readLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max * 2, // Double the standard limit
  message: {
    success: false,
    error: {
      code: ERROR_CODES.SRV_RATE_LIMITED,
      message: 'Too many requests, please try again later',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false, default: true },
});

/**
 * Create custom rate limiter
 * @param {object} options - Rate limit options
 */
function createLimiter(options) {
  return rateLimit({
    windowMs: options.windowMs || config.rateLimit.windowMs,
    max: options.max || config.rateLimit.max,
    message: {
      success: false,
      error: {
        code: ERROR_CODES.SRV_RATE_LIMITED,
        message: options.message || 'Too many requests, please try again later',
        retryAfter: Math.ceil((options.windowMs || config.rateLimit.windowMs) / 1000),
      },
    },
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false, default: true },
    skip: options.skip,
  });
}

module.exports = {
  standardLimiter,
  authLimiter,
  passwordResetLimiter,
  readLimiter,
  createLimiter,
};
