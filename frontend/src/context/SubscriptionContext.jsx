/**
 * Subscription Context
 * 
 * Provides subscription state, feature gating, and crypto payment flows
 * throughout the app.
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { subscriptionsApi } from '../services/api';
import { useAuth } from './AuthContext';

const SubscriptionContext = createContext(null);

// Default free plan features
const FREE_FEATURES = {
  fundingRates: true,
  fundingRatesLimit: 10,
  arbitrageSignals: false,
  backtesting: true,
  alerts: false,
  escrow: false,
  twoFactor: false,
  apiAccess: false,
};

// Checkout states
const CHECKOUT_STATUS = {
  IDLE: 'idle',
  CREATING: 'creating',
  AWAITING_PAYMENT: 'awaiting_payment',
  VERIFYING: 'verifying',
  SUCCESS: 'success',
  FAILED: 'failed',
  EXPIRED: 'expired',
};

export function SubscriptionProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [subscription, setSubscription] = useState({
    plan: 'free',
    status: 'active',
    features: FREE_FEATURES,
    expiresAt: null,
  });
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState([]);
  const [tokens, setTokens] = useState({});
  
  // Checkout state
  const [checkoutStatus, setCheckoutStatus] = useState(CHECKOUT_STATUS.IDLE);
  const [activeCheckout, setActiveCheckout] = useState(null);
  const [checkoutError, setCheckoutError] = useState(null);

  // Load subscription when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadSubscription();
      loadPlans();
      loadTokens();
    } else {
      setSubscription({
        plan: 'free',
        status: 'active',
        features: FREE_FEATURES,
        expiresAt: null,
      });
      setPlans([]);
      setTokens({});
    }
  }, [isAuthenticated]);

  // Load current subscription
  const loadSubscription = useCallback(async () => {
    setLoading(true);
    try {
      const response = await subscriptionsApi.getCurrent();
      const data = response.data.data;
      setSubscription({
        plan: data.plan,
        status: data.status,
        features: data.features,
        expiresAt: data.expiresAt,
        autoRenew: data.autoRenew,
        daysRemaining: data.daysRemaining,
        paymentToken: data.paymentToken,
        paymentChain: data.paymentChain,
      });
    } catch (error) {
      console.error('Load subscription error:', error);
      // Keep free plan on error
    }
    setLoading(false);
  }, []);

  // Load available plans
  const loadPlans = useCallback(async () => {
    try {
      const response = await subscriptionsApi.getPlans();
      // Backend returns { data: { plans: [...] } }
      setPlans(response.data.data?.plans || response.data.plans || []);
    } catch (error) {
      console.error('Load plans error:', error);
    }
  }, []);

  // Load supported payment tokens
  const loadTokens = useCallback(async () => {
    try {
      const response = await subscriptionsApi.getTokens();
      // Backend returns { data: { tokens: [...], chains: [...] } }
      setTokens(response.data.data || response.data || {});
    } catch (error) {
      console.error('Load tokens error:', error);
    }
  }, []);

  // Get price for a plan in a specific token
  const getPrice = useCallback(async (planId, token, period = 'monthly') => {
    try {
      const response = await subscriptionsApi.getPrice(planId, token, period);
      return response.data.data;
    } catch (error) {
      console.error('Get price error:', error);
      throw error;
    }
  }, []);

  // Initiate checkout
  const initiateCheckout = useCallback(async (planId, token, chain, period = 'monthly') => {
    setCheckoutStatus(CHECKOUT_STATUS.CREATING);
    setCheckoutError(null);
    
    try {
      const response = await subscriptionsApi.createCheckout({
        plan: planId,
        token,
        chain,
        period,
      });
      
      const checkoutData = response.data.data;
      setActiveCheckout(checkoutData);
      setCheckoutStatus(CHECKOUT_STATUS.AWAITING_PAYMENT);
      
      return checkoutData;
    } catch (error) {
      console.error('Checkout error:', error);
      setCheckoutError(error.response?.data?.message || 'Failed to create checkout');
      setCheckoutStatus(CHECKOUT_STATUS.FAILED);
      throw error;
    }
  }, []);

  // Verify payment
  const verifyPayment = useCallback(async (checkoutId, txHash) => {
    setCheckoutStatus(CHECKOUT_STATUS.VERIFYING);
    setCheckoutError(null);
    
    try {
      const response = await subscriptionsApi.verifyPayment(checkoutId, txHash);
      
      if (response.data.success) {
        setCheckoutStatus(CHECKOUT_STATUS.SUCCESS);
        // Reload subscription to get updated plan
        await loadSubscription();
        setActiveCheckout(null);
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Verification failed');
      }
    } catch (error) {
      console.error('Verify payment error:', error);
      setCheckoutError(error.response?.data?.message || error.message || 'Payment verification failed');
      setCheckoutStatus(CHECKOUT_STATUS.FAILED);
      throw error;
    }
  }, [loadSubscription]);

  // Cancel checkout
  const cancelCheckout = useCallback(() => {
    setActiveCheckout(null);
    setCheckoutStatus(CHECKOUT_STATUS.IDLE);
    setCheckoutError(null);
  }, []);

  // Check if checkout is expired
  const isCheckoutExpired = useCallback(() => {
    if (!activeCheckout?.expiresAt) return false;
    return new Date(activeCheckout.expiresAt) < new Date();
  }, [activeCheckout]);

  // Initiate renewal
  const initiateRenewal = useCallback(async (token, chain) => {
    setCheckoutStatus(CHECKOUT_STATUS.CREATING);
    setCheckoutError(null);
    
    try {
      const response = await subscriptionsApi.renew({ token, chain });
      const checkoutData = response.data.data;
      setActiveCheckout(checkoutData);
      setCheckoutStatus(CHECKOUT_STATUS.AWAITING_PAYMENT);
      return checkoutData;
    } catch (error) {
      console.error('Renewal error:', error);
      setCheckoutError(error.response?.data?.message || 'Failed to initiate renewal');
      setCheckoutStatus(CHECKOUT_STATUS.FAILED);
      throw error;
    }
  }, []);

  // Check if feature is available
  const hasFeature = useCallback((feature) => {
    return subscription.features?.[feature] || false;
  }, [subscription]);

  // Get feature limit (e.g., fundingRatesLimit)
  const getFeatureLimit = useCallback((feature) => {
    return subscription.features?.[`${feature}Limit`] || null;
  }, [subscription]);

  // Check if subscription needs renewal
  const needsRenewal = useMemo(() => {
    if (subscription.plan === 'free') return false;
    if (!subscription.expiresAt) return false;
    const daysRemaining = subscription.daysRemaining || 0;
    return daysRemaining <= 7;
  }, [subscription]);

  // Check if subscription is expired
  const isExpired = useMemo(() => {
    if (subscription.plan === 'free') return false;
    if (!subscription.expiresAt) return false;
    return new Date(subscription.expiresAt) < new Date();
  }, [subscription]);

  // Plan helpers
  const isPro = subscription.plan === 'pro' || subscription.plan === 'premium';
  const isPremium = subscription.plan === 'premium';

  // Required plan check
  const requiresPlan = useCallback((requiredPlan) => {
    const planHierarchy = { free: 0, pro: 1, premium: 2 };
    return planHierarchy[subscription.plan] >= planHierarchy[requiredPlan];
  }, [subscription.plan]);

  const value = {
    // Subscription state
    subscription,
    loading,
    isPro,
    isPremium,
    isExpired,
    needsRenewal,
    
    // Features
    hasFeature,
    getFeatureLimit,
    requiresPlan,
    
    // Plans & tokens
    plans,
    tokens,
    getPrice,
    
    // Checkout
    checkoutStatus,
    activeCheckout,
    checkoutError,
    initiateCheckout,
    verifyPayment,
    cancelCheckout,
    isCheckoutExpired,
    initiateRenewal,
    CHECKOUT_STATUS,
    
    // Actions
    refreshSubscription: loadSubscription,
    refreshPlans: loadPlans,
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}

export default SubscriptionContext;
