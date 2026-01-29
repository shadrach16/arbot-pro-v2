/**
 * Middleware Index
 * 
 * Exports all middleware for easy importing.
 */

const { authenticate, optionalAuth, generateAccessToken, generateRefreshToken } = require('./auth');
const { requireWallet, requireWalletOnChain, loadUserWallets } = require('./requireWallet');
const { getUserSubscription, requirePlan, requireFeature, loadSubscription } = require('./subscription');
const { standardLimiter, authLimiter, passwordResetLimiter, readLimiter, createLimiter } = require('./rateLimiter');
const { validateBody, validateQuery, validateParams, schemas, validators, Joi } = require('./validator');

module.exports = {
  // Auth
  authenticate,
  optionalAuth,
  generateAccessToken,
  generateRefreshToken,
  
  // Wallet
  requireWallet,
  requireWalletOnChain,
  loadUserWallets,
  
  // Subscription
  getUserSubscription,
  requirePlan,
  requireFeature,
  loadSubscription,
  
  // Rate limiting
  standardLimiter,
  authLimiter,
  passwordResetLimiter,
  readLimiter,
  createLimiter,
  
  // Validation
  validateBody,
  validateQuery,
  validateParams,
  schemas,
  validators,
  Joi,
};
