/**
 * DEX Screener Price Service
 * 
 * Fetches real-time token prices and pair data from DEX Screener's free API.
 * Supports multiple chains: Ethereum, BSC, Polygon, Arbitrum, etc.
 */

const axios = require('axios');
const { exchanges } = require('../config/exchanges');

// In-memory cache
const cache = {
  pairs: new Map(),     // chainId -> { data, timestamp }
  tokens: new Map(),    // address -> { data, timestamp }
  search: new Map(),    // query -> { data, timestamp }
};

const CACHE_TTL = {
  PAIRS: 30000,         // 30 seconds
  TOKENS: 30000,        // 30 seconds
  SEARCH: 60000,        // 60 seconds
};

const BASE_URL = exchanges.dexscreener.baseUrl;

// Chain ID mapping for DEX Screener
const CHAIN_IDS = {
  ethereum: 'ethereum',
  eth: 'ethereum',
  bsc: 'bsc',
  bnb: 'bsc',
  polygon: 'polygon',
  matic: 'polygon',
  arbitrum: 'arbitrum',
  arb: 'arbitrum',
  optimism: 'optimism',
  op: 'optimism',
  avalanche: 'avalanche',
  avax: 'avalanche',
  base: 'base',
  solana: 'solana',
  sol: 'solana',
};

/**
 * Normalize chain identifier
 * @param {string} chain - Chain name or ID
 * @returns {string} Normalized chain ID
 */
function normalizeChain(chain) {
  return CHAIN_IDS[chain?.toLowerCase()] || chain?.toLowerCase() || 'ethereum';
}

/**
 * Get all pairs for a token by address
 * @param {string} address - Token contract address
 * @param {string} chain - Optional chain filter
 * @returns {Promise<object[]>} Array of pair data
 */
async function getTokenPairs(address, chain = null) {
  const cacheKey = `${address.toLowerCase()}-${chain || 'all'}`;
  const cached = cache.tokens.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL.TOKENS) {
    return cached.data;
  }

  try {
    const response = await axios.get(`${BASE_URL}/dex/tokens/${address}`, {
      timeout: 10000,
    });

    let pairs = response.data.pairs || [];

    // Filter by chain if specified
    if (chain) {
      const normalizedChain = normalizeChain(chain);
      pairs = pairs.filter(p => p.chainId === normalizedChain);
    }

    // Transform data
    const transformed = pairs.map(transformPairData);

    cache.tokens.set(cacheKey, {
      data: transformed,
      timestamp: Date.now(),
    });

    return transformed;
  } catch (error) {
    console.error('[DexScreener] getTokenPairs error:', error.message);
    // Return cached data if available, even if stale
    if (cached) return cached.data;
    throw error;
  }
}

/**
 * Get pair details by pair address
 * @param {string} chainId - Chain identifier
 * @param {string} pairAddress - Pair contract address
 * @returns {Promise<object>} Pair data
 */
async function getPairDetails(chainId, pairAddress) {
  const normalizedChain = normalizeChain(chainId);
  const cacheKey = `${normalizedChain}-${pairAddress.toLowerCase()}`;
  const cached = cache.pairs.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL.PAIRS) {
    return cached.data;
  }

  try {
    const response = await axios.get(`${BASE_URL}/dex/pairs/${normalizedChain}/${pairAddress}`, {
      timeout: 10000,
    });

    const pair = response.data.pair || null;
    if (!pair) return null;

    const transformed = transformPairData(pair);

    cache.pairs.set(cacheKey, {
      data: transformed,
      timestamp: Date.now(),
    });

    return transformed;
  } catch (error) {
    console.error('[DexScreener] getPairDetails error:', error.message);
    if (cached) return cached.data;
    throw error;
  }
}

/**
 * Search pairs by query (name/symbol)
 * @param {string} query - Search query
 * @returns {Promise<object[]>} Array of pair data
 */
async function searchPairs(query) {
  const cacheKey = query.toLowerCase().trim();
  const cached = cache.search.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL.SEARCH) {
    return cached.data;
  }

  try {
    const response = await axios.get(`${BASE_URL}/dex/search`, {
      params: { q: query },
      timeout: 10000,
    });

    const pairs = response.data.pairs || [];
    const transformed = pairs.map(transformPairData);

    cache.search.set(cacheKey, {
      data: transformed,
      timestamp: Date.now(),
    });

    return transformed;
  } catch (error) {
    console.error('[DexScreener] searchPairs error:', error.message);
    if (cached) return cached.data;
    return [];
  }
}

/**
 * Get top pairs by chain
 * @param {string} chainId - Chain identifier
 * @param {number} limit - Number of pairs to return
 * @returns {Promise<object[]>} Array of pair data
 */
async function getTopPairsByChain(chainId, limit = 50) {
  const normalizedChain = normalizeChain(chainId);
  const cacheKey = `top-${normalizedChain}`;
  const cached = cache.pairs.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL.PAIRS) {
    return cached.data.slice(0, limit);
  }

  try {
    // DEX Screener doesn't have a direct "top pairs" endpoint
    // Use search with popular tokens for each chain
    const popularTokens = {
      ethereum: ['ETH', 'USDT', 'USDC', 'WBTC', 'LINK'],
      bsc: ['BNB', 'BUSD', 'CAKE', 'XVS', 'BAKE'],
      polygon: ['MATIC', 'USDC', 'USDT', 'WETH', 'LINK'],
      arbitrum: ['ARB', 'ETH', 'USDC', 'GMX', 'MAGIC'],
      base: ['ETH', 'USDC', 'cbETH', 'AERO'],
      solana: ['SOL', 'USDC', 'RAY', 'BONK', 'JTO'],
    };

    const tokens = popularTokens[normalizedChain] || ['ETH', 'USDT', 'USDC'];
    
    // Fetch pairs for each token
    const allPairs = [];
    for (const token of tokens.slice(0, 3)) {
      const results = await searchPairs(token);
      const chainPairs = results.filter(p => p.chainId === normalizedChain);
      allPairs.push(...chainPairs);
    }

    // Remove duplicates and sort by liquidity
    const uniquePairs = Array.from(
      new Map(allPairs.map(p => [p.pairAddress, p])).values()
    ).sort((a, b) => (b.liquidityUsd || 0) - (a.liquidityUsd || 0));

    cache.pairs.set(cacheKey, {
      data: uniquePairs,
      timestamp: Date.now(),
    });

    return uniquePairs.slice(0, limit);
  } catch (error) {
    console.error('[DexScreener] getTopPairsByChain error:', error.message);
    if (cached) return cached.data.slice(0, limit);
    return [];
  }
}

/**
 * Get multiple token prices at once
 * @param {Array<{address: string, chain: string}>} tokens - Array of token info
 * @returns {Promise<object>} Map of address -> price data
 */
async function getBatchTokenPrices(tokens) {
  const results = {};
  
  // Group by address to avoid duplicate calls
  const uniqueTokens = Array.from(
    new Map(tokens.map(t => [t.address.toLowerCase(), t])).values()
  );

  // Fetch in parallel (max 5 concurrent)
  const batchSize = 5;
  for (let i = 0; i < uniqueTokens.length; i += batchSize) {
    const batch = uniqueTokens.slice(i, i + batchSize);
    const promises = batch.map(async (token) => {
      try {
        const pairs = await getTokenPairs(token.address, token.chain);
        if (pairs.length > 0) {
          // Get the most liquid pair
          const bestPair = pairs.sort((a, b) => 
            (b.liquidityUsd || 0) - (a.liquidityUsd || 0)
          )[0];
          results[token.address.toLowerCase()] = {
            priceUsd: bestPair.priceUsd,
            priceChange24h: bestPair.priceChange24h,
            liquidityUsd: bestPair.liquidityUsd,
            volume24h: bestPair.volume24h,
            dexId: bestPair.dexId,
            pairAddress: bestPair.pairAddress,
            chainId: bestPair.chainId,
          };
        }
      } catch (error) {
        console.error(`[DexScreener] Failed to get price for ${token.address}:`, error.message);
      }
    });
    await Promise.all(promises);
  }

  return results;
}

/**
 * Transform raw pair data to normalized format
 * @param {object} pair - Raw pair data from DEX Screener
 * @returns {object} Normalized pair data
 */
function transformPairData(pair) {
  return {
    pairAddress: pair.pairAddress,
    chainId: pair.chainId,
    dexId: pair.dexId,
    url: pair.url,
    
    // Base token info
    baseToken: {
      address: pair.baseToken?.address,
      name: pair.baseToken?.name,
      symbol: pair.baseToken?.symbol,
    },
    
    // Quote token info
    quoteToken: {
      address: pair.quoteToken?.address,
      name: pair.quoteToken?.name,
      symbol: pair.quoteToken?.symbol,
    },
    
    // Price data
    priceNative: parseFloat(pair.priceNative || 0),
    priceUsd: parseFloat(pair.priceUsd || 0),
    
    // Price changes
    priceChange5m: parseFloat(pair.priceChange?.m5 || 0),
    priceChange1h: parseFloat(pair.priceChange?.h1 || 0),
    priceChange6h: parseFloat(pair.priceChange?.h6 || 0),
    priceChange24h: parseFloat(pair.priceChange?.h24 || 0),
    
    // Liquidity
    liquidityUsd: parseFloat(pair.liquidity?.usd || 0),
    liquidityBase: parseFloat(pair.liquidity?.base || 0),
    liquidityQuote: parseFloat(pair.liquidity?.quote || 0),
    
    // Volume
    volume5m: parseFloat(pair.volume?.m5 || 0),
    volume1h: parseFloat(pair.volume?.h1 || 0),
    volume6h: parseFloat(pair.volume?.h6 || 0),
    volume24h: parseFloat(pair.volume?.h24 || 0),
    
    // Transactions
    txns5m: {
      buys: pair.txns?.m5?.buys || 0,
      sells: pair.txns?.m5?.sells || 0,
    },
    txns24h: {
      buys: pair.txns?.h24?.buys || 0,
      sells: pair.txns?.h24?.sells || 0,
    },
    
    // Metadata
    fdv: parseFloat(pair.fdv || 0),
    pairCreatedAt: pair.pairCreatedAt,
  };
}

/**
 * Clear cache (for testing or manual refresh)
 */
function clearCache() {
  cache.pairs.clear();
  cache.tokens.clear();
  cache.search.clear();
}

/**
 * Get cache statistics
 */
function getCacheStats() {
  return {
    pairs: cache.pairs.size,
    tokens: cache.tokens.size,
    search: cache.search.size,
  };
}

module.exports = {
  getTokenPairs,
  getPairDetails,
  searchPairs,
  getTopPairsByChain,
  getBatchTokenPrices,
  normalizeChain,
  clearCache,
  getCacheStats,
  CHAIN_IDS,
};
