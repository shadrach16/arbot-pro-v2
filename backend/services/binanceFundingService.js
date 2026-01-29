/**
 * Binance Funding Rate Service
 * 
 * Fetches real-time and historical funding rates from Binance Futures public API.
 * No API key required for public endpoints.
 */

const axios = require('axios');
const { exchanges } = require('../config/exchanges');

// Configuration
const CONFIG = {
  baseUrl: exchanges.binance.futures.baseUrl,
  endpoints: exchanges.binance.futures.endpoints,
  rateLimit: exchanges.binance.futures.rateLimit,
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
    return response.data;
  } catch (error) {
    if (error.response?.status === 429) {
      throw new Error('Binance rate limit exceeded');
    }
    if (error.code === 'ECONNABORTED') {
      throw new Error('Binance API timeout');
    }
    throw error;
  }
}

/**
 * Transform Binance response to standardized format
 */
function transformFundingRate(item) {
  const rate = parseFloat(item.lastFundingRate || item.fundingRate);
  const fundingInterval = 8; // Binance uses 8-hour funding intervals
  const annualMultiplier = (24 / fundingInterval) * 365;
  
  return {
    exchange: 'binance',
    symbol: item.symbol.replace('USDT', ''),
    pair: item.symbol,
    fundingRate: rate,
    fundingRatePercent: rate * 100,
    fundingRateBps: rate * 10000, // Basis points
    estimatedAPY: rate * annualMultiplier * 100, // Annualized as percentage
    nextFundingTime: item.nextFundingTime ? new Date(item.nextFundingTime).toISOString() : null,
    nextFundingIn: item.nextFundingTime ? Math.max(0, item.nextFundingTime - Date.now()) : null,
    markPrice: parseFloat(item.markPrice || 0),
    indexPrice: parseFloat(item.indexPrice || 0),
    interestRate: parseFloat(item.interestRate || 0),
    timestamp: new Date().toISOString(),
  };
}

/**
 * Get all current funding rates from Binance
 * @returns {Promise<Array>} Array of standardized funding rate objects
 */
async function getAllFundingRates() {
  const data = await makeRequest(CONFIG.endpoints.premiumIndex);
  
  return data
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
  
  const data = await makeRequest(CONFIG.endpoints.premiumIndex, {
    symbol: normalizedSymbol,
  });
  
  if (!data || (Array.isArray(data) && data.length === 0)) {
    throw new Error(`No funding rate data for ${symbol}`);
  }
  
  return transformFundingRate(Array.isArray(data) ? data[0] : data);
}

/**
 * Get historical funding rates for a symbol
 * @param {string} symbol - Trading pair symbol
 * @param {number} limit - Number of historical records (max 1000)
 * @param {number} startTime - Start timestamp (optional)
 * @param {number} endTime - End timestamp (optional)
 * @returns {Promise<Array>} Array of historical funding rate records
 */
async function getHistoricalRates(symbol, limit = 100, startTime = null, endTime = null) {
  const normalizedSymbol = symbol.toUpperCase().includes('USDT') 
    ? symbol.toUpperCase() 
    : `${symbol.toUpperCase()}USDT`;
  
  const params = {
    symbol: normalizedSymbol,
    limit: Math.min(limit, 1000),
  };
  
  if (startTime) params.startTime = startTime;
  if (endTime) params.endTime = endTime;
  
  const data = await makeRequest(CONFIG.endpoints.fundingRate, params);
  
  return data.map(item => ({
    exchange: 'binance',
    symbol: item.symbol.replace('USDT', ''),
    pair: item.symbol,
    fundingRate: parseFloat(item.fundingRate),
    fundingRatePercent: parseFloat(item.fundingRate) * 100,
    fundingTime: new Date(item.fundingTime).toISOString(),
    timestamp: item.fundingTime,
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
 * Get 24h ticker data for additional info
 * @param {string} symbol - Trading pair symbol (optional, if null returns all)
 * @returns {Promise<Array|Object>} Ticker data
 */
async function get24hTicker(symbol = null) {
  const params = {};
  if (symbol) {
    const normalizedSymbol = symbol.toUpperCase().includes('USDT') 
      ? symbol.toUpperCase() 
      : `${symbol.toUpperCase()}USDT`;
    params.symbol = normalizedSymbol;
  }
  
  const data = await makeRequest(CONFIG.endpoints.ticker24h, params);
  
  const transform = (item) => ({
    symbol: item.symbol.replace('USDT', ''),
    pair: item.symbol,
    lastPrice: parseFloat(item.lastPrice),
    priceChange: parseFloat(item.priceChange),
    priceChangePercent: parseFloat(item.priceChangePercent),
    volume: parseFloat(item.volume),
    quoteVolume: parseFloat(item.quoteVolume),
    highPrice: parseFloat(item.highPrice),
    lowPrice: parseFloat(item.lowPrice),
    openPrice: parseFloat(item.openPrice),
    count: parseInt(item.count), // Number of trades
  });
  
  if (symbol) {
    return transform(data);
  }
  
  return data
    .filter(item => item.symbol.endsWith('USDT'))
    .map(transform);
}

/**
 * Get combined funding rates with 24h volume
 * @returns {Promise<Array>} Combined data
 */
async function getFundingRatesWithVolume() {
  const [fundingRates, tickers] = await Promise.all([
    getAllFundingRates(),
    get24hTicker(),
  ]);
  
  const tickerMap = new Map(tickers.map(t => [t.symbol, t]));
  
  return fundingRates.map(rate => ({
    ...rate,
    volume24h: tickerMap.get(rate.symbol)?.quoteVolume || 0,
    priceChange24h: tickerMap.get(rate.symbol)?.priceChangePercent || 0,
    trades24h: tickerMap.get(rate.symbol)?.count || 0,
  }));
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
    await makeRequest(CONFIG.endpoints.premiumIndex, { symbol: 'BTCUSDT' });
    const latency = Date.now() - startTime;
    
    return {
      exchange: 'binance',
      status: 'online',
      latency,
      lastCheck: new Date().toISOString(),
    };
  } catch (error) {
    return {
      exchange: 'binance',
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
  get24hTicker,
  getFundingRatesWithVolume,
  getExchangeStatus,
};
