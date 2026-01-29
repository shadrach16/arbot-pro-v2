/**
 * Exchange API Configuration
 * 
 * Centralized configuration for all supported exchanges.
 * Contains endpoints, rate limits, and supported features.
 */

const exchanges = {
  // ===================
  // Binance Futures
  // ===================
  binance: {
    name: 'Binance',
    type: 'cex',
    futures: {
      baseUrl: 'https://fapi.binance.com',
      endpoints: {
        fundingRate: '/fapi/v1/fundingRate',
        premiumIndex: '/fapi/v1/premiumIndex',
        ticker24h: '/fapi/v1/ticker/24hr',
        openInterest: '/fapi/v1/openInterest',
        klines: '/fapi/v1/klines',
      },
      rateLimit: {
        requests: 1200,
        window: 60000, // 1 minute
      },
    },
    spot: {
      baseUrl: 'https://api.binance.com',
      endpoints: {
        ticker: '/api/v3/ticker/price',
        ticker24h: '/api/v3/ticker/24hr',
        exchangeInfo: '/api/v3/exchangeInfo',
      },
    },
    features: ['futures', 'spot', 'fundingRates', 'openInterest'],
  },

  // ===================
  // Bybit
  // ===================
  bybit: {
    name: 'Bybit',
    type: 'cex',
    baseUrl: 'https://api.bybit.com',
    endpoints: {
      tickers: '/v5/market/tickers',
      fundingRate: '/v5/market/funding/history',
      openInterest: '/v5/market/open-interest',
      klines: '/v5/market/kline',
    },
    rateLimit: {
      requests: 600,
      window: 60000,
    },
    features: ['futures', 'spot', 'fundingRates', 'openInterest'],
    categories: {
      linear: 'linear',
      inverse: 'inverse',
      spot: 'spot',
    },
  },

  // ===================
  // OKX
  // ===================
  okx: {
    name: 'OKX',
    type: 'cex',
    baseUrl: 'https://www.okx.com',
    endpoints: {
      ticker: '/api/v5/market/ticker',
      fundingRate: '/api/v5/public/funding-rate',
      openInterest: '/api/v5/public/open-interest',
    },
    rateLimit: {
      requests: 300,
      window: 60000,
    },
    features: ['futures', 'spot', 'fundingRates', 'openInterest'],
  },

  // ===================
  // DEX Screener (Aggregator)
  // ===================
  dexscreener: {
    name: 'DEX Screener',
    type: 'aggregator',
    baseUrl: 'https://api.dexscreener.com/latest',
    endpoints: {
      pairs: '/dex/pairs',
      tokens: '/dex/tokens',
      search: '/dex/search',
    },
    rateLimit: {
      requests: 300,
      window: 60000,
    },
    supportedChains: [
      'ethereum',
      'bsc',
      'polygon',
      'arbitrum',
      'optimism',
      'avalanche',
      'base',
      'solana',
    ],
    features: ['prices', 'liquidity', 'volume'],
  },

  // ===================
  // CoinGecko
  // ===================
  coingecko: {
    name: 'CoinGecko',
    type: 'aggregator',
    baseUrl: 'https://api.coingecko.com/api/v3',
    endpoints: {
      price: '/simple/price',
      tokenPrice: '/simple/token_price',
      coins: '/coins/markets',
      coinData: '/coins',
    },
    rateLimit: {
      requests: 10, // Free tier
      window: 60000,
    },
    features: ['prices', 'marketCap', 'volume', 'history'],
  },

  // ===================
  // GoPlus Security
  // ===================
  goplus: {
    name: 'GoPlus',
    type: 'security',
    baseUrl: 'https://api.gopluslabs.io/api/v1',
    endpoints: {
      tokenSecurity: '/token_security',
      addressSecurity: '/address_security',
      approval: '/approval_security',
      nftSecurity: '/nft_security',
    },
    rateLimit: {
      requests: 100,
      window: 60000,
    },
    chainIds: {
      ethereum: '1',
      bsc: '56',
      polygon: '137',
      arbitrum: '42161',
      optimism: '10',
      avalanche: '43114',
      base: '8453',
    },
    features: ['tokenSecurity', 'contractAudit', 'honeypotDetection'],
  },
};

/**
 * Get exchange by name
 * @param {string} name - Exchange name (lowercase)
 * @returns {object|null}
 */
function getExchange(name) {
  return exchanges[name.toLowerCase()] || null;
}

/**
 * Get all CEX exchanges
 * @returns {object[]}
 */
function getCexExchanges() {
  return Object.entries(exchanges)
    .filter(([_, ex]) => ex.type === 'cex')
    .map(([key, ex]) => ({ id: key, ...ex }));
}

/**
 * Get all exchanges supporting a feature
 * @param {string} feature - Feature name
 * @returns {object[]}
 */
function getExchangesWithFeature(feature) {
  return Object.entries(exchanges)
    .filter(([_, ex]) => ex.features?.includes(feature))
    .map(([key, ex]) => ({ id: key, ...ex }));
}

module.exports = {
  exchanges,
  getExchange,
  getCexExchanges,
  getExchangesWithFeature,
};
