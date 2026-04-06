/**
 * API Client
 * 
 * Centralized HTTP client for making authenticated requests to the backend.
 */

import axios from 'axios';
import { API_CONFIG } from '../config/config';

// Token storage (in-memory for security)
let accessToken = null;
let refreshToken = localStorage.getItem('refreshToken');

// Create axios instance
const api = axios.create({
  baseURL: API_CONFIG.backendUrl,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - attach auth token
api.interceptors.request.use(
  (config) => {
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors and token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If 401 and not already retrying
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      // Try to refresh token
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_CONFIG.backendUrl}/api/auth/refresh`, {
            refreshToken,
          });
          
          const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data.data;
          
          setTokens(newAccessToken, newRefreshToken);
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, clear tokens and redirect to login
          clearTokens();
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      } else {
        // No refresh token, redirect to login
        clearTokens();
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

/**
 * Set authentication tokens
 */
export function setTokens(access, refresh) {
  accessToken = access;
  refreshToken = refresh;
  if (refresh) {
    localStorage.setItem('refreshToken', refresh);
  }
}

/**
 * Clear authentication tokens
 */
export function clearTokens() {
  accessToken = null;
  refreshToken = null;
  localStorage.removeItem('refreshToken');
}

/**
 * Get current access token
 */
export function getAccessToken() {
  return accessToken;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated() {
  return !!accessToken || !!refreshToken;
}

// ===================
// Auth API
// ===================
export const authApi = {
  signup: (data) => api.post('/api/auth/signup', data),
  login: (data) => api.post('/api/auth/login', data),
  googleLogin: (idToken) => api.post('/api/auth/google', { idToken }),
  logout: () => api.post('/api/auth/logout'),
  refresh: (token) => api.post('/api/auth/refresh', { refreshToken: token }),
  me: () => api.get('/api/auth/me'),
  forgotPassword: (email) => api.post('/api/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/api/auth/reset-password', { token, password }),
  changePassword: (currentPassword, newPassword) => api.post('/api/auth/change-password', { currentPassword, newPassword }),
  getSession: () => api.get('/api/auth/session'),
  getSessions: () => api.get('/api/auth/sessions'),
  revokeSession: (sessionId) => api.delete(`/api/auth/sessions/${sessionId}`),
};

// ===================
// Wallet API
// ===================
export const walletApi = {
  list: () => api.get('/api/wallet/list'),
  getNonce: (address) => api.get(`/api/wallet/nonce?address=${address}`),
  getStatus: () => api.get('/api/wallet/status'),
  link: (data) => api.post('/api/wallet/link', data),
  unlink: (id) => api.delete(`/api/wallet/${id}`),
  setPrimary: (id) => api.put(`/api/wallet/${id}/primary`),
  verifySignature: (data) => api.post('/api/wallet/verify-signature', data),
  getSignatures: (feature) => api.get('/api/wallet/signatures', { params: { feature } }),
};

// ===================
// Futures API
// ===================
export const futuresApi = {
  // Funding rates
  getFundingRates: (params = {}) => api.get('/api/futures/funding-rates', { params }),
  getSymbolRates: (symbol) => api.get(`/api/futures/funding-rates/${symbol}`),
  
  // Spreads and opportunities
  getSpreads: (params = {}) => api.get('/api/futures/spreads', { params }),
  getTopOpportunities: (limit = 20) => api.get('/api/futures/top-opportunities', { params: { limit } }),
  
  // Historical data
  getHistory: (symbol, params = {}) => api.get(`/api/futures/history/${symbol}`, { params }),
  
  // Exchange info
  getExchanges: () => api.get('/api/futures/exchanges'),
  
  // Summary stats
  getSummary: () => api.get('/api/futures/summary'),
  
  // Cache status
  getCacheStatus: () => api.get('/api/futures/cache-status'),
  
  // Manual refresh (admin)
  refresh: () => api.post('/api/futures/refresh'),
};

// ===================
// Arbitrage API
// ===================
export const arbitrageApi = {
  getSignals: (params) => api.get('/api/arbitrage/signals', { params }),
  getTop: () => api.get('/api/arbitrage/top'),
  checkSecurity: (chain, address) => api.get(`/api/arbitrage/security/${chain}/${address}`),
};

// ===================
// Calculator API
// ===================
export const calculatorApi = {
  runBacktest: (data) => api.post('/api/calculator/backtest', data),
  getAssets: () => api.get('/api/calculator/assets'),
  getExchanges: () => api.get('/api/calculator/exchanges'),
  getBacktest: (id) => api.get(`/api/calculator/history/${id}`),
  getSpreads: (params) => api.get('/api/calculator/spreads', { params }),
  getSpreadHistory: (params) => api.get('/api/calculator/spreads/history', { params }),
};

// ===================
// Alerts & Notifications API
// ===================
export const alertsApi = {
  getSettings: () => api.get('/api/alerts/settings'),
  updateSettings: (data) => api.put('/api/alerts/settings', data),
  sendTest: () => api.post('/api/alerts/test'),
};

export const telegramApi = {
  getStatus: () => api.get('/api/telegram/status'),
  verifyCode: (code) => api.post('/api/telegram/connect/verify', { code }),
  disconnect: () => api.post('/api/telegram/disconnect'),
  sendTest: () => api.post('/api/telegram/test'),
};

export const escrowApi = {
  list: () => api.get('/api/escrow'),
  get: (id) => api.get(`/api/escrow/${id}`),
  create: (data) => api.post('/api/escrow', data),
  fund: (id) => api.post(`/api/escrow/${id}/fund`),
  approve: (id) => api.post(`/api/escrow/${id}/approve`),
  dispute: (id) => api.post(`/api/escrow/${id}/dispute`),
  cancel: (id) => api.post(`/api/escrow/${id}/cancel`),
};

export const twofaApi = {
  list: () => api.get('/api/2fa'),
  add: (data) => api.post('/api/2fa', data),
  getCurrent: (id) => api.get(`/api/2fa/${id}/current`),
  remove: (id) => api.delete(`/api/2fa/${id}`),
};

// ===================
// Payments API (Legacy)
// ===================
export const paymentsApi = {
  getPlans: () => api.get('/api/payments/plans'),
  getSupportedTokens: () => api.get('/api/payments/supported-tokens'),
  createPayment: (data) => api.post('/api/payments/create-payment', data),
  verifyPayment: (data) => api.post('/api/payments/verify', data),
  getHistory: () => api.get('/api/payments/history'),
  getStatus: (id) => api.get(`/api/payments/status/${id}`),
};

// ===================
// Subscriptions API
// ===================
export const subscriptionsApi = {
  // Plans & Pricing
  getPlans: () => api.get('/api/subscriptions/plans'),
  getTokens: () => api.get('/api/subscriptions/tokens'),
  getPrice: (plan, token, period = 'monthly') => 
    api.get('/api/subscriptions/price', { params: { plan, token, period } }),
  
  // Current Subscription
  getCurrent: () => api.get('/api/subscriptions/current'),
  getHistory: () => api.get('/api/subscriptions/history'),
  
  // Checkout
  createCheckout: (data) => api.post('/api/subscriptions/checkout', data),
  getCheckout: (checkoutId) => api.get(`/api/subscriptions/checkout/${checkoutId}`),
  verifyPayment: (checkoutId, txHash) => 
    api.post('/api/subscriptions/verify', { checkoutId, txHash }),
  
  // Renewal
  renew: (data) => api.post('/api/subscriptions/renew', data),
  
  // Pending
  getPendingCheckouts: () => api.get('/api/subscriptions/pending-checkouts'),
};

// ===================
// Settings API
// ===================
export const settingsApi = {
  get: () => api.get('/api/settings/settings'),
  update: (data) => api.put('/api/settings/settings', data),
  updateProfile: (data) => api.put('/api/settings/profile', data),
  getSubscription: () => api.get('/api/subscriptions/current'), // Updated to use subscriptions API
};

export default api;
