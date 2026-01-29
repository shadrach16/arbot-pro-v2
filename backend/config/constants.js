/**
 * Application Constants
 * 
 * Centralized constants for the Arbot Pro application.
 */

// ===================
// Subscription Plans
// ===================
const SUBSCRIPTION_PLANS = {
  FREE: {
    id: 'free',
    name: 'Free',
    priceMonthly: 0,
    priceYearly: 0,
    features: {
      fundingRates: true,
      fundingRatesLimit: 10,
      arbitrageSignals: false,
      backtesting: true,
      alerts: false,
      escrow: false,
      twoFactor: false,
      apiAccess: false,
      supportLevel: 'community',
    },
  },
  PRO: {
    id: 'pro',
    name: 'Pro',
    priceMonthly: 29,
    priceYearly: 290,
    features: {
      fundingRates: true,
      fundingRatesLimit: 100,
      arbitrageSignals: true,
      backtesting: true,
      alerts: true,
      escrow: false,
      twoFactor: true,
      apiAccess: false,
      supportLevel: 'email',
    },
  },
  PREMIUM: {
    id: 'premium',
    name: 'Premium',
    priceMonthly: 99,
    priceYearly: 990,
    features: {
      fundingRates: true,
      fundingRatesLimit: -1, // Unlimited
      arbitrageSignals: true,
      backtesting: true,
      alerts: true,
      escrow: true,
      twoFactor: true,
      apiAccess: true,
      supportLevel: 'priority',
    },
  },
};

// ===================
// Subscription Statuses
// ===================
const SUBSCRIPTION_STATUS = {
  ACTIVE: 'active',
  PENDING: 'pending',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
  PAST_DUE: 'past_due',
};

// ===================
// Payment Statuses
// ===================
const PAYMENT_STATUS = {
  PENDING: 'pending',
  CONFIRMING: 'confirming',
  CONFIRMED: 'confirmed',
  FAILED: 'failed',
  EXPIRED: 'expired',
  REFUNDED: 'refunded',
};

// ===================
// Supported Chains
// ===================
const SUPPORTED_CHAINS = {
  ETHEREUM: {
    id: 1,
    name: 'Ethereum',
    symbol: 'ETH',
    explorer: 'https://etherscan.io',
    rpc: 'https://eth.llamarpc.com',
  },
  BSC: {
    id: 56,
    name: 'BNB Smart Chain',
    symbol: 'BNB',
    explorer: 'https://bscscan.com',
    rpc: 'https://bsc-dataseed.binance.org',
  },
  POLYGON: {
    id: 137,
    name: 'Polygon',
    symbol: 'MATIC',
    explorer: 'https://polygonscan.com',
    rpc: 'https://polygon-rpc.com',
  },
  ARBITRUM: {
    id: 42161,
    name: 'Arbitrum',
    symbol: 'ETH',
    explorer: 'https://arbiscan.io',
    rpc: 'https://arb1.arbitrum.io/rpc',
  },
  BASE: {
    id: 8453,
    name: 'Base',
    symbol: 'ETH',
    explorer: 'https://basescan.org',
    rpc: 'https://mainnet.base.org',
  },
};

// ===================
// Payment Tokens
// ===================
const PAYMENT_TOKENS = {
  USDC: {
    symbol: 'USDC',
    decimals: 6,
    addresses: {
      1: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      56: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
      137: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
      42161: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
      8453: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    },
  },
  USDT: {
    symbol: 'USDT',
    decimals: 6,
    addresses: {
      1: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      56: '0x55d398326f99059fF775485246999027B3197955',
      137: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
      42161: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
    },
  },
  ETH: {
    symbol: 'ETH',
    decimals: 18,
    addresses: {
      1: null, // Native
      42161: null,
      8453: null,
    },
  },
};

// ===================
// Alert Types
// ===================
const ALERT_TYPES = {
  FUNDING_RATE: 'funding_rate',
  SPREAD_THRESHOLD: 'spread_threshold',
  PRICE_ALERT: 'price_alert',
  SECURITY_WARNING: 'security_warning',
  SUBSCRIPTION_EXPIRY: 'subscription_expiry',
};

// ===================
// Error Codes
// ===================
const ERROR_CODES = {
  // Auth errors (1xxx)
  AUTH_INVALID_CREDENTIALS: 'E1001',
  AUTH_TOKEN_EXPIRED: 'E1002',
  AUTH_TOKEN_INVALID: 'E1003',
  AUTH_EMAIL_EXISTS: 'E1004',
  AUTH_EMAIL_NOT_VERIFIED: 'E1005',
  AUTH_WALLET_NOT_LINKED: 'E1006',
  AUTH_2FA_REQUIRED: 'E1007',
  AUTH_2FA_INVALID: 'E1008',
  
  // Subscription errors (2xxx)
  SUB_PLAN_REQUIRED: 'E2001',
  SUB_FEATURE_LOCKED: 'E2002',
  SUB_EXPIRED: 'E2003',
  SUB_LIMIT_REACHED: 'E2004',
  
  // Payment errors (3xxx)
  PAY_INVALID_AMOUNT: 'E3001',
  PAY_UNSUPPORTED_TOKEN: 'E3002',
  PAY_TX_NOT_FOUND: 'E3003',
  PAY_INSUFFICIENT_CONFIRMATIONS: 'E3004',
  
  // Validation errors (4xxx)
  VAL_INVALID_INPUT: 'E4001',
  VAL_MISSING_FIELD: 'E4002',
  VAL_INVALID_FORMAT: 'E4003',
  
  // Server errors (5xxx)
  SRV_INTERNAL_ERROR: 'E5001',
  SRV_DATABASE_ERROR: 'E5002',
  SRV_EXTERNAL_API_ERROR: 'E5003',
  SRV_RATE_LIMITED: 'E5004',
  SRV_NOT_FOUND: 'E5005',
};

// ===================
// Cache TTL (in seconds)
// ===================
const CACHE_TTL = {
  FUNDING_RATES: 60, // 1 minute
  ARBITRAGE_SIGNALS: 30, // 30 seconds
  PRICES: 10, // 10 seconds
  TOKEN_SECURITY: 3600, // 1 hour
  USER_SETTINGS: 300, // 5 minutes
};

// ===================
// Pagination Defaults
// ===================
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

module.exports = {
  SUBSCRIPTION_PLANS,
  SUBSCRIPTION_STATUS,
  PAYMENT_STATUS,
  SUPPORTED_CHAINS,
  PAYMENT_TOKENS,
  ALERT_TYPES,
  ERROR_CODES,
  CACHE_TTL,
  PAGINATION,
};
