/**
 * Frontend Constants
 * 
 * Shared constants for the frontend application.
 */

// Subscription Plans
export const PLANS = {
  FREE: 'free',
  PRO: 'pro',
  PREMIUM: 'premium',
};

export const PLAN_FEATURES = {
  free: {
    name: 'Free',
    price: 0,
    fundingRatesLimit: 10,
    arbitrageSignals: false,
    backtesting: true,
    alerts: false,
    escrow: false,
    twoFactor: false,
    apiAccess: false,
  },
  pro: {
    name: 'Pro',
    price: 19,
    fundingRatesLimit: 50,
    arbitrageSignals: true,
    backtesting: true,
    alerts: true,
    escrow: false,
    twoFactor: true,
    apiAccess: false,
  },
  premium: {
    name: 'Premium',
    price: 49,
    fundingRatesLimit: Infinity,
    arbitrageSignals: true,
    backtesting: true,
    alerts: true,
    escrow: true,
    twoFactor: true,
    apiAccess: true,
  },
};

// Supported Chains
export const CHAINS = {
  ETHEREUM: 1,
  BSC: 56,
  POLYGON: 137,
  ARBITRUM: 42161,
  BASE: 8453,
};

export const CHAIN_NAMES = {
  1: 'Ethereum',
  56: 'BSC',
  137: 'Polygon',
  42161: 'Arbitrum',
  8453: 'Base',
};

// Payment Tokens
export const PAYMENT_TOKENS = {
  USDC: 'USDC',
  USDT: 'USDT',
  ETH: 'ETH',
};

// Exchanges
export const EXCHANGES = {
  BINANCE: 'binance',
  BYBIT: 'bybit',
  OKX: 'okx',
};

export const EXCHANGE_NAMES = {
  binance: 'Binance',
  bybit: 'Bybit',
  okx: 'OKX',
};

// DEX Platforms
export const DEX_PLATFORMS = {
  UNISWAP: 'uniswap',
  PANCAKESWAP: 'pancakeswap',
  SUSHISWAP: 'sushiswap',
  RAYDIUM: 'raydium',
};

// Funding Rate Settings
export const FUNDING_RATE_INTERVALS = [
  { label: '8h', value: 8 },
  { label: '4h', value: 4 },
  { label: '1h', value: 1 },
];

// Time Filters
export const TIME_FILTERS = [
  { label: '1H', value: '1h' },
  { label: '4H', value: '4h' },
  { label: '24H', value: '24h' },
  { label: '7D', value: '7d' },
  { label: '30D', value: '30d' },
];

// Alert Types
export const ALERT_TYPES = {
  FUNDING_RATE: 'funding_rate',
  ARBITRAGE: 'arbitrage',
  PRICE_CHANGE: 'price_change',
  SECURITY: 'security',
};

// Security Risk Levels
export const RISK_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

export const RISK_COLORS = {
  low: 'text-green-500',
  medium: 'text-yellow-500',
  high: 'text-red-500',
};

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  FUTURES: '/futures',
  ARBITRAGE: '/arbitrage',
  CALCULATOR: '/calculator',
  SERVICES: '/services',
  SETTINGS: '/settings',
  PRICING: '/pricing',
  PORTFOLIO: '/portfolio',
  SWAP: '/swap',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  REFRESH_TOKEN: 'refreshToken',
  THEME: 'theme',
  FAVORITES: 'favorites',
  SETTINGS: 'user_settings',
};

// WebSocket Events
export const WS_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  FUNDING_UPDATE: 'funding_update',
  ARBITRAGE_UPDATE: 'arbitrage_update',
  ALERT: 'alert',
  PAYMENT_STATUS: 'payment_status',
};
