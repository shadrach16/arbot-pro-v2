/**
 * useFunding Hook
 * 
 * Hook for fetching and managing funding rate data.
 */

import useSWR from 'swr';
import { futuresApi } from '../services/api';

const fetcher = async () => {
  const response = await futuresApi.getFundingRates();
  return response.data.data;
};

export function useFunding(options = {}) {
  const { data, error, isLoading, mutate } = useSWR(
    'funding-rates',
    fetcher,
    {
      refreshInterval: options.refreshInterval || 60000, // 1 minute default
      revalidateOnFocus: false,
      dedupingInterval: 30000,
      ...options,
    }
  );

  return {
    data,
    opportunities: data?.opportunities || [],
    allRates: data?.allRates || [],
    isLoading,
    isError: !!error,
    error,
    refresh: mutate,
    lastUpdated: data?.lastUpdated,
    isLimited: data?.isLimited,
    limit: data?.limit,
  };
}

export function useFundingSymbol(symbol) {
  const { data, error, isLoading } = useSWR(
    symbol ? `funding-rate-${symbol}` : null,
    async () => {
      const response = await futuresApi.getSymbolRates(symbol);
      return response.data.data;
    },
    {
      refreshInterval: 60000,
      revalidateOnFocus: false,
    }
  );

  return {
    data,
    rates: data?.rates || [],
    opportunity: data?.opportunity,
    isLoading,
    isError: !!error,
    error,
  };
}

export default useFunding;
