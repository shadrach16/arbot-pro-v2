/**
 * Bybit Funding Rate Service
 * 
 * Fetches real-time and historical funding rates from Bybit V5 public API.
 * No API key required for public endpoints.
 */

const axios = require('axios');
const { exchanges } = require('../config/exchanges');

// Configuration
const CONFIG = {
  baseUrl: exchanges.bybit.baseUrl,
  endpoints: exchanges.bybit.endpoints,
  rateLimit: exchanges.bybit.rateLimit,
  fundingInterval: 8 * 60 * 60 * 1000, // 8 hours in ms
};

// Request queue for rate limiting
let requestCount = 0;
let requestWindowStart = Date.now();

/**
 * Check and manage rate limiting
 */
function checkRateLimit() {
  const now = Date.now();
  if (now - requestWindowStart > CONFIG.rateLimit.window) {
    requestCount = 0;
    requestWindowStart = now;
  }
  
  if (requestCount >= CONFIG.rateLimit.requests) {
    throw new Error('Rate limit exceeded. Please wait.');
  }
  
  requestCount++;
}

/**
 * Make API request with error handling
 */
async function makeRequest(endpoint, params = {}) {
  checkRateLimit();
  
  try {
    const response = await axios.get(`${CONFIG.baseUrl}${endpoint}`, {
      params,
      timeout: 10000,
    });
    
    if (response.data.retCode !== 0) {
      throw new Error(`Bybit API error: ${response.data.retMsg}`);
    }
    
    return response.data.result;
  } catch (error) {
    if (error.response?.status === 429) {
      throw new Error('Bybit rate limit exceeded');
    }
    if (error.code === 'ECONNABORTED') {
      throw new Error('Bybit API timeout');
    }
    throw error;
  }
}

/**
 * Transform Bybit response to standardized format (matching Binance format)
 */
function transformFundingRate(item) {
  const rate = parseFloat(item.fundingRate || 0);
  const fundingInterval = 8; // Bybit uses 8-hour funding intervals
  const annualMultiplier = (24 / fundingInterval) * 365;
  
  const nextFundingTime = item.nextFundingTime ? parseInt(item.nextFundingTime) : null;
  
  return {
    exchange: 'bybit',
    symbol: item.symbol.replace('USDT', ''),
    pair: item.symbol,
    fundingRate: rate,
    fundingRatePercent: rate * 100,
    fundingRateBps: rate * 10000, // Basis points
    estimatedAPY: rate * annualMultiplier * 100, // Annualized as percentage
    nextFundingTime: nextFundingTime ? new Date(nextFundingTime).toISOString() : null,
    nextFundingIn: nextFundingTime ? Math.max(0, nextFundingTime - Date.now()) : null,
    markPrice: parseFloat(item.markPrice || 0),
    indexPrice: parseFloat(item.indexPrice || 0),
    openInterest: parseFloat(item.openInterest || 0),
    openInterestValue: parseFloat(item.openInterestValue || 0),
    volume24h: parseFloat(item.volume24h || 0),
    turnover24h: parseFloat(item.turnover24h || 0),
    lastPrice: parseFloat(item.lastPrice || 0),
    prevPrice24h: parseFloat(item.prevPrice24h || 0),
    price24hPcnt: parseFloat(item.price24hPcnt || 0) * 100,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Get all current funding rates from Bybit
 * @returns {Promise<Array>} Array of standardized funding rate objects
 */
async function getAllFundingRates() {
  const data = await makeRequest(CONFIG.endpoints.tickers, {
    category: 'linear',
  });
  
  return data.list
    .filter(item => item.symbol.endsWith('USDT'))
    .map(transformFundingRate)
    .sort((a, b) => Math.abs(b.fundingRate) - Math.abs(a.fundingRate));
}

/**
 * Get funding rate for a specific symbol
 * @param {string} symbol - Trading pair symbol (e.g., 'BTCUSDT')
 * @returns {Promise<Object>} Standardized funding rate object
 */
async function getFundingRateBySymbol(symbol) {
  const normalizedSymbol = symbol.toUpperCase().includes('USDT') 
    ? symbol.toUpperCase() 
    : `${symbol.toUpperCase()}USDT`;
  
  const data = await makeRequest(CONFIG.endpoints.tickers, {
    category: 'linear',
    symbol: normalizedSymbol,
  });
  
  if (!data.list || data.list.length === 0) {
    throw new Error(`No funding rate data for ${symbol}`);
  }
  
  return transformFundingRate(data.list[0]);
}

/**
 * Get historical funding rates for a symbol
 * @param {string} symbol - Trading pair symbol
 * @param {number} limit - Number of historical records (max 200)
 * @param {number} startTime - Start timestamp (optional)
 * @param {number} endTime - End timestamp (optional)
 * @returns {Promise<Array>} Array of historical funding rate records
 */
async function getHistoricalRates(symbol, limit = 100, startTime = null, endTime = null) {
  const normalizedSymbol = symbol.toUpperCase().includes('USDT') 
    ? symbol.toUpperCase() 
    : `${symbol.toUpperCase()}USDT`;
  
  const params = {
    category: 'linear',
    symbol: normalizedSymbol,
    limit: Math.min(limit, 200),
  };
  
  if (startTime) params.startTime = startTime;
  if (endTime) params.endTime = endTime;
  
  const data = await makeRequest(CONFIG.endpoints.fundingRate, params);
  
  return data.list.map(item => ({
    exchange: 'bybit',
    symbol: item.symbol.replace('USDT', ''),
    pair: item.symbol,
    fundingRate: parseFloat(item.fundingRate),
    fundingRatePercent: parseFloat(item.fundingRate) * 100,
    fundingTime: new Date(parseInt(item.fundingRateTimestamp)).toISOString(),
    timestamp: parseInt(item.fundingRateTimestamp),
  }));
}

/**
 * Get next funding time for a symbol
 * @param {string} symbol - Trading pair symbol
 * @returns {Promise<Object>} Next funding time info
 */
async function getNextFundingTime(symbol) {
  const rate = await getFundingRateBySymbol(symbol);
  
  const nextFundingTime = new Date(rate.nextFundingTime);
  const now = new Date();
  const timeUntilFunding = nextFundingTime - now;
  
  return {
    symbol: rate.symbol,
    nextFundingTime: rate.nextFundingTime,
    timeUntilFundingMs: Math.max(0, timeUntilFunding),
    timeUntilFundingSeconds: Math.max(0, Math.floor(timeUntilFunding / 1000)),
    timeUntilFundingFormatted: formatTimeRemaining(timeUntilFunding),
    currentRate: rate.fundingRate,
    currentRatePercent: rate.fundingRatePercent,
  };
}

/**
 * Get open interest data
 * @param {string} symbol - Trading pair symbol (optional)
 * @returns {Promise<Array|Object>} Open interest data
 */
async function getOpenInterest(symbol = null) {
  const params = {
    category: 'linear',
    intervalTime: '5min',
    limit: 1,
  };
  
  if (symbol) {
    const normalizedSymbol = symbol.toUpperCase().includes('USDT') 
      ? symbol.toUpperCase() 
      : `${symbol.toUpperCase()}USDT`;
    params.symbol = normalizedSymbol;
  }
  
  const data = await makeRequest(CONFIG.endpoints.openInterest, params);
  
  return data.list.map(item => ({
    symbol: item.symbol.replace('USDT', ''),
    pair: item.symbol,
    openInterest: parseFloat(item.openInterest),
    timestamp: new Date(parseInt(item.timestamp)).toISOString(),
  }));
}

/**
 * Get combined funding rates (already includes volume in ticker)
 * @returns {Promise<Array>} Combined data
 */
async function getFundingRatesWithVolume() {
  // Bybit ticker already includes volume data
  return getAllFundingRates();
}

/**
 * Format time remaining as human readable
 */
function formatTimeRemaining(ms) {
  if (ms <= 0) return '0:00:00';
  
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((ms % (1000 * 60)) / 1000);
  
  return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Get exchange status
 * @returns {Promise<Object>} Exchange status
 */
async function getExchangeStatus() {
  try {
    const startTime = Date.now();
    await makeRequest(CONFIG.endpoints.tickers, { 
      category: 'linear',
      symbol: 'BTCUSDT',
    });
    const latency = Date.now() - startTime;
    
    return {
      exchange: 'bybit',
      status: 'online',
      latency,
      lastCheck: new Date().toISOString(),
    };
  } catch (error) {
    return {
      exchange: 'bybit',
      status: 'offline',
      error: error.message,
      lastCheck: new Date().toISOString(),
    };
  }
}

module.exports = {
  getAllFundingRates,
  getFundingRateBySymbol,
  getHistoricalRates,
  getNextFundingTime,
  getOpenInterest,
  getFundingRatesWithVolume,
  getExchangeStatus,
};
