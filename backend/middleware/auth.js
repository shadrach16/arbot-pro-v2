/**
 * JWT Authentication Middleware
 * 
 * Verifies JWT tokens and attaches user data to request.
 */

const jwt = require('jsonwebtoken');
const { config } = require('../config/config');
const { getDatabase } = require('../config/database');
const { ERROR_CODES } = require('../config/constants');

/**
 * Verify JWT token and attach user to request
 */
function authenticate(req, res, next) {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'No authentication token provided',
        },
      });
    }
    
    const token = authHeader.split(' ')[1];
    
    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret || 'dev-secret');
    
    // Get user from database
    const db = getDatabase();
    const user = db.prepare(`
      SELECT id, email, display_name, email_verified, is_active
      FROM users 
      WHERE id = ? AND is_active = 1
    `).get(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'User not found or inactive',
        },
      });
    }
    
    // Attach user to request
    req.user = {
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      emailVerified: !!user.email_verified,
    };
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_EXPIRED,
          message: 'Authentication token has expired',
        },
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'Invalid authentication token',
        },
      });
    }
    
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Authentication error',
      },
    });
  }
}

/**
 * Optional authentication - doesn't fail if no token
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }
  
  // Try to authenticate, but don't fail
  authenticate(req, res, (err) => {
    if (err) {
      req.user = null;
    }
    next();
  });
}

/**
 * Generate access token
 * @param {number} userId - User ID
 * @param {object} options - Token options
 * @returns {string} JWT token
 */
function generateAccessToken(userId, options = {}) {
  return jwt.sign(
    { 
      userId,
      type: 'access',
      ...options,
    },
    config.jwt.secret || 'dev-secret',
    { expiresIn: config.jwt.expiresIn }
  );
}

/**
 * Generate refresh token
 * @param {number} userId - User ID
 * @returns {string} JWT refresh token
 */
function generateRefreshToken(userId) {
  return jwt.sign(
    { 
      userId,
      type: 'refresh',
    },
    config.jwt.secret || 'dev-secret',
    { expiresIn: config.jwt.refreshExpiresIn }
  );
}

module.exports = {
  authenticate,
  optionalAuth,
  generateAccessToken,
  generateRefreshToken,
};
