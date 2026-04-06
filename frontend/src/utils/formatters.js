/**
 * Formatters Utility
 * 
 * Common formatting functions for the application.
 */

/**
 * Format currency with symbol
 */
export function formatCurrency(value, currency = 'USD', options = {}) {
  const { minimumFractionDigits = 2, maximumFractionDigits = 2 } = options;
  
  if (value === null || value === undefined) return '-';
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(value);
}

/**
 * Format percentage
 */
export function formatPercentage(value, options = {}) {
  const { decimals = 2, showSign = true } = options;
  
  if (value === null || value === undefined) return '-';
  
  const num = Number(value);
  const sign = showSign && num > 0 ? '+' : '';
  return `${sign}${num.toFixed(decimals)}%`;
}

/**
 * Format number with commas
 */
export function formatNumber(value, options = {}) {
  const { decimals = 2 } = options;
  
  if (value === null || value === undefined) return '-';
  
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(value);
}

/**
 * Format large numbers with abbreviations (K, M, B)
 */
export function formatCompact(value) {
  if (value === null || value === undefined) return '-';
  
  const num = Number(value);
  
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
  
  return num.toFixed(2);
}

/**
 * Format cryptocurrency amount
 */
export function formatCrypto(value, symbol = '', options = {}) {
  const { decimals = 6 } = options;
  
  if (value === null || value === undefined) return '-';
  
  const num = Number(value);
  const formatted = num < 0.000001 
    ? num.toExponential(2)
    : num.toFixed(decimals).replace(/\.?0+$/, '');
  
  return symbol ? `${formatted} ${symbol}` : formatted;
}

/**
 * Format wallet address (truncate middle)
 */
export function formatAddress(address, options = {}) {
  const { prefixLength = 6, suffixLength = 4 } = options;
  
  if (!address) return '-';
  if (address.length <= prefixLength + suffixLength + 3) return address;
  
  return `${address.slice(0, prefixLength)}...${address.slice(-suffixLength)}`;
}

/**
 * Format timestamp to relative time
 */
export function formatTimeAgo(timestamp) {
  if (!timestamp) return '-';
  
  const now = Date.now();
  const time = typeof timestamp === 'string' ? new Date(timestamp).getTime() : timestamp;
  const diff = now - time;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
}

/**
 * Format date to readable string
 */
export function formatDate(date, options = {}) {
  if (!date) return '-';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options,
  }).format(d);
}

/**
 * Format countdown timer
 */
export function formatCountdown(seconds) {
  if (!seconds || seconds <= 0) return '00:00:00';
  
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}

/**
 * Format funding rate to display format
 */
export function formatFundingRate(rate, annualized = false) {
  if (rate === null || rate === undefined) return '-';
  
  const num = Number(rate);
  const displayRate = annualized ? num * 3 * 365 : num;
  
  return formatPercentage(displayRate * 100, { decimals: 4 });
}
