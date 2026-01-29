/**
 * Arbitrage Routes
 * 
 * Handles DEX/CEX price comparison and arbitrage signals.
 * Integrates with DEX Screener, CoinGecko, GoPlus Security, and Binance APIs.
 */

const express = require('express');
const router = express.Router();

const { getDatabase } = require('../config/database');
const { ERROR_CODES, CACHE_TTL } = require('../config/constants');
const { exchanges } = require('../config/exchanges');
const { 
  authenticate, 
  requireWallet,
  requireFeature,
  loadSubscription,
  validateQuery,
  Joi,
} = require('../middleware');

// Import services
const dexScreenerService = require('../services/dexScreenerService');
const coinGeckoService = require('../services/coinGeckoService');
const goPlusService = require('../services/goPlusService');
const arbitrageDetector = require('../services/arbitrageDetector');
const binanceOrderBook = require('../services/binanceOrderBook');

// ===================
// GET /arbitrage/signals
// Fetch arbitrage opportunities with filtering
// ===================
router.get('/signals', authenticate, requireWallet, requireFeature('arbitrageSignals'), async (req, res) => {
  try {
    const { 
      chain, 
      minSpread = 1, 
      minLiquidity = 5000, 
      minSecurity = 50,
      limit = 50 
    } = req.query;
    
    // Use arbitrageDetector service
    const signals = await arbitrageDetector.getCachedSignals({
      chain,
      minSpread: parseFloat(minSpread),
      minLiquidity: parseFloat(minLiquidity),
      minSecurityScore: parseInt(minSecurity),
      limit: parseInt(limit),
    });
    
    res.status(200).json({
      success: true,
      data: {
        lastUpdated: new Date().toISOString(),
        totalSignals: signals.length,
        filters: { chain, minSpread, minLiquidity, minSecurity },
        signals,
      },
    });
  } catch (error) {
    console.error('Get arbitrage signals error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch arbitrage signals',
      },
    });
  }
});

// ===================
// GET /arbitrage/scan
// Trigger a new scan for opportunities
// ===================
router.get('/scan', authenticate, requireWallet, requireFeature('arbitrageSignals'), async (req, res) => {
  try {
    const { chains } = req.query;
    const chainList = chains ? chains.split(',') : ['ethereum', 'bsc', 'polygon', 'arbitrum'];
    
    const result = await arbitrageDetector.findOpportunities({
      chains: chainList,
      minSpread: 1,
      minLiquidity: 5000,
      checkSecurity: true,
    });
    
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Arbitrage scan error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to scan for opportunities',
      },
    });
  }
});

// ===================
// GET /arbitrage/security/:chain/:address
// Get token security information
// ===================
router.get('/security/:chain/:address', authenticate, async (req, res) => {
  try {
    const { chain, address } = req.params;
    
    // Use goPlusService
    const security = await goPlusService.checkTokenSecurity(address, chain);
    
    if (!security) {
      return res.status(404).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Could not fetch security data for this token',
        },
      });
    }
    
    // Get warnings for better UX
    const warnings = await goPlusService.getWarnings(address, chain);
    
    res.status(200).json({
      success: true,
      data: {
        chain,
        address,
        security: {
          ...security,
          warnings,
        },
      },
    });
  } catch (error) {
    console.error('Get token security error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch security data',
      },
    });
  }
});

// ===================
// GET /arbitrage/top
// Get top arbitrage opportunities
// ===================
router.get('/top', authenticate, requireWallet, requireFeature('arbitrageSignals'), async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const signals = await arbitrageDetector.getCachedSignals({
      minSpread: 2,
      minLiquidity: 10000,
      minSecurityScore: 70,
      sortBy: 'netProfit',
      limit: parseInt(limit),
    });
    
    res.status(200).json({
      success: true,
      data: {
        lastUpdated: new Date().toISOString(),
        opportunities: signals,
      },
    });
  } catch (error) {
    console.error('Get top arbitrage error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch top opportunities',
      },
    });
  }
});

// ===================
// GET /arbitrage/stats
// Get arbitrage statistics per network
// ===================
router.get('/stats', authenticate, async (req, res) => {
  try {
    const stats = await arbitrageDetector.getNetworkStats();
    
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Get arbitrage stats error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch statistics',
      },
    });
  }
});

// ===================
// GET /arbitrage/order-book/:symbol
// Get Binance order book for a symbol
// ===================
router.get('/order-book/:symbol', authenticate, async (req, res) => {
  try {
    const { symbol } = req.params;
    const { depth = 20 } = req.query;
    
    const orderBook = await binanceOrderBook.getOrderBook(symbol, parseInt(depth));
    
    res.status(200).json({
      success: true,
      data: orderBook,
    });
  } catch (error) {
    console.error('Get order book error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch order book',
      },
    });
  }
});

// ===================
// GET /arbitrage/slippage/:symbol
// Calculate slippage for a trade
// ===================
router.get('/slippage/:symbol', authenticate, async (req, res) => {
  try {
    const { symbol } = req.params;
    const { quantity, side = 'buy' } = req.query;
    
    if (!quantity) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Quantity is required',
        },
      });
    }
    
    const slippage = await binanceOrderBook.calculateSlippage(
      symbol, 
      parseFloat(quantity), 
      side
    );
    
    res.status(200).json({
      success: true,
      data: slippage,
    });
  } catch (error) {
    console.error('Calculate slippage error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to calculate slippage',
      },
    });
  }
});

// ===================
// GET /arbitrage/dex-pairs/:chain
// Get DEX pairs from DEX Screener
// ===================
router.get('/dex-pairs/:chain', authenticate, async (req, res) => {
  try {
    const { chain } = req.params;
    const { limit = 20 } = req.query;
    
    const pairs = await dexScreenerService.getTopPairsByChain(chain, parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: {
        chain,
        count: pairs.length,
        pairs,
      },
    });
  } catch (error) {
    console.error('Get DEX pairs error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch DEX pairs',
      },
    });
  }
});

// ===================
// GET /arbitrage/token/:address
// Get token details from multiple sources
// ===================
router.get('/token/:address', authenticate, async (req, res) => {
  try {
    const { address } = req.params;
    const { chain = 'ethereum' } = req.query;
    
    // Fetch from multiple sources in parallel
    const [dexPairs, security] = await Promise.all([
      dexScreenerService.getTokenPairs(address, chain),
      goPlusService.checkTokenSecurity(address, chain),
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        address,
        chain,
        dexPairs,
        security,
      },
    });
  } catch (error) {
    console.error('Get token details error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch token details',
      },
    });
  }
});

// ===================
// GET /arbitrage/search
// Search for tokens/pairs
// ===================
router.get('/search', authenticate, async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Search query must be at least 2 characters',
        },
      });
    }
    
    const pairs = await dexScreenerService.searchPairs(q);
    
    res.status(200).json({
      success: true,
      data: {
        query: q,
        count: pairs.length,
        pairs: pairs.slice(0, 20),
      },
    });
  } catch (error) {
    console.error('Search pairs error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Search failed',
      },
    });
  }
});

// ===================
// GET /arbitrage/cex-price/:symbol
// Get CEX price from CoinGecko
// ===================
router.get('/cex-price/:symbol', authenticate, async (req, res) => {
  try {
    const { symbol } = req.params;
    
    const prices = await coinGeckoService.getPricesBySymbol([symbol]);
    
    if (!prices[symbol.toLowerCase()]) {
      return res.status(404).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: `Price not found for ${symbol}`,
        },
      });
    }
    
    res.status(200).json({
      success: true,
      data: prices[symbol.toLowerCase()],
    });
  } catch (error) {
    console.error('Get CEX price error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_EXTERNAL_API_ERROR,
        message: 'Failed to fetch price',
      },
    });
  }
});

module.exports = router;
