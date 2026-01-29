/**
 * Arbitrage Signal Detector Service
 * 
 * Compares DEX and CEX prices to detect arbitrage opportunities.
 * Integrates security checks and calculates net profit after fees.
 */

const dexScreener = require('./dexScreenerService');
const coinGecko = require('./coinGeckoService');
const goPlusService = require('./goPlusService');
const { getDatabase } = require('../config/database');

// In-memory signal cache
let signalCache = {
  signals: [],
  lastUpdated: null,
  stats: {},
};

// Configuration
const CONFIG = {
  MIN_SPREAD_PERCENT: 1.0,        // Minimum spread to consider
  MIN_LIQUIDITY_USD: 5000,        // Minimum DEX liquidity
  MIN_SECURITY_SCORE: 50,         // Minimum security score
  DEFAULT_TRADE_AMOUNT: 1000,     // Default trade amount for profit calc
  GAS_PRICE_GWEI: 30,             // Estimated gas price
  DEX_FEE_PERCENT: 0.3,           // Typical DEX fee (Uniswap)
  CEX_FEE_PERCENT: 0.1,           // Typical CEX fee
  SIGNAL_EXPIRY_MS: 300000,       // 5 minutes
  CHAINS: ['ethereum', 'bsc', 'polygon', 'arbitrum'],
};

// Gas cost estimates per chain (in USD, approximate)
const GAS_COSTS = {
  ethereum: 15,
  bsc: 0.5,
  polygon: 0.1,
  arbitrum: 1,
  optimism: 1,
  base: 0.5,
  avalanche: 1,
};

/**
 * Generate unique signal ID
 */
function generateSignalId(symbol, chain, dex) {
  return `sig_${symbol}_${chain}_${dex}_${Date.now()}`.toLowerCase();
}

/**
 * Calculate profit after fees
 * @param {number} spread - Spread percentage
 * @param {number} tradeAmount - Trade amount in USD
 * @param {string} chain - Chain for gas estimation
 * @param {number} buyTax - Token buy tax
 * @param {number} sellTax - Token sell tax
 * @returns {object} Profit breakdown
 */
function calculateProfit(spread, tradeAmount, chain, buyTax = 0, sellTax = 0) {
  const grossProfit = (Math.abs(spread) / 100) * tradeAmount;
  
  // Fee calculations
  const dexFee = tradeAmount * (CONFIG.DEX_FEE_PERCENT / 100);
  const cexFee = tradeAmount * (CONFIG.CEX_FEE_PERCENT / 100);
  const gasCost = GAS_COSTS[chain] || 5;
  
  // Token taxes
  const buyTaxAmount = tradeAmount * (buyTax / 100);
  const sellTaxAmount = tradeAmount * (sellTax / 100);
  
  // Total costs
  const totalFees = dexFee + cexFee + gasCost + buyTaxAmount + sellTaxAmount;
  const netProfit = grossProfit - totalFees;
  
  return {
    grossProfit: parseFloat(grossProfit.toFixed(2)),
    dexFee: parseFloat(dexFee.toFixed(2)),
    cexFee: parseFloat(cexFee.toFixed(2)),
    gasCost: parseFloat(gasCost.toFixed(2)),
    buyTaxAmount: parseFloat(buyTaxAmount.toFixed(2)),
    sellTaxAmount: parseFloat(sellTaxAmount.toFixed(2)),
    totalFees: parseFloat(totalFees.toFixed(2)),
    netProfit: parseFloat(netProfit.toFixed(2)),
    isProfitable: netProfit > 0,
    roi: parseFloat(((netProfit / tradeAmount) * 100).toFixed(2)),
  };
}

/**
 * Create signal object
 */
function createSignal(params) {
  const {
    symbol,
    tokenAddress,
    chain,
    dexName,
    dexPrice,
    cexPrice,
    liquidity,
    volume24h,
    pairAddress,
    priceChange24h,
    security,
    tradeAmount = CONFIG.DEFAULT_TRADE_AMOUNT,
  } = params;

  const spread = ((dexPrice - cexPrice) / cexPrice) * 100;
  const direction = spread > 0 ? 'dex_higher' : 'cex_higher';
  
  const profit = calculateProfit(
    spread,
    tradeAmount,
    chain,
    security?.buyTax || 0,
    security?.sellTax || 0
  );

  return {
    id: generateSignalId(symbol, chain, dexName),
    asset: symbol,
    network: chain,
    contractAddress: tokenAddress,
    pairAddress,
    
    // Prices
    dexName,
    dexPrice,
    cexName: 'binance', // Primary CEX
    cexPrice,
    
    // Spread
    spreadPercent: parseFloat(spread.toFixed(4)),
    spreadAbs: parseFloat(Math.abs(spread).toFixed(4)),
    direction,
    
    // Profit
    tradeAmount,
    ...profit,
    
    // Liquidity
    liquidityUsd: liquidity,
    volume24h,
    priceChange24h,
    
    // Security
    isHoneypot: security?.isHoneypot ?? false,
    hiddenFee: (security?.buyTax || 0) + (security?.sellTax || 0),
    securityScore: security?.score ?? 0,
    securityIssues: security?.issues || [],
    isSafe: security?.isSafe ?? false,
    
    // Metadata
    timestamp: new Date().toISOString(),
    expiresAt: new Date(Date.now() + CONFIG.SIGNAL_EXPIRY_MS).toISOString(),
  };
}

/**
 * Find arbitrage opportunities across DEX and CEX
 * @param {object} options - Search options
 * @returns {Promise<object>} Signals and stats
 */
async function findOpportunities(options = {}) {
  const {
    chains = CONFIG.CHAINS,
    minSpread = CONFIG.MIN_SPREAD_PERCENT,
    minLiquidity = CONFIG.MIN_LIQUIDITY_USD,
    minSecurityScore = CONFIG.MIN_SECURITY_SCORE,
    includeHoneypots = false,
    limit = 100,
    tradeAmount = CONFIG.DEFAULT_TRADE_AMOUNT,
  } = options;

  const startTime = Date.now();
  const signals = [];
  const stats = {
    chainsScanned: 0,
    pairsAnalyzed: 0,
    securityChecks: 0,
    opportunities: 0,
    profitableSignals: 0,
    totalProfitOpportunity: 0,
    avgSpread: 0,
    errors: [],
  };

  try {
    // Get CEX prices from CoinGecko/Binance
    const marketData = await coinGecko.getMarketData(200, 'market_cap_desc');
    const cexPrices = {};
    marketData.forEach(coin => {
      cexPrices[coin.symbol] = coin.currentPrice;
    });

    // Process each chain
    for (const chain of chains) {
      stats.chainsScanned++;
      
      try {
        // Get top pairs from DEX Screener
        const dexPairs = await dexScreener.getTopPairsByChain(chain, 100);
        
        for (const pair of dexPairs) {
          stats.pairsAnalyzed++;
          
          const symbol = pair.baseToken?.symbol?.toUpperCase();
          if (!symbol || !cexPrices[symbol]) continue;
          
          const dexPrice = pair.priceUsd;
          const cexPrice = cexPrices[symbol];
          
          if (!dexPrice || !cexPrice || dexPrice <= 0 || cexPrice <= 0) continue;
          
          // Calculate spread
          const spread = ((dexPrice - cexPrice) / cexPrice) * 100;
          
          // Filter by minimum spread
          if (Math.abs(spread) < minSpread) continue;
          
          // Filter by liquidity
          if (pair.liquidityUsd < minLiquidity) continue;
          
          // Get security data (cached)
          let security = null;
          if (pair.baseToken?.address) {
            try {
              security = await goPlusService.checkTokenSecurity(
                pair.baseToken.address,
                chain
              );
              stats.securityChecks++;
            } catch (err) {
              // Continue without security data
              stats.errors.push(`Security check failed for ${symbol}: ${err.message}`);
            }
          }
          
          // Filter honeypots unless explicitly included
          if (!includeHoneypots && security?.isHoneypot) continue;
          
          // Filter by security score
          if (security && security.score < minSecurityScore) continue;
          
          // Create signal
          const signal = createSignal({
            symbol,
            tokenAddress: pair.baseToken?.address,
            chain,
            dexName: pair.dexId,
            dexPrice,
            cexPrice,
            liquidity: pair.liquidityUsd,
            volume24h: pair.volume24h,
            pairAddress: pair.pairAddress,
            priceChange24h: pair.priceChange24h,
            security,
            tradeAmount,
          });
          
          signals.push(signal);
          stats.opportunities++;
          
          if (signal.isProfitable) {
            stats.profitableSignals++;
            stats.totalProfitOpportunity += signal.netProfit;
          }
        }
      } catch (chainError) {
        stats.errors.push(`Chain ${chain} error: ${chainError.message}`);
      }
    }

    // Sort by absolute spread (descending)
    signals.sort((a, b) => b.spreadAbs - a.spreadAbs);

    // Calculate average spread
    if (signals.length > 0) {
      stats.avgSpread = signals.reduce((sum, s) => sum + s.spreadAbs, 0) / signals.length;
    }

    // Update cache
    signalCache = {
      signals: signals.slice(0, limit),
      lastUpdated: new Date().toISOString(),
      stats: {
        ...stats,
        scanDuration: Date.now() - startTime,
      },
    };

    return signalCache;

  } catch (error) {
    console.error('[ArbitrageDetector] findOpportunities error:', error);
    stats.errors.push(`Global error: ${error.message}`);
    
    return {
      signals: signalCache.signals || [],
      lastUpdated: signalCache.lastUpdated,
      stats,
    };
  }
}

/**
 * Get cached signals (fast access)
 * @param {object} filters - Filter options
 * @returns {object} Filtered signals
 */
function getCachedSignals(filters = {}) {
  const {
    chain,
    minSpread,
    minProfit,
    minLiquidity,
    minSecurityScore,
    excludeHoneypots = true,
    sortBy = 'spreadAbs',
    sortOrder = 'desc',
    limit = 50,
  } = filters;

  let signals = [...(signalCache.signals || [])];

  // Apply filters
  if (chain) {
    signals = signals.filter(s => s.network === chain);
  }
  if (minSpread) {
    signals = signals.filter(s => s.spreadAbs >= minSpread);
  }
  if (minProfit) {
    signals = signals.filter(s => s.netProfit >= minProfit);
  }
  if (minLiquidity) {
    signals = signals.filter(s => s.liquidityUsd >= minLiquidity);
  }
  if (minSecurityScore) {
    signals = signals.filter(s => s.securityScore >= minSecurityScore);
  }
  if (excludeHoneypots) {
    signals = signals.filter(s => !s.isHoneypot);
  }

  // Remove expired signals
  const now = Date.now();
  signals = signals.filter(s => new Date(s.expiresAt).getTime() > now);

  // Sort
  signals.sort((a, b) => {
    const aVal = a[sortBy] ?? 0;
    const bVal = b[sortBy] ?? 0;
    return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
  });

  return {
    signals: signals.slice(0, limit),
    total: signals.length,
    lastUpdated: signalCache.lastUpdated,
    stats: signalCache.stats,
  };
}

/**
 * Get network statistics
 */
function getNetworkStats() {
  const stats = {
    ethereum: { signals: 0, avgSpread: 0, totalProfit: 0 },
    bsc: { signals: 0, avgSpread: 0, totalProfit: 0 },
    polygon: { signals: 0, avgSpread: 0, totalProfit: 0 },
    arbitrum: { signals: 0, avgSpread: 0, totalProfit: 0 },
  };

  const signals = signalCache.signals || [];
  
  signals.forEach(signal => {
    const network = signal.network;
    if (stats[network]) {
      stats[network].signals++;
      stats[network].avgSpread += signal.spreadAbs;
      stats[network].totalProfit += signal.netProfit > 0 ? signal.netProfit : 0;
    }
  });

  // Calculate averages
  Object.keys(stats).forEach(network => {
    if (stats[network].signals > 0) {
      stats[network].avgSpread /= stats[network].signals;
    }
  });

  return {
    byNetwork: stats,
    lastUpdated: signalCache.lastUpdated,
    totalSignals: signals.length,
  };
}

/**
 * Save signal to database (for historical tracking)
 */
function saveSignalToDb(signal) {
  try {
    const db = getDatabase();
    
    const stmt = db.prepare(`
      INSERT INTO arbitrage_signals_cache (
        signal_id, token_symbol, token_address, network, dex_name, dex_price,
        cex_name, cex_price, spread_percent, liquidity_usd, security_score,
        is_honeypot, net_profit_usd, created_at, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      signal.id,
      signal.asset,
      signal.contractAddress,
      signal.network,
      signal.dexName,
      signal.dexPrice,
      signal.cexName,
      signal.cexPrice,
      signal.spreadPercent,
      signal.liquidityUsd,
      signal.securityScore,
      signal.isHoneypot ? 1 : 0,
      signal.netProfit,
      signal.timestamp,
      signal.expiresAt
    );

    return true;
  } catch (error) {
    console.error('[ArbitrageDetector] saveSignalToDb error:', error.message);
    return false;
  }
}

/**
 * Clean up expired signals from database
 */
function cleanExpiredSignals() {
  try {
    const db = getDatabase();
    const stmt = db.prepare(`
      DELETE FROM arbitrage_signals_cache 
      WHERE expires_at < datetime('now')
    `);
    const result = stmt.run();
    return result.changes;
  } catch (error) {
    console.error('[ArbitrageDetector] cleanExpiredSignals error:', error.message);
    return 0;
  }
}

/**
 * Get signal by ID
 */
function getSignalById(signalId) {
  return signalCache.signals?.find(s => s.id === signalId) || null;
}

/**
 * Clear signal cache
 */
function clearCache() {
  signalCache = {
    signals: [],
    lastUpdated: null,
    stats: {},
  };
}

module.exports = {
  findOpportunities,
  getCachedSignals,
  getNetworkStats,
  getSignalById,
  saveSignalToDb,
  cleanExpiredSignals,
  calculateProfit,
  clearCache,
  CONFIG,
  GAS_COSTS,
};
