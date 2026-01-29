/**
 * CoinGecko Price Service
 * 
 * Fetches CEX price data and market information from CoinGecko API.
 * Handles coin ID mapping and caching for rate limit management.
 */

const axios = require('axios');
const { exchanges } = require('../config/exchanges');

// In-memory cache
const cache = {
  prices: new Map(),        // coinId -> { data, timestamp }
  coinList: null,           // Full coin list
  coinListTimestamp: 0,
  coinIdMap: new Map(),     // symbol -> coinId mapping
  addressMap: new Map(),    // address -> coinId mapping
};

const CACHE_TTL = {
  PRICES: 30000,            // 30 seconds
  COIN_LIST: 86400000,      // 24 hours
  MARKET_DATA: 60000,       // 1 minute
};

const BASE_URL = exchanges.coingecko.baseUrl;

// Popular coin ID mappings (pre-populated to reduce lookups)
const KNOWN_COINS = {
  // Major coins
  BTC: 'bitcoin',
  ETH: 'ethereum',
  USDT: 'tether',
  USDC: 'usd-coin',
  BNB: 'binancecoin',
  XRP: 'ripple',
  SOL: 'solana',
  ADA: 'cardano',
  DOGE: 'dogecoin',
  TRX: 'tron',
  DOT: 'polkadot',
  MATIC: 'matic-network',
  LTC: 'litecoin',
  LINK: 'chainlink',
  AVAX: 'avalanche-2',
  UNI: 'uniswap',
  ATOM: 'cosmos',
  XLM: 'stellar',
  ETC: 'ethereum-classic',
  FIL: 'filecoin',
  APT: 'aptos',
  ARB: 'arbitrum',
  OP: 'optimism',
  NEAR: 'near',
  INJ: 'injective-protocol',
  AAVE: 'aave',
  MKR: 'maker',
  CRV: 'curve-dao-token',
  SNX: 'synthetix-network-token',
  COMP: 'compound-governance-token',
  SUSHI: 'sushi',
  GMX: 'gmx',
  LDO: 'lido-dao',
  RPL: 'rocket-pool',
  
  // Stablecoins
  DAI: 'dai',
  BUSD: 'binance-usd',
  TUSD: 'true-usd',
  FRAX: 'frax',
  LUSD: 'liquity-usd',
  
  // Meme coins
  SHIB: 'shiba-inu',
  PEPE: 'pepe',
  FLOKI: 'floki',
  BONK: 'bonk',
  WIF: 'dogwifcoin',
};

// Initialize known coins
Object.entries(KNOWN_COINS).forEach(([symbol, id]) => {
  cache.coinIdMap.set(symbol.toUpperCase(), id);
});

/**
 * Get coin ID from symbol
 * @param {string} symbol - Token symbol (e.g., 'ETH', 'BTC')
 * @returns {Promise<string|null>} CoinGecko ID
 */
async function getCoinId(symbol) {
  const upperSymbol = symbol.toUpperCase();
  
  // Check cache first
  if (cache.coinIdMap.has(upperSymbol)) {
    return cache.coinIdMap.get(upperSymbol);
  }

  // Try to find in coin list
  await ensureCoinList();
  
  if (cache.coinList) {
    const coin = cache.coinList.find(c => 
      c.symbol.toUpperCase() === upperSymbol
    );
    if (coin) {
      cache.coinIdMap.set(upperSymbol, coin.id);
      return coin.id;
    }
  }

  return null;
}

/**
 * Get coin ID from contract address
 * @param {string} address - Contract address
 * @param {string} platform - Platform (ethereum, bsc, etc.)
 * @returns {Promise<string|null>} CoinGecko ID
 */
async function getCoinIdByAddress(address, platform = 'ethereum') {
  const key = `${platform}:${address.toLowerCase()}`;
  
  if (cache.addressMap.has(key)) {
    return cache.addressMap.get(key);
  }

  try {
    const response = await axios.get(`${BASE_URL}/coins/${platform}/contract/${address}`, {
      timeout: 10000,
    });
    
    if (response.data?.id) {
      cache.addressMap.set(key, response.data.id);
      return response.data.id;
    }
  } catch (error) {
    // Token not found on CoinGecko
    console.debug(`[CoinGecko] Token not found: ${address} on ${platform}`);
  }

  return null;
}

/**
 * Ensure coin list is loaded
 */
async function ensureCoinList() {
  if (cache.coinList && (Date.now() - cache.coinListTimestamp) < CACHE_TTL.COIN_LIST) {
    return;
  }

  try {
    const response = await axios.get(`${BASE_URL}/coins/list`, {
      timeout: 30000,
    });
    
    cache.coinList = response.data || [];
    cache.coinListTimestamp = Date.now();
    
    // Build symbol -> id map
    cache.coinList.forEach(coin => {
      const symbol = coin.symbol.toUpperCase();
      // Only set if not already set (prefer known coins)
      if (!cache.coinIdMap.has(symbol)) {
        cache.coinIdMap.set(symbol, coin.id);
      }
    });
    
    console.log(`[CoinGecko] Loaded ${cache.coinList.length} coins`);
  } catch (error) {
    console.error('[CoinGecko] Failed to load coin list:', error.message);
  }
}

/**
 * Get prices for multiple coins
 * @param {string[]} coinIds - Array of CoinGecko IDs
 * @param {string[]} currencies - Currencies to get prices in (default: ['usd'])
 * @returns {Promise<object>} Price data by coin ID
 */
async function getPrices(coinIds, currencies = ['usd']) {
  if (!coinIds || coinIds.length === 0) return {};

  // Check cache for recent prices
  const cachedResults = {};
  const uncachedIds = [];

  coinIds.forEach(id => {
    const cached = cache.prices.get(id);
    if (cached && (Date.now() - cached.timestamp) < CACHE_TTL.PRICES) {
      cachedResults[id] = cached.data;
    } else {
      uncachedIds.push(id);
    }
  });

  if (uncachedIds.length === 0) {
    return cachedResults;
  }

  try {
    const response = await axios.get(`${BASE_URL}/simple/price`, {
      params: {
        ids: uncachedIds.join(','),
        vs_currencies: currencies.join(','),
        include_24hr_change: true,
        include_24hr_vol: true,
        include_market_cap: true,
        include_last_updated_at: true,
      },
      timeout: 10000,
    });

    const results = { ...cachedResults };

    Object.entries(response.data).forEach(([id, data]) => {
      const priceData = {
        priceUsd: data.usd,
        change24h: data.usd_24h_change,
        volume24h: data.usd_24h_vol,
        marketCap: data.usd_market_cap,
        lastUpdated: data.last_updated_at ? new Date(data.last_updated_at * 1000).toISOString() : new Date().toISOString(),
      };

      cache.prices.set(id, {
        data: priceData,
        timestamp: Date.now(),
      });

      results[id] = priceData;
    });

    return results;
  } catch (error) {
    console.error('[CoinGecko] getPrices error:', error.message);
    return cachedResults; // Return whatever we have cached
  }
}

/**
 * Get prices by symbols
 * @param {string[]} symbols - Array of token symbols
 * @param {string[]} currencies - Currencies
 * @returns {Promise<object>} Price data by symbol
 */
async function getPricesBySymbol(symbols, currencies = ['usd']) {
  const coinIds = [];
  const symbolToId = {};

  for (const symbol of symbols) {
    const id = await getCoinId(symbol);
    if (id) {
      coinIds.push(id);
      symbolToId[symbol.toUpperCase()] = id;
    }
  }

  const prices = await getPrices(coinIds, currencies);
  
  const results = {};
  Object.entries(symbolToId).forEach(([symbol, id]) => {
    if (prices[id]) {
      results[symbol] = prices[id];
    }
  });

  return results;
}

/**
 * Get detailed coin information
 * @param {string} coinId - CoinGecko coin ID
 * @returns {Promise<object|null>} Detailed coin data
 */
async function getCoinDetails(coinId) {
  try {
    const response = await axios.get(`${BASE_URL}/coins/${coinId}`, {
      params: {
        localization: false,
        tickers: false,
        market_data: true,
        community_data: false,
        developer_data: false,
        sparkline: false,
      },
      timeout: 10000,
    });

    const data = response.data;
    
    return {
      id: data.id,
      symbol: data.symbol,
      name: data.name,
      image: data.image?.small,
      
      // Market data
      currentPrice: data.market_data?.current_price?.usd,
      marketCap: data.market_data?.market_cap?.usd,
      marketCapRank: data.market_cap_rank,
      totalVolume: data.market_data?.total_volume?.usd,
      high24h: data.market_data?.high_24h?.usd,
      low24h: data.market_data?.low_24h?.usd,
      priceChange24h: data.market_data?.price_change_24h,
      priceChangePercent24h: data.market_data?.price_change_percentage_24h,
      
      // Supply data
      circulatingSupply: data.market_data?.circulating_supply,
      totalSupply: data.market_data?.total_supply,
      maxSupply: data.market_data?.max_supply,
      
      // ATH/ATL
      ath: data.market_data?.ath?.usd,
      athDate: data.market_data?.ath_date?.usd,
      athChangePercent: data.market_data?.ath_change_percentage?.usd,
      atl: data.market_data?.atl?.usd,
      atlDate: data.market_data?.atl_date?.usd,
      atlChangePercent: data.market_data?.atl_change_percentage?.usd,
      
      // Contract addresses
      platforms: data.platforms,
      
      lastUpdated: data.last_updated,
    };
  } catch (error) {
    console.error('[CoinGecko] getCoinDetails error:', error.message);
    return null;
  }
}

/**
 * Get market data for multiple coins
 * @param {number} limit - Number of coins
 * @param {string} order - Sort order (market_cap_desc, volume_desc, etc.)
 * @returns {Promise<object[]>} Array of market data
 */
async function getMarketData(limit = 100, order = 'market_cap_desc') {
  try {
    const response = await axios.get(`${BASE_URL}/coins/markets`, {
      params: {
        vs_currency: 'usd',
        order,
        per_page: limit,
        page: 1,
        sparkline: false,
        price_change_percentage: '24h,7d',
      },
      timeout: 15000,
    });

    return response.data.map(coin => ({
      id: coin.id,
      symbol: coin.symbol.toUpperCase(),
      name: coin.name,
      image: coin.image,
      currentPrice: coin.current_price,
      marketCap: coin.market_cap,
      marketCapRank: coin.market_cap_rank,
      totalVolume: coin.total_volume,
      high24h: coin.high_24h,
      low24h: coin.low_24h,
      priceChange24h: coin.price_change_24h,
      priceChangePercent24h: coin.price_change_percentage_24h,
      priceChangePercent7d: coin.price_change_percentage_7d_in_currency,
      circulatingSupply: coin.circulating_supply,
      totalSupply: coin.total_supply,
      ath: coin.ath,
      athChangePercent: coin.ath_change_percentage,
      lastUpdated: coin.last_updated,
    }));
  } catch (error) {
    console.error('[CoinGecko] getMarketData error:', error.message);
    return [];
  }
}

/**
 * Get coin list (cached)
 * @returns {Promise<object[]>} Array of {id, symbol, name}
 */
async function getCoinList() {
  await ensureCoinList();
  return cache.coinList || [];
}

/**
 * Clear cache
 */
function clearCache() {
  cache.prices.clear();
  cache.coinList = null;
  cache.coinListTimestamp = 0;
}

/**
 * Get cache statistics
 */
function getCacheStats() {
  return {
    prices: cache.prices.size,
    coinIdMappings: cache.coinIdMap.size,
    addressMappings: cache.addressMap.size,
    coinListLoaded: cache.coinList !== null,
    coinListAge: cache.coinListTimestamp ? Date.now() - cache.coinListTimestamp : null,
  };
}

module.exports = {
  getCoinId,
  getCoinIdByAddress,
  getPrices,
  getPricesBySymbol,
  getCoinDetails,
  getMarketData,
  getCoinList,
  clearCache,
  getCacheStats,
  KNOWN_COINS,
};
