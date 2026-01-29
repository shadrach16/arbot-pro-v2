/**
 * Funding Rate Aggregator Service
 * 
 * Aggregates funding rates from multiple exchanges, calculates spreads,
 * and identifies arbitrage opportunities.
 */

const binanceService = require('./binanceFundingService');
const bybitService = require('./bybitFundingService');
const { getDatabase, runAsync } = require('../config/database');

// Cache configuration
const CACHE_TTL = 30 * 1000; // 30 seconds
let cache = {
  allRates: { data: null, timestamp: 0 },
  spreads: { data: null, timestamp: 0 },
  exchangeStatus: { data: null, timestamp: 0 },
};

// Risk scoring weights
const RISK_WEIGHTS = {
  exchangeReliability: {
    binance: 1,
    bybit: 1.2,
    okx: 1.3,
  },
  volumeThresholds: {
    high: 100000000, // $100M+ = low risk
    medium: 10000000, // $10M+ = medium risk
    low: 0, // < $10M = high risk
  },
};

/**
 * Calculate risk score (1-5, lower is better)
 */
function calculateRiskScore(spread, exchanges, volume = 0) {
  let score = 1;
  
  // Exchange reliability
  const exchangeRisk = Math.max(
    RISK_WEIGHTS.exchangeReliability[exchanges.long] || 2,
    RISK_WEIGHTS.exchangeReliability[exchanges.short] || 2
  );
  score += (exchangeRisk - 1) * 0.5;
  
  // Volume-based risk
  if (volume < RISK_WEIGHTS.volumeThresholds.medium) {
    score += 1;
  } else if (volume < RISK_WEIGHTS.volumeThresholds.high) {
    score += 0.5;
  }
  
  // Spread volatility risk (very high spreads may be anomalies)
  if (Math.abs(spread) > 0.005) { // > 0.5%
    score += 1;
  }
  
  return Math.min(5, Math.max(1, Math.round(score)));
}

/**
 * Get all funding rates from all exchanges
 * @param {boolean} useCache - Whether to use cached data
 * @returns {Promise<Object>} Combined rates from all exchanges
 */
async function getAllRates(useCache = true) {
  const now = Date.now();
  
  // Check cache
  if (useCache && cache.allRates.data && (now - cache.allRates.timestamp) < CACHE_TTL) {
    return cache.allRates.data;
  }
  
  // Fetch from all exchanges in parallel
  const results = await Promise.allSettled([
    binanceService.getAllFundingRates(),
    bybitService.getAllFundingRates(),
  ]);
  
  const binanceRates = results[0].status === 'fulfilled' ? results[0].value : [];
  const bybitRates = results[1].status === 'fulfilled' ? results[1].value : [];
  
  const errors = results
    .filter(r => r.status === 'rejected')
    .map(r => r.reason?.message || 'Unknown error');
  
  const allRates = [...binanceRates, ...bybitRates];
  
  const result = {
    lastUpdated: new Date().toISOString(),
    totalRates: allRates.length,
    exchanges: {
      binance: { count: binanceRates.length, status: results[0].status },
      bybit: { count: bybitRates.length, status: results[1].status },
    },
    rates: allRates,
    errors: errors.length > 0 ? errors : null,
  };
  
  // Update cache
  cache.allRates = { data: result, timestamp: now };
  
  return result;
}

/**
 * Calculate spread opportunities between exchanges
 * @param {boolean} useCache - Whether to use cached data
 * @returns {Promise<Array>} Array of spread opportunities
 */
async function getSpreadOpportunities(useCache = true) {
  const now = Date.now();
  
  // Check cache
  if (useCache && cache.spreads.data && (now - cache.spreads.timestamp) < CACHE_TTL) {
    return cache.spreads.data;
  }
  
  const { rates } = await getAllRates(useCache);
  
  // Group rates by symbol
  const ratesBySymbol = {};
  rates.forEach(rate => {
    if (!ratesBySymbol[rate.symbol]) {
      ratesBySymbol[rate.symbol] = [];
    }
    ratesBySymbol[rate.symbol].push(rate);
  });
  
  // Calculate spreads for symbols on multiple exchanges
  const spreads = Object.entries(ratesBySymbol)
    .filter(([symbol, symbolRates]) => symbolRates.length >= 2)
    .map(([symbol, symbolRates]) => {
      // Sort by funding rate (highest first)
      const sorted = [...symbolRates].sort((a, b) => b.fundingRate - a.fundingRate);
      
      const highest = sorted[0];
      const lowest = sorted[sorted.length - 1];
      
      const spread = highest.fundingRate - lowest.fundingRate;
      const fundingInterval = 8; // hours
      const annualMultiplier = (24 / fundingInterval) * 365;
      const estimatedAPY = spread * annualMultiplier * 100;
      
      // Get combined volume
      const totalVolume = symbolRates.reduce((sum, r) => sum + (r.volume24h || r.turnover24h || 0), 0);
      
      // Find next funding time (earliest across exchanges)
      const nextFundingTimes = symbolRates
        .filter(r => r.nextFundingIn)
        .map(r => r.nextFundingIn);
      const nextPaymentIn = nextFundingTimes.length > 0 ? Math.min(...nextFundingTimes) : null;
      
      // Calculate risk score
      const riskScore = calculateRiskScore(
        spread,
        { long: lowest.exchange, short: highest.exchange },
        totalVolume
      );
      
      return {
        asset: symbol,
        pair: `${symbol}USDT`,
        
        // Long side (lower rate - pay less or receive more)
        longExchange: lowest.exchange,
        longRate: lowest.fundingRate,
        longRatePercent: lowest.fundingRatePercent,
        longAPY: lowest.estimatedAPY,
        
        // Short side (higher rate - receive more)
        shortExchange: highest.exchange,
        shortRate: highest.fundingRate,
        shortRatePercent: highest.fundingRatePercent,
        shortAPY: highest.estimatedAPY,
        
        // Spread calculations
        spread,
        spreadPercent: spread * 100,
        spreadBps: spread * 10000,
        estimatedAPY,
        
        // Timing
        nextPaymentIn,
        nextPaymentFormatted: nextPaymentIn ? formatTimeRemaining(nextPaymentIn) : null,
        
        // Additional data
        allExchangeRates: symbolRates.map(r => ({
          exchange: r.exchange,
          rate: r.fundingRate,
          ratePercent: r.fundingRatePercent,
        })),
        volume24h: totalVolume,
        riskScore,
        
        // Is it a real opportunity? (one positive, one negative or significant spread)
        isOpportunity: (highest.fundingRate > 0 && lowest.fundingRate < 0) || Math.abs(spread) > 0.0001,
        
        lastUpdated: new Date().toISOString(),
      };
    })
    .sort((a, b) => Math.abs(b.spread) - Math.abs(a.spread));
  
  const result = {
    lastUpdated: new Date().toISOString(),
    totalOpportunities: spreads.length,
    realOpportunities: spreads.filter(s => s.isOpportunity).length,
    spreads,
  };
  
  // Update cache
  cache.spreads = { data: result, timestamp: now };
  
  return result;
}

/**
 * Get rates for a specific asset across all exchanges
 * @param {string} asset - Asset symbol (e.g., 'BTC')
 * @returns {Promise<Object>} Asset rates from all exchanges
 */
async function getRatesByAsset(asset) {
  const { rates } = await getAllRates();
  
  const assetRates = rates.filter(
    r => r.symbol.toLowerCase() === asset.toLowerCase()
  );
  
  if (assetRates.length === 0) {
    throw new Error(`No rates found for ${asset}`);
  }
  
  const sorted = [...assetRates].sort((a, b) => b.fundingRate - a.fundingRate);
  const highest = sorted[0];
  const lowest = sorted[sorted.length - 1];
  const spread = highest.fundingRate - lowest.fundingRate;
  
  return {
    asset: asset.toUpperCase(),
    rates: assetRates,
    summary: {
      highestRate: { exchange: highest.exchange, rate: highest.fundingRatePercent },
      lowestRate: { exchange: lowest.exchange, rate: lowest.fundingRatePercent },
      spread: spread * 100,
      avgRate: assetRates.reduce((sum, r) => sum + r.fundingRate, 0) / assetRates.length * 100,
    },
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Get top spread opportunities
 * @param {number} limit - Number of opportunities to return
 * @param {Object} filters - Filter options
 * @returns {Promise<Array>} Top opportunities
 */
async function getTopSpreads(limit = 20, filters = {}) {
  const { spreads } = await getSpreadOpportunities();
  
  let filtered = spreads;
  
  // Apply filters
  if (filters.minSpread) {
    filtered = filtered.filter(s => Math.abs(s.spread) >= filters.minSpread);
  }
  
  if (filters.minAPY) {
    filtered = filtered.filter(s => Math.abs(s.estimatedAPY) >= filters.minAPY);
  }
  
  if (filters.maxRisk) {
    filtered = filtered.filter(s => s.riskScore <= filters.maxRisk);
  }
  
  if (filters.assets && filters.assets.length > 0) {
    const assetSet = new Set(filters.assets.map(a => a.toUpperCase()));
    filtered = filtered.filter(s => assetSet.has(s.asset));
  }
  
  if (filters.onlyOpportunities) {
    filtered = filtered.filter(s => s.isOpportunity);
  }
  
  // Sort by specified field
  const sortField = filters.sortBy || 'spread';
  const sortOrder = filters.sortOrder === 'asc' ? 1 : -1;
  
  filtered.sort((a, b) => {
    switch (sortField) {
      case 'apy':
        return (Math.abs(b.estimatedAPY) - Math.abs(a.estimatedAPY)) * sortOrder;
      case 'risk':
        return (a.riskScore - b.riskScore) * sortOrder;
      case 'volume':
        return (b.volume24h - a.volume24h) * sortOrder;
      case 'nextPayment':
        return ((a.nextPaymentIn || Infinity) - (b.nextPaymentIn || Infinity)) * sortOrder;
      case 'spread':
      default:
        return (Math.abs(b.spread) - Math.abs(a.spread)) * sortOrder;
    }
  });
  
  return filtered.slice(0, limit);
}

/**
 * Get exchange status for all exchanges
 * @returns {Promise<Object>} Status of all exchanges
 */
async function getExchangeStatus() {
  const now = Date.now();
  
  // Check cache (shorter TTL for status)
  if (cache.exchangeStatus.data && (now - cache.exchangeStatus.timestamp) < 60000) {
    return cache.exchangeStatus.data;
  }
  
  const results = await Promise.allSettled([
    binanceService.getExchangeStatus(),
    bybitService.getExchangeStatus(),
  ]);
  
  const statuses = results.map(r => 
    r.status === 'fulfilled' ? r.value : { status: 'error', error: r.reason?.message }
  );
  
  const result = {
    lastChecked: new Date().toISOString(),
    exchanges: statuses,
    allOnline: statuses.every(s => s.status === 'online'),
  };
  
  // Update cache
  cache.exchangeStatus = { data: result, timestamp: now };
  
  return result;
}

/**
 * Get historical rates comparison between exchanges
 * @param {string} symbol - Asset symbol
 * @param {number} limit - Number of records per exchange
 * @returns {Promise<Object>} Historical comparison data
 */
async function getHistoricalComparison(symbol, limit = 50) {
  const results = await Promise.allSettled([
    binanceService.getHistoricalRates(symbol, limit),
    bybitService.getHistoricalRates(symbol, limit),
  ]);
  
  const binanceHistory = results[0].status === 'fulfilled' ? results[0].value : [];
  const bybitHistory = results[1].status === 'fulfilled' ? results[1].value : [];
  
  return {
    symbol: symbol.toUpperCase(),
    binance: binanceHistory,
    bybit: bybitHistory,
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Get summary statistics
 * @returns {Promise<Object>} Aggregated statistics
 */
async function getSummaryStats() {
  const { spreads, totalOpportunities, realOpportunities } = await getSpreadOpportunities();
  
  const topSpreads = spreads.slice(0, 10);
  const avgSpread = spreads.reduce((sum, s) => sum + Math.abs(s.spread), 0) / spreads.length || 0;
  const maxSpread = spreads.length > 0 ? Math.abs(spreads[0].spread) : 0;
  
  // Find next funding time
  const validTimes = spreads.filter(s => s.nextPaymentIn);
  const nextFunding = validTimes.length > 0 
    ? Math.min(...validTimes.map(s => s.nextPaymentIn))
    : null;
  
  return {
    totalOpportunities,
    realOpportunities,
    averageSpreadPercent: avgSpread * 100,
    maxSpreadPercent: maxSpread * 100,
    nextFundingIn: nextFunding,
    nextFundingFormatted: nextFunding ? formatTimeRemaining(nextFunding) : null,
    topAssets: topSpreads.map(s => s.asset),
    lastUpdated: new Date().toISOString(),
  };
}

/**
 * Clear cache (for manual refresh)
 */
function clearCache() {
  cache = {
    allRates: { data: null, timestamp: 0 },
    spreads: { data: null, timestamp: 0 },
    exchangeStatus: { data: null, timestamp: 0 },
  };
}

/**
 * Format time remaining as human readable
 */
function formatTimeRemaining(ms) {
  if (!ms || ms <= 0) return '0:00:00';
  
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((ms % (1000 * 60)) / 1000);
  
  return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

module.exports = {
  getAllRates,
  getSpreadOpportunities,
  getRatesByAsset,
  getTopSpreads,
  getExchangeStatus,
  getHistoricalComparison,
  getSummaryStats,
  clearCache,
};
