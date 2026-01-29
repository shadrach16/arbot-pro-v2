/**
 * Price Conversion Service
 * 
 * Handles crypto price fetching, caching, and USD conversion for subscription payments.
 */

const axios = require('axios');
const crypto = require('crypto');
const { getDatabase } = require('../config/database');

// In-memory price cache
const priceCache = {
  data: {},
  lastUpdated: 0,
  TTL: 60000, // 60 seconds
};

// CoinGecko token IDs
const COINGECKO_IDS = {
  ETH: 'ethereum',
  BNB: 'binancecoin',
  MATIC: 'matic-network',
  USDC: 'usd-coin',
  USDT: 'tether',
};

// Stablecoins always = $1
const STABLECOINS = ['USDC', 'USDT', 'DAI', 'BUSD'];

/**
 * Fetch current prices from CoinGecko
 */
async function fetchPrices() {
  const now = Date.now();
  
  // Return cached data if still valid
  if (priceCache.lastUpdated && (now - priceCache.lastUpdated) < priceCache.TTL) {
    return priceCache.data;
  }
  
  try {
    const ids = Object.values(COINGECKO_IDS).join(',');
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`,
      { timeout: 10000 }
    );
    
    // Map to our token symbols
    const prices = {};
    for (const [symbol, cgId] of Object.entries(COINGECKO_IDS)) {
      prices[symbol] = response.data[cgId]?.usd || 1;
    }
    
    // Stablecoins always $1
    prices.USDC = 1;
    prices.USDT = 1;
    
    priceCache.data = prices;
    priceCache.lastUpdated = now;
    
    console.log('[PriceService] Prices updated:', prices);
    return prices;
  } catch (error) {
    console.error('[PriceService] CoinGecko fetch error:', error.message);
    
    // Return cached data if available, otherwise defaults
    if (Object.keys(priceCache.data).length > 0) {
      return priceCache.data;
    }
    
    // Default fallback prices
    return {
      ETH: 3200,
      BNB: 650,
      MATIC: 0.85,
      USDC: 1,
      USDT: 1,
    };
  }
}

/**
 * Get price for a specific token
 * @param {string} token - Token symbol (ETH, BNB, USDC, etc.)
 * @returns {Promise<number>} - USD price
 */
async function getTokenPrice(token) {
  const prices = await fetchPrices();
  return prices[token.toUpperCase()] || 1;
}

/**
 * Convert USD amount to token amount
 * @param {number} usdAmount - Amount in USD
 * @param {string} token - Token symbol
 * @returns {Promise<{tokenAmount: string, tokenPrice: number}>}
 */
async function convertUsdToToken(usdAmount, token) {
  const tokenPrice = await getTokenPrice(token);
  const tokenAmount = usdAmount / tokenPrice;
  
  // Format based on token
  const decimals = STABLECOINS.includes(token.toUpperCase()) ? 2 : 8;
  const formattedAmount = tokenAmount.toFixed(decimals);
  
  return {
    tokenAmount: formattedAmount,
    tokenPrice,
    rawAmount: tokenAmount,
  };
}

/**
 * Get plan price in a specific token
 * @param {string} planId - Plan identifier
 * @param {string} token - Token symbol
 * @param {string} period - 'monthly' or 'yearly'
 * @returns {Promise<Object>}
 */
async function getPlanPriceInToken(planId, token, period = 'monthly') {
  const { SUBSCRIPTION_PLANS } = require('../config/constants');
  const plan = SUBSCRIPTION_PLANS[planId.toUpperCase()];
  
  if (!plan) {
    throw new Error(`Unknown plan: ${planId}`);
  }
  
  const usdAmount = period === 'yearly' ? plan.priceYearly : plan.priceMonthly;
  const { tokenAmount, tokenPrice } = await convertUsdToToken(usdAmount, token);
  
  return {
    planId,
    planName: plan.name,
    period,
    usdAmount,
    token,
    tokenAmount,
    tokenPrice,
  };
}

/**
 * Generate unique checkout session ID
 */
function generateCheckoutId() {
  return 'chk_' + crypto.randomBytes(12).toString('hex');
}

/**
 * Lock price for checkout session
 * Prevents price manipulation during checkout
 * @param {number} userId - User ID
 * @param {string} planId - Plan identifier
 * @param {string} token - Payment token
 * @param {string} chain - Blockchain network
 * @param {string} period - 'monthly' or 'yearly'
 * @returns {Promise<Object>} - Checkout session data
 */
async function lockPrice(userId, planId, token, chain, period = 'monthly') {
  const db = getDatabase();
  const checkoutId = generateCheckoutId();
  
  // Get current price
  const priceData = await getPlanPriceInToken(planId, token, period);
  
  // Checkout expires in 10 minutes
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
  
  // Get payment wallet
  const { config } = require('../config/config');
  const paymentWallet = config.payments?.receiverWallets?.[chain] || 
                        process.env.PAYMENT_WALLET_ADDRESS ||
                        '0x8eA64d18Bc943dBdFF2A40a31e172A8f741FbbdD';
  
  // Get token address
  const { PAYMENT_TOKENS, SUPPORTED_CHAINS } = require('../config/constants');
  const tokenConfig = PAYMENT_TOKENS[token.toUpperCase()];
  const chainConfig = SUPPORTED_CHAINS[chain.toUpperCase()];
  const chainId = chainConfig?.id;
  const tokenAddress = tokenConfig?.addresses?.[chainId] || null;
  
  // Store checkout session
  db.prepare(`
    INSERT INTO checkout_sessions (
      checkout_id, user_id, plan, period, token, chain, chain_id,
      token_address, token_price, usd_amount, token_amount,
      payment_wallet, expires_at, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', CURRENT_TIMESTAMP)
  `).run(
    checkoutId,
    userId,
    planId,
    period,
    token,
    chain,
    chainId,
    tokenAddress,
    priceData.tokenPrice,
    priceData.usdAmount,
    priceData.tokenAmount,
    paymentWallet,
    expiresAt.toISOString()
  );
  
  return {
    checkoutId,
    planId,
    planName: priceData.planName,
    period,
    token,
    tokenAmount: priceData.tokenAmount,
    tokenPrice: priceData.tokenPrice,
    tokenAddress,
    usdAmount: priceData.usdAmount,
    chain,
    chainId,
    paymentWallet,
    expiresAt: expiresAt.toISOString(),
  };
}

/**
 * Get checkout session
 * @param {string} checkoutId - Checkout session ID
 * @returns {Object|null}
 */
function getCheckoutSession(checkoutId) {
  const db = getDatabase();
  return db.prepare(`
    SELECT * FROM checkout_sessions WHERE checkout_id = ?
  `).get(checkoutId);
}

/**
 * Validate checkout session is still valid
 * @param {string} checkoutId - Checkout session ID
 * @param {number} userId - User ID (for security)
 * @returns {{valid: boolean, session?: Object, error?: string}}
 */
function validateCheckoutSession(checkoutId, userId) {
  const session = getCheckoutSession(checkoutId);
  
  if (!session) {
    return { valid: false, error: 'Checkout session not found' };
  }
  
  if (session.user_id !== userId) {
    return { valid: false, error: 'Unauthorized' };
  }
  
  if (session.status !== 'pending') {
    return { valid: false, error: `Checkout already ${session.status}` };
  }
  
  const now = new Date();
  const expiresAt = new Date(session.expires_at);
  
  if (now > expiresAt) {
    // Mark as expired
    const db = getDatabase();
    db.prepare(`
      UPDATE checkout_sessions SET status = 'expired' WHERE checkout_id = ?
    `).run(checkoutId);
    return { valid: false, error: 'Checkout session expired' };
  }
  
  return { valid: true, session };
}

/**
 * Mark checkout session as paid
 * @param {string} checkoutId - Checkout session ID
 * @param {string} txHash - Transaction hash
 */
function markCheckoutPaid(checkoutId, txHash) {
  const db = getDatabase();
  db.prepare(`
    UPDATE checkout_sessions 
    SET status = 'paid', tx_hash = ?, paid_at = CURRENT_TIMESTAMP
    WHERE checkout_id = ?
  `).run(txHash, checkoutId);
}

/**
 * Check if payment amount is within tolerance
 * @param {number} expected - Expected amount
 * @param {number} received - Received amount
 * @param {number} tolerance - Tolerance percentage (default 1%)
 * @returns {boolean}
 */
function isAmountWithinTolerance(expected, received, tolerance = 0.01) {
  const minAccepted = expected * (1 - tolerance);
  const maxAccepted = expected * (1 + tolerance);
  return received >= minAccepted && received <= maxAccepted;
}

/**
 * Get pending checkout sessions for a user
 * @param {number} userId - User ID
 * @returns {Array}
 */
function getPendingCheckouts(userId) {
  const db = getDatabase();
  return db.prepare(`
    SELECT * FROM checkout_sessions 
    WHERE user_id = ? AND status = 'pending'
    ORDER BY created_at DESC
  `).all(userId);
}

/**
 * Expire old checkout sessions
 */
function expireOldCheckouts() {
  const db = getDatabase();
  const result = db.prepare(`
    UPDATE checkout_sessions 
    SET status = 'expired' 
    WHERE status = 'pending' AND expires_at < CURRENT_TIMESTAMP
  `).run();
  
  if (result.changes > 0) {
    console.log(`[PriceService] Expired ${result.changes} old checkout sessions`);
  }
  
  return result.changes;
}

module.exports = {
  fetchPrices,
  getTokenPrice,
  convertUsdToToken,
  getPlanPriceInToken,
  lockPrice,
  getCheckoutSession,
  validateCheckoutSession,
  markCheckoutPaid,
  isAmountWithinTolerance,
  generateCheckoutId,
  getPendingCheckouts,
  expireOldCheckouts,
  STABLECOINS,
  COINGECKO_IDS,
};
