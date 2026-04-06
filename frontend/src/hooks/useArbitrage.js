/**
 * useArbitrage Hook
 * 
 * Hook for fetching and managing arbitrage signal data.
 */

import useSWR from 'swr';
import { arbitrageApi } from '../services/api';

export function useArbitrage(params = {}) {
  const queryKey = `arbitrage-signals-${JSON.stringify(params)}`;
  
  const { data, error, isLoading, mutate } = useSWR(
    queryKey,
    async () => {
      const response = await arbitrageApi.getSignals(params);
      return response.data.data;
    },
    {
      refreshInterval: 30000, // 30 seconds
      revalidateOnFocus: false,
      dedupingInterval: 15000,
    }
  );

  return {
    data,
    opportunities: data?.opportunities || [],
    isLoading,
    isError: !!error,
    error,
    refresh: mutate,
    lastUpdated: data?.lastUpdated,
    totalOpportunities: data?.totalOpportunities || 0,
  };
}

export function useTopArbitrage() {
  const { data, error, isLoading, mutate } = useSWR(
    'arbitrage-top',
    async () => {
      try {
        const response = await arbitrageApi.getTop();
        return response.data.data;
      } catch (err) {
        // Handle 401/403 gracefully - user not authenticated or no subscription
        if (err.response?.status === 401 || err.response?.status === 403) {
          console.log('Arbitrage API requires authentication or subscription');
          return { opportunities: [], requiresAuth: true };
        }
        throw err;
      }
    },
    {
      refreshInterval: 60000, // 60 seconds - reduced frequency
      revalidateOnFocus: false,
      shouldRetryOnError: false, // Don't retry on auth errors
      onErrorRetry: (error, key, config, revalidate, { retryCount }) => {
        // Don't retry for auth errors
        if (error.response?.status === 401 || error.response?.status === 403) return;
        // Only retry 2 times for other errors
        if (retryCount >= 2) return;
        setTimeout(() => revalidate({ retryCount }), 5000);
      },
    }
  );

  return {
    opportunities: data?.opportunities || [],
    isLoading,
    isError: !!error && error.response?.status !== 401 && error.response?.status !== 403,
    error,
    requiresAuth: data?.requiresAuth || error?.response?.status === 401 || error?.response?.status === 403,
    refresh: mutate,
    lastUpdated: data?.lastUpdated,
  };
}

export function useTokenSecurity(chain, address) {
  const { data, error, isLoading } = useSWR(
    chain && address ? `security-${chain}-${address}` : null,
    async () => {
      const response = await arbitrageApi.checkSecurity(chain, address);
      return response.data.data.security;
    },
    {
      revalidateOnFocus: false,
      dedupingInterval: 300000, // Cache for 5 minutes
    }
  );

  return {
    security: data,
    isLoading,
    isError: !!error,
    error,
    isSafe: data?.isSafe ?? null,
    score: data?.score ?? null,
  };
}

export default useArbitrage;
