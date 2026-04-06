// src/context/NetworkContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAccount, useChainId, useSwitchChain } from 'wagmi';
import { CHAIN_IDS, NETWORKS } from '../config/config';

// Simple toast notification helper
const showToast = (message, type = 'error') => {
  // Check if a toast library is available, otherwise use a custom notification
  if (typeof window !== 'undefined') {
    // Create a simple toast notification
    const toast = document.createElement('div');
    toast.className = `fixed top-4 right-4 z-[9999] px-6 py-3 rounded-lg shadow-lg text-white font-medium transition-all transform ${
      type === 'error' ? 'bg-red-500' : type === 'success' ? 'bg-green-500' : 'bg-yellow-500'
    }`;
    toast.textContent = message;
    toast.style.animation = 'slideIn 0.3s ease-out';
    document.body.appendChild(toast);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease-in';
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }
};

const NetworkContext = createContext();

export const NetworkProvider = ({ children }) => {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  
  // Maps Chain IDs to internal names
  const chainIdToName = CHAIN_IDS;
  
  // Initialize from localStorage or default to 'solana'
  const [activeNetwork, setActiveNetworkState] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('fantoken_selected_network');
      return saved || 'solana';
    }
    return 'solana';
  });
  
  const [isSwitching, setIsSwitching] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Only sync with wallet chain on initial mount if no saved preference exists
  useEffect(() => {
    if (!hasInitialized && chainId) {
      const savedNetwork = localStorage.getItem('fantoken_selected_network');
      
      // Only sync with wallet if user hasn't explicitly selected a network before
      if (!savedNetwork) {
        const networkName = Object.keys(chainIdToName).find(key => chainIdToName[key] === chainId);
        if (networkName) {
          setActiveNetworkState(networkName);
        }
      }
      
      setHasInitialized(true);
    }
  }, [chainId, chainIdToName, hasInitialized]);

  /**
   * Central Network Change Handler
   * This is the SOURCE OF TRUTH for network changes
   */
  const setActiveNetwork = useCallback(async (networkName) => {
    setIsSwitching(true);
    
    try {
      // Update local state immediately for UI responsiveness
      setActiveNetworkState(networkName);
      
      // Save user's preference to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('fantoken_selected_network', networkName);
      }
      
      // If wallet is connected, switch the chain (only for EVM chains)
      if (isConnected && networkName !== 'solana') {
        const targetChainId = chainIdToName[networkName];
        if (targetChainId && chainId !== targetChainId) {
          console.log(`[NetworkContext] Switching to ${networkName} (Chain ID: ${targetChainId})`);
          await switchChainAsync({ chainId: targetChainId });
          showToast(`Successfully switched to ${networkName.charAt(0).toUpperCase() + networkName.slice(1)}`, 'success');
        } else {
          // Already on the network, just show success
          showToast(`Switched to ${networkName.charAt(0).toUpperCase() + networkName.slice(1)}`, 'success');
        }
      } else {
        // Solana or not connected - just show success for UI update
        showToast(`Switched to ${networkName.charAt(0).toUpperCase() + networkName.slice(1)}`, 'success');
      }
    } catch (error) {
      console.error('[NetworkContext] Chain switch failed:', error);
      
      // Show user-friendly error message
      const errorMessage = error?.message?.includes('rejected')
        ? 'Network switch was rejected by wallet'
        : error?.message?.includes('not supported')
        ? 'This network is not supported by your wallet'
        : `Failed to switch network: ${error?.shortMessage || error?.message || 'Unknown error'}`;
      
      showToast(errorMessage, 'error');
      
      // Revert to current chain's network if switch fails
      const currentNetworkName = Object.keys(chainIdToName).find(key => chainIdToName[key] === chainId);
      if (currentNetworkName) {
        setActiveNetworkState(currentNetworkName);
      }
    } finally {
      setIsSwitching(false);
    }
  }, [isConnected, chainId, switchChainAsync, chainIdToName]);

  /**
   * Get current network metadata
   */
  const getCurrentNetwork = useCallback(() => {
    return NETWORKS.find(n => n.name === activeNetwork) || NETWORKS[0];
  }, [activeNetwork]);

  const value = {
    activeNetwork,
    setActiveNetwork,
    isSwitching,
    getCurrentNetwork,
    chainId,
    isConnected,
    address,
  };

  return (
    <NetworkContext.Provider value={value}>
      {children}
    </NetworkContext.Provider>
  );
};

export const useNetworkManager = () => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetworkManager must be used within NetworkProvider');
  }
  return context;
};