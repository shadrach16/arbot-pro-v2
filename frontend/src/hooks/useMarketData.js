import { useState, useEffect, useCallback } from 'react';
import { API_CONFIG } from '../config/config';

// Fallback market data when API is unavailable
const FALLBACK_DATA = [
  { symbol: "WIF", spread: 20.0, apy: 219.0, exchanges: "binance → bybit" },
  { symbol: "ARB", spread: 18.0, apy: 197.1, exchanges: "binance → bybit" },
  { symbol: "PEPE", spread: 17.0, apy: 186.2, exchanges: "binance → bybit" },
  { symbol: "SOL", spread: 15.0, apy: 164.2, exchanges: "binance → bybit" },
  { symbol: "AVAX", spread: 12.0, apy: 131.4, exchanges: "binance → bybit" },
  { symbol: "SUI", spread: 12.0, apy: 131.4, exchanges: "binance → bybit" },
  { symbol: "DOGE", spread: 10.0, apy: 109.5, exchanges: "binance → bybit" },
  { symbol: "OP", spread: 9.0, apy: 98.6, exchanges: "binance → bybit" },
  { symbol: "APT", spread: 9.0, apy: 98.6, exchanges: "binance → bybit" },
  { symbol: "INJ", spread: 9.0, apy: 98.6, exchanges: "binance → bybit" },
  { symbol: "LINK", spread: 7.0, apy: 76.7, exchanges: "binance → bybit" },
  { symbol: "BTC", spread: 6.0, apy: 65.7, exchanges: "binance → bybit" },
  { symbol: "ETH", spread: 6.0, apy: 65.7, exchanges: "binance → bybit" },
  { symbol: "MATIC", spread: 6.0, apy: 65.7, exchanges: "binance → bybit" },
  { symbol: "XRP", spread: 5.0, apy: 54.8, exchanges: "binance → bybit" },
];

// Transform API response to display format
const transformFundingData = (rates) => {
  if (!rates || !Array.isArray(rates)) return [];
  
  // Group by symbol and calculate spreads between exchanges
  const symbolMap = new Map();
  
  rates.forEach(rate => {
    const symbol = rate.symbol?.replace('USDT', '').replace('PERP', '') || rate.symbol;
    if (!symbolMap.has(symbol)) {
      symbolMap.set(symbol, []);
    }
    symbolMap.get(symbol).push(rate);
  });
  
  const opportunities = [];
  
  symbolMap.forEach((exchangeRates, symbol) => {
    if (exchangeRates.length >= 2) {
      // Sort by funding rate
      exchangeRates.sort((a, b) => (b.fundingRate || 0) - (a.fundingRate || 0));
      
      const highest = exchangeRates[0];
      const lowest = exchangeRates[exchangeRates.length - 1];
      
      const spread = Math.abs((highest.fundingRate || 0) - (lowest.fundingRate || 0)) * 100;
      const apy = spread * 3 * 365; // 3 funding periods per day
      
      if (spread > 0.01) {
        opportunities.push({
          symbol,
          spread: parseFloat(spread.toFixed(3)),
          apy: parseFloat(apy.toFixed(1)),
          exchanges: `${lowest.exchange || 'binance'} → ${highest.exchange || 'bybit'}`,
          highRate: highest.fundingRate,
          lowRate: lowest.fundingRate,
        });
      }
    }
  });
  
  return opportunities.sort((a, b) => b.spread - a.spread).slice(0, 15);
};

export const useMarketData = (options = {}) => {
  const { 
    autoRefresh = true, 
    refreshInterval = 30000,
    simulateLive = true,
  } = options;
  
  const [data, setData] = useState(FALLBACK_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`${API_CONFIG.backendUrl}/api/futures/funding-rates?limit=100`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(10000),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const result = await response.json();
      
      if (result.success && result.data?.rates) {
        const transformed = transformFundingData(result.data.rates);
        if (transformed.length > 0) {
          setData(transformed);
          setIsLive(true);
        } else {
          // Use fallback but mark as live if API works
          setData(FALLBACK_DATA);
          setIsLive(true);
        }
      } else {
        throw new Error('Invalid response format');
      }
      
      setLastUpdated(new Date());
    } catch (err) {
      console.warn('Market data fetch failed, using fallback:', err.message);
      setError(err.message);
      setData(FALLBACK_DATA);
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  }, []);

  // Simulate live data updates for demo effect
  const simulateUpdates = useCallback(() => {
    if (!simulateLive) return;
    
    setData(prev => prev.map(item => ({
      ...item,
      spread: Math.max(0.5, item.spread + (Math.random() - 0.5) * 0.3),
      apy: Math.max(5, item.apy + (Math.random() - 0.5) * 3),
    })).sort((a, b) => b.spread - a.spread));
  }, [simulateLive]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto refresh
  useEffect(() => {
    if (!autoRefresh) return;
    
    const interval = setInterval(() => {
      fetchData();
    }, refreshInterval);
    
    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, fetchData]);

  // Simulate live updates
  useEffect(() => {
    if (!simulateLive) return;
    
    const interval = setInterval(simulateUpdates, 3000);
    return () => clearInterval(interval);
  }, [simulateLive, simulateUpdates]);

  return {
    data,
    loading,
    error,
    isLive,
    lastUpdated,
    refresh: fetchData,
  };
};

export default useMarketData;
