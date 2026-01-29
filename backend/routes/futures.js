/**
 * Futures Routes
 * 
 * API endpoints for funding rate data from multiple exchanges.
 * Uses aggregator service for combined data and spread calculations.
 */

const express = require('express');
const router = express.Router();

const { ERROR_CODES, CACHE_TTL } = require('../config/constants');
const fundingAggregator = require('../services/fundingAggregator');
const fundingCache = require('../services/fundingCache');
const binanceService = require('../services/binanceFundingService');
const bybitService = require('../services/bybitFundingService');
const { 
  authenticate, 
  optionalAuth,
  requireWallet,
  loadSubscription,
  validateQuery,
  Joi,
} = require('../middleware');

// ===================
// GET /futures/funding-rates
// All current funding rates from all exchanges
// ===================
router.get('/funding-rates', optionalAuth, loadSubscription, async (req, res) => {
  try {
    const { exchanges, symbols, minRate, limit = 100 } = req.query;
    
    // Get cached or fresh data
    let data = fundingCache.getCachedRates();
    if (!data.data) {
      data = { data: await fundingAggregator.getAllRates() };
    }
    
    let rates = data.data.rates || [];
    
    // Apply filters
    if (exchanges) {
      const exchangeList = exchanges.split(',').map(e => e.toLowerCase().trim());
      rates = rates.filter(r => exchangeList.includes(r.exchange.toLowerCase()));
    }
    
    if (symbols) {
      const symbolList = symbols.split(',').map(s => s.toUpperCase().trim());
      rates = rates.filter(r => symbolList.includes(r.symbol.toUpperCase()));
    }
    
    if (minRate) {
      const minRateValue = parseFloat(minRate);
      rates = rates.filter(r => Math.abs(r.fundingRate) >= minRateValue);
    }
    
    // Apply subscription limits
    const rateLimit = req.subscription?.features?.fundingRatesLimit || 10;
    const isLimited = rateLimit > 0 && rates.length > rateLimit;
    
    if (rateLimit > 0) {
      rates = rates.slice(0, Math.min(parseInt(limit), rateLimit));
    } else {
      rates = rates.slice(0, parseInt(limit));
    }
    
    res.status(200).json({
      success: true,
      data: {
        rates,
        meta: {
          totalRates: data.data.totalRates,
          exchanges: data.data.exchanges,
          lastUpdated: data.data.lastUpdated || data.lastUpdated,
          cached: data.cached || false,
          isLimited,
          limit: rateLimit,
        },
      },
    });
  } catch (error) {
    console.error('Get funding rates error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch funding rates',
      },
    });
  }
});

// ===================
// GET /futures/spreads
// Spread opportunities between exchanges
// ===================
router.get('/spreads', authenticate, requireWallet, loadSubscription, async (req, res) => {
  try {
    const { 
      minSpread, 
      minAPY,
      maxRisk,
      assets, 
      sortBy = 'spread',
      limit = 50,
      onlyOpportunities = 'false',
    } = req.query;
    
    // Check plan access
    const hasDexCexAccess = req.subscription?.plan === 'pro' || req.subscription?.plan === 'premium';
    if (!hasDexCexAccess) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'PLAN_REQUIRED',
          message: 'Pro or Premium plan required for spread opportunities',
          requiredPlan: 'pro',
        },
      });
    }
    
    // Build filters
    const filters = {
      sortBy,
      onlyOpportunities: onlyOpportunities === 'true',
    };
    
    if (minSpread) filters.minSpread = parseFloat(minSpread);
    if (minAPY) filters.minAPY = parseFloat(minAPY);
    if (maxRisk) filters.maxRisk = parseInt(maxRisk);
    if (assets) filters.assets = assets.split(',');
    
    const topSpreads = await fundingAggregator.getTopSpreads(parseInt(limit), filters);
    
    res.status(200).json({
      success: true,
      data: {
        spreads: topSpreads,
        meta: {
          count: topSpreads.length,
          filters,
          lastUpdated: new Date().toISOString(),
        },
      },
    });
  } catch (error) {
    console.error('Get spreads error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch spread opportunities',
      },
    });
  }
});

// ===================
// GET /futures/history/:symbol
// Historical funding rates for a symbol
// ===================
router.get('/history/:symbol', authenticate, requireWallet, loadSubscription, async (req, res) => {
  try {
    const { symbol } = req.params;
    const { exchange, period = '7d', limit = 100 } = req.query;
    
    // Check plan access
    const hasHistoryAccess = req.subscription?.plan === 'pro' || req.subscription?.plan === 'premium';
    if (!hasHistoryAccess) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'PLAN_REQUIRED',
          message: 'Pro or Premium plan required for historical data',
          requiredPlan: 'pro',
        },
      });
    }
    
    // Calculate time range
    const endTime = Date.now();
    let startTime;
    switch (period) {
      case '24h':
        startTime = endTime - 24 * 60 * 60 * 1000;
        break;
      case '7d':
        startTime = endTime - 7 * 24 * 60 * 60 * 1000;
        break;
      case '30d':
        startTime = endTime - 30 * 24 * 60 * 60 * 1000;
        break;
      case '90d':
        startTime = endTime - 90 * 24 * 60 * 60 * 1000;
        break;
      default:
        startTime = endTime - 7 * 24 * 60 * 60 * 1000;
    }
    
    // Fetch from exchanges
    const normalizedSymbol = symbol.toUpperCase();
    const limitNum = parseInt(limit);
    
    let history;
    if (exchange === 'binance') {
      history = await binanceService.getHistoricalRates(normalizedSymbol, limitNum, startTime, endTime);
    } else if (exchange === 'bybit') {
      history = await bybitService.getHistoricalRates(normalizedSymbol, limitNum, startTime, endTime);
    } else {
      // Get from both exchanges
      history = await fundingAggregator.getHistoricalComparison(normalizedSymbol, limitNum);
    }
    
    res.status(200).json({
      success: true,
      data: {
        symbol: normalizedSymbol,
        period,
        history,
        meta: {
          exchange: exchange || 'all',
          startTime: new Date(startTime).toISOString(),
          endTime: new Date(endTime).toISOString(),
        },
      },
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch historical data',
      },
    });
  }
});

// ===================
// GET /futures/exchanges
// List of supported exchanges and their status
// ===================
router.get('/exchanges', async (req, res) => {
  try {
    const status = await fundingAggregator.getExchangeStatus();
    
    res.status(200).json({
      success: true,
      data: {
        exchanges: [
          {
            id: 'binance',
            name: 'Binance',
            type: 'futures',
            status: status.exchanges.find(e => e.exchange === 'binance')?.status || 'unknown',
            latency: status.exchanges.find(e => e.exchange === 'binance')?.latency,
            features: ['fundingRates', 'perpetuals', 'history'],
          },
          {
            id: 'bybit',
            name: 'Bybit',
            type: 'futures',
            status: status.exchanges.find(e => e.exchange === 'bybit')?.status || 'unknown',
            latency: status.exchanges.find(e => e.exchange === 'bybit')?.latency,
            features: ['fundingRates', 'perpetuals', 'history', 'openInterest'],
          },
        ],
        allOnline: status.allOnline,
        lastChecked: status.lastChecked,
      },
    });
  } catch (error) {
    console.error('Get exchanges error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch exchange status',
      },
    });
  }
});

// ===================
// GET /futures/funding-rates/:symbol
// Funding rate for a specific symbol
// ===================
router.get('/funding-rates/:symbol', optionalAuth, async (req, res) => {
  try {
    const { symbol } = req.params;
    
    const ratesByAsset = await fundingAggregator.getRatesByAsset(symbol);
    
    res.status(200).json({
      success: true,
      data: ratesByAsset,
    });
  } catch (error) {
    console.error('Get symbol funding rate error:', error);
    
    if (error.message.includes('No rates found')) {
      return res.status(404).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: `No funding rate data found for ${req.params.symbol}`,
        },
      });
    }
    
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch funding rate',
      },
    });
  }
});

// ===================
// GET /futures/top-opportunities
// Top spread opportunities
// ===================
router.get('/top-opportunities', authenticate, requireWallet, loadSubscription, async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    
    const topSpreads = await fundingAggregator.getTopSpreads(parseInt(limit), {
      onlyOpportunities: true,
      sortBy: 'spread',
    });
    
    res.status(200).json({
      success: true,
      data: {
        opportunities: topSpreads,
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Get top opportunities error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch opportunities',
      },
    });
  }
});

// ===================
// GET /futures/summary
// Quick stats summary
// ===================
router.get('/summary', optionalAuth, loadSubscription, async (req, res) => {
  try {
    let summary = fundingCache.getCachedSummary();
    if (!summary.data) {
      summary = { data: await fundingAggregator.getSummaryStats() };
    }
    
    res.status(200).json({
      success: true,
      data: summary.data,
    });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch summary',
      },
    });
  }
});

// ===================
// POST /futures/refresh
// Manual cache refresh (admin only)
// ===================
router.post('/refresh', authenticate, async (req, res) => {
  try {
    // Could add admin check here
    await fundingCache.refreshCache();
    
    res.status(200).json({
      success: true,
      message: 'Cache refreshed',
      data: fundingCache.getCacheStatus(),
    });
  } catch (error) {
    console.error('Refresh cache error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to refresh cache',
      },
    });
  }
});

// ===================
// GET /futures/cache-status
// Cache status for debugging
// ===================
router.get('/cache-status', async (req, res) => {
  res.status(200).json({
    success: true,
    data: fundingCache.getCacheStatus(),
  });
});

module.exports = router;
