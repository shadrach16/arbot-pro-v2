// src/hooks/useTokenBalance.js
import { useEffect, useState, useCallback, useRef } from 'react';
import { useAccount, useBalance, useChainId } from 'wagmi';
import { Connection, PublicKey } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { RPC_CONFIG, SOLANA_RPC_FALLBACKS, throttledSolanaCall } from '../config/config';

// Cache for Solana connection to avoid creating new ones
let cachedConnection = null;
let connectionEndpoint = null;

/**
 * Helper: Create Solana connection with fallback support and caching
 */
const createSolanaConnection = async () => {
  // Return cached connection if it exists and is healthy
  if (cachedConnection && connectionEndpoint) {
    try {
      await cachedConnection.getSlot();
      return cachedConnection;
    } catch {
      // Connection is stale, clear cache
      cachedConnection = null;
      connectionEndpoint = null;
    }
  }

  const endpoints = [RPC_CONFIG.solana, ...SOLANA_RPC_FALLBACKS];
  
  for (const endpoint of endpoints) {
    try {
      const connection = new Connection(endpoint, {
        commitment: 'confirmed',
        confirmTransactionInitialTimeout: 60000,
      });
      // Quick health check - try to get slot
      await connection.getSlot();
      console.log('[Solana] Connected to:', endpoint);
      cachedConnection = connection;
      connectionEndpoint = endpoint;
      return connection;
    } catch (err) {
      console.warn('[Solana] RPC failed:', endpoint, err.message);
    }
  }
  
  throw new Error('All Solana RPC endpoints failed');
};

/**
 * Helper: Validate Solana address (base58)
 */
const isValidSolanaAddress = (address) => {
  if (!address || typeof address !== 'string') return false;
  if (address === 'native') return true;
  try {
    new PublicKey(address);
    return true;
  } catch {
    return false;
  }
};

/**
 * Universal Token Balance Hook
 * Supports both EVM (via Wagmi) and Solana tokens
 * Automatically refetches when token or network changes
 * 
 * @param {Object} token - Token object with { symbol, address, decimals, chain }
 * @param {string} chain - Current network/chain name ('ethereum', 'bnb', 'polygon', 'solana')
 * @returns {Object} { data, isLoading, error, refetch }
 */
export const useTokenBalance = (token, chain) => {
  const { address: evmAddress, isConnected } = useAccount();
  const chainId = useChainId();
  
  // Solana-specific state
  const [solanaBalance, setSolanaBalance] = useState(null);
  const [isLoadingSolana, setIsLoadingSolana] = useState(false);
  const [solanaError, setSolanaError] = useState(null);
  const [solanaRefetchTrigger, setSolanaRefetchTrigger] = useState(0);

  // Map network names to chain IDs for proper balance fetching
  const NETWORK_TO_CHAIN_ID = {
    'ethereum': 1,
    'bnb': 56,
    'polygon': 137,
  };

  // Get the correct chain ID for the selected network
  const targetChainId = NETWORK_TO_CHAIN_ID[chain] || chainId;

  // Determine if token is native based on address
  const isNativeToken = !token?.address || 
                        token.address === 'native' || 
                        token.address === '0x0000000000000000000000000000000000000000' ||
                        token.address === 'So11111111111111111111111111111111111111112'; // Wrapped SOL

  // EVM Balance (Wagmi) - Only active for non-Solana chains
  const { 
    data: evmBalance, 
    isLoading: isLoadingEvm,
    error: evmError,
    refetch: refetchEvm 
  } = useBalance({
    address: evmAddress,
    // For native tokens, don't pass token address
    // For ERC20 tokens, pass the contract address
    token: isNativeToken ? undefined : token?.address,
    chainId: targetChainId,
    enabled: isConnected && chain !== 'solana' && !!token,
  });

  /**
   * Fetch Solana Balance (Native SOL or SPL Token)
   */
  const fetchSolanaBalance = useCallback(async () => {
    if (chain !== 'solana' || !token) {
      setSolanaBalance(null);
      return;
    }

    // Check if Solana wallet is connected
    const solanaPublicKey = window.solana?.publicKey?.toString() || 
                           window.phantom?.solana?.publicKey?.toString() ||
                           window.solflare?.publicKey?.toString();
    
    if (!solanaPublicKey) {
      setSolanaBalance(null);
      setSolanaError(new Error('Solana wallet not connected'));
      return;
    }

    // Validate the wallet address
    if (!isValidSolanaAddress(solanaPublicKey)) {
      setSolanaError(new Error('Invalid Solana wallet address'));
      return;
    }

    setIsLoadingSolana(true);
    setSolanaError(null);

    try {
      const connection = await throttledSolanaCall(() => createSolanaConnection());
      const publicKey = new PublicKey(solanaPublicKey);

      // Check if this is native SOL
      if (token.address === 'native' || !token.address || token.symbol === 'SOL') {
        // Native SOL balance
        const balance = await throttledSolanaCall(() => connection.getBalance(publicKey));
        setSolanaBalance({
          value: BigInt(balance),
          decimals: 9,
          symbol: 'SOL',
          formatted: (balance / 1e9).toFixed(6),
        });
      } else {
        // Validate token address before querying
        if (!isValidSolanaAddress(token.address)) {
          console.warn('[useTokenBalance] Invalid SPL token address:', token.address);
          setSolanaBalance({
            value: 0n,
            decimals: token.decimals || 9,
            symbol: token.symbol,
            formatted: '0',
          });
          return;
        }

        // SPL Token balance
        try {
          const tokenAccounts = await throttledSolanaCall(() => 
            connection.getParsedTokenAccountsByOwner(
              publicKey,
              { mint: new PublicKey(token.address) }
            )
          );

          if (tokenAccounts.value.length > 0) {
            const accountInfo = tokenAccounts.value[0].account.data.parsed.info;
            const balance = BigInt(accountInfo.tokenAmount.amount);
            setSolanaBalance({
              value: balance,
              decimals: accountInfo.tokenAmount.decimals,
              symbol: token.symbol,
              formatted: accountInfo.tokenAmount.uiAmountString,
            });
          } else {
            // No token account found = zero balance
            setSolanaBalance({
              value: 0n,
              decimals: token.decimals || 9,
              symbol: token.symbol,
              formatted: '0',
            });
          }
        } catch (tokenError) {
          // If token account doesn't exist or mint is invalid
          console.warn('[useTokenBalance] SPL token fetch failed:', tokenError);
          setSolanaBalance({
            value: 0n,
            decimals: token.decimals || 9,
            symbol: token.symbol,
            formatted: '0',
          });
        }
      }
    } catch (error) {
      console.error('[useTokenBalance] Solana fetch failed:', error);
      setSolanaError(error);
      setSolanaBalance(null);
    } finally {
      setIsLoadingSolana(false);
    }
  }, [token, chain]);

  /**
   * Effect: Fetch Solana balance when dependencies change
   */
  useEffect(() => {
    if (chain === 'solana') {
      fetchSolanaBalance();
    }
  }, [chain, token?.address, token?.symbol, solanaRefetchTrigger, fetchSolanaBalance]);

  /**
   * Unified refetch function
   */
  const refetch = useCallback(async () => {
    if (chain === 'solana') {
      // Trigger Solana refetch by updating trigger
      setSolanaRefetchTrigger(prev => prev + 1);
      return fetchSolanaBalance();
    } else {
      // EVM refetch via Wagmi
      return refetchEvm();
    }
  }, [chain, fetchSolanaBalance, refetchEvm]);

  // EVM chains - Log for debugging (must be called unconditionally)
  useEffect(() => {
    if (chain !== 'solana' && evmBalance) {
      // Debug logging only for EVM chains
    }
  }, [evmBalance, chain, token?.symbol]);

  /**
   * Return unified structure based on chain type
   */
  if (chain === 'solana') {
    return {
      data: solanaBalance,
      isLoading: isLoadingSolana,
      error: solanaError,
      refetch,
    };
  }

  return {
    data: evmBalance,
    isLoading: isLoadingEvm,
    error: evmError,
    refetch,
  };
};

/**
 * Hook to fetch multiple token balances at once
 * Useful for portfolio views or multi-token displays
 * 
 * @param {Array} tokens - Array of token objects
 * @param {string} chain - Current chain
 * @returns {Object} { balances: Map, isLoading, refetchAll }
 */
export const useMultiTokenBalance = (tokens = [], chain) => {
  const [balances, setBalances] = useState(new Map());
  const [isLoading, setIsLoading] = useState(false);

  const fetchAllBalances = useCallback(async () => {
    if (!tokens || tokens.length === 0) return;

    setIsLoading(true);
    const newBalances = new Map();

    try {
      // Use Promise.all for parallel fetching
      await Promise.all(
        tokens.map(async (token) => {
          try {
            // Note: In real implementation, you'd need to handle this differently
            // This is a placeholder showing the concept
            const balance = await fetchSingleBalance(token, chain);
            newBalances.set(token.address || token.symbol, balance);
          } catch (error) {
            console.error(`Failed to fetch balance for ${token.symbol}:`, error);
            newBalances.set(token.address || token.symbol, null);
          }
        })
      );

      setBalances(newBalances);
    } finally {
      setIsLoading(false);
    }
  }, [tokens, chain]);

  useEffect(() => {
    fetchAllBalances();
  }, [fetchAllBalances]);

  return {
    balances,
    isLoading,
    refetchAll: fetchAllBalances,
  };
};

/**
 * Helper function to fetch single balance
 * (This would use the same logic as useTokenBalance internally)
 */
const fetchSingleBalance = async (token, chain) => {
  // Implementation would mirror useTokenBalance logic
  // Kept separate for clarity
  return null;
};

export default useTokenBalance;