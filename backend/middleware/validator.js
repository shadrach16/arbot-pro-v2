/**
 * Request Validation Middleware
 * 
 * Uses Joi for request validation with consistent error formatting.
 */

const Joi = require('joi');
const { ERROR_CODES } = require('../config/constants');

/**
 * Create validation middleware for request body
 * @param {Joi.Schema} schema - Joi validation schema
 */
function validateBody(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Validation failed',
          details: errors,
        },
      });
    }
    
    req.body = value;
    next();
  };
}

/**
 * Create validation middleware for query parameters
 * @param {Joi.Schema} schema - Joi validation schema
 */
function validateQuery(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Invalid query parameters',
          details: errors,
        },
      });
    }
    
    req.query = value;
    next();
  };
}

/**
 * Create validation middleware for URL parameters
 * @param {Joi.Schema} schema - Joi validation schema
 */
function validateParams(schema) {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.params, {
      abortEarly: false,
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));
      
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Invalid URL parameters',
          details: errors,
        },
      });
    }
    
    req.params = value;
    next();
  };
}

// ===================
// Common Validation Schemas
// ===================

const schemas = {
  // Email
  email: Joi.string().email().lowercase().trim().max(255),
  
  // Password - min 8 chars, at least one letter and one number
  password: Joi.string().min(8).max(128).pattern(/^(?=.*[A-Za-z])(?=.*\d)/),
  
  // Wallet address (EVM)
  evmAddress: Joi.string().pattern(/^0x[a-fA-F0-9]{40}$/),
  
  // Chain
  chain: Joi.string().valid('ethereum', 'bsc', 'polygon', 'arbitrum', 'base', 'solana'),
  
  // Pagination
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
  }),
  
  // Sort
  sort: Joi.object({
    field: Joi.string(),
    order: Joi.string().valid('asc', 'desc').default('desc'),
  }),
  
  // UUID
  uuid: Joi.string().uuid(),
  
  // Positive integer ID
  id: Joi.number().integer().positive(),
};

// ===================
// Pre-built Validators
// ===================

const validators = {
  // Login
  login: validateBody(Joi.object({
    email: schemas.email.required(),
    password: Joi.string().required(),
  })),
  
  // Signup
  signup: validateBody(Joi.object({
    email: schemas.email.required(),
    password: schemas.password.required(),
    displayName: Joi.string().min(2).max(50).trim(),
  })),
  
  // Link wallet
  linkWallet: validateBody(Joi.object({
    address: schemas.evmAddress.required(),
    chain: schemas.chain.required(),
    signature: Joi.string().required(),
    message: Joi.string().required(),
    label: Joi.string().max(50).trim(),
  })),
  
  // Pagination query
  paginatedQuery: validateQuery(Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string(),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  })),
  
  // ID parameter
  idParam: validateParams(Joi.object({
    id: schemas.id.required(),
  })),
};

module.exports = {
  validateBody,
  validateQuery,
  validateParams,
  schemas,
  validators,
  Joi,
};
