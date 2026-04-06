// src/context/AppContext.js
/**
 * @deprecated This context is DEPRECATED. Use NetworkContext.js instead.
 * This file is kept for backwards compatibility but all new code should
 * import { useNetworkManager } from './NetworkContext' instead.
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAccount, useChainId, useSwitchChain } from 'wagmi';

// Re-export from NetworkContext to maintain backwards compatibility
import { useNetworkManager as useNetworkManagerFromContext } from './NetworkContext';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  
  // Internal mapping of Chain IDs to our app's network names
  const networkMap = { 1: 'ethereum', 56: 'bnb', 137: 'polygon' };
  const [activeNetwork, setActiveNetwork] = useState('ethereum');

  // Sync state if user manually changes network in their wallet
  useEffect(() => {
    if (networkMap[chainId]) {
      setActiveNetwork(networkMap[chainId]);
    }
  }, [chainId]);

  const syncNetwork = async (name) => {
    const targetId = Object.keys(networkMap).find(key => networkMap[key] === name);
    if (isConnected && targetId) {
      try {
        await switchChainAsync({ chainId: parseInt(targetId) });
      } catch (err) {
        console.error("User rejected chain switch");
      }
    }
    setActiveNetwork(name);
  };

  return (
    <AppContext.Provider value={{ activeNetwork, syncNetwork }}>
      {children}
    </AppContext.Provider>
  );
};

export const useNetworkManager = () => {
  // First try to use the NetworkContext (preferred)
  try {
    return useNetworkManagerFromContext();
  } catch (e) {
    // Fallback to AppContext for backwards compatibility
    const context = useContext(AppContext);
    if (!context) {
      throw new Error("useNetworkManager must be used within a NetworkProvider or AppProvider");
    }
    console.warn('[DEPRECATED] Using AppContext.useNetworkManager. Please migrate to NetworkContext.');
    return context;
  }
};