// src/hooks/useWalletTokens.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { useAccount, useChainId } from 'wagmi';
import { Connection, PublicKey } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { RPC_CONFIG, API_CONFIG, SOLANA_RPC_FALLBACKS, throttledSolanaCall } from '../config/config';

// Cache for Solana connection
let cachedConnection = null;

/**
 * Helper: Create Solana connection with fallback support and caching
 */
const createSolanaConnection = async () => {
  // Return cached connection if healthy
  if (cachedConnection) {
    try {
      await cachedConnection.getSlot();
      return cachedConnection;
    } catch {
      cachedConnection = null;
    }
  }

  const endpoints = [RPC_CONFIG.solana, ...(SOLANA_RPC_FALLBACKS || [])];
  
  for (const endpoint of endpoints) {
    try {
      const connection = new Connection(endpoint, {
        commitment: 'confirmed',
        confirmTransactionInitialTimeout: 60000,
      });
      await connection.getSlot();
      console.log('[Solana] Connected to:', endpoint);
      cachedConnection = connection;
      return connection;
    } catch (err) {
      console.warn('[Solana] RPC failed:', endpoint, err.message);
    }
  }
  
  // Last resort - try primary without health check
  cachedConnection = new Connection(RPC_CONFIG.solana, 'confirmed');
  return cachedConnection;
};

/**
 * Helper: Validate Solana address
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

// Default price for unknown/discovered tokens
const DEFAULT_DISCOVERED_TOKEN_PRICE = 0.0001;

// Known token prices for common tokens (fallback)
const KNOWN_TOKEN_PRICES = {
  'ETH': 3250, 'WETH': 3250,
  'BNB': 650, 'WBNB': 650,
  'MATIC': 0.85, 'POL': 0.85, 'WMATIC': 0.85,
  'SOL': 180, 'WSOL': 180,
  'USDT': 1, 'USDC': 1, 'DAI': 1, 'BUSD': 1,
  'WBTC': 95000, 'BTC': 95000,
  'LINK': 18, 'UNI': 12, 'AAVE': 280,
  'BNT': 0.001, // Bandit token
};

// Common token metadata (for discovered tokens without icons)
const TOKEN_METADATA = {
  // Ethereum
  '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': { symbol: 'USDC', name: 'USD Coin', icon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.svg' },
  '0xdac17f958d2ee523a2206206994597c13d831ec7': { symbol: 'USDT', name: 'Tether USD', icon: 'https://cryptologos.cc/logos/tether-usdt-logo.svg' },
  '0x6b175474e89094c44da98b954eedeac495271d0f': { symbol: 'DAI', name: 'Dai Stablecoin', icon: 'https://cryptologos.cc/logos/multi-collateral-dai-dai-logo.svg' },
  '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2': { symbol: 'WETH', name: 'Wrapped Ether', icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg' },
  '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599': { symbol: 'WBTC', name: 'Wrapped BTC', icon: 'https://cryptologos.cc/logos/wrapped-bitcoin-wbtc-logo.svg' },
  // BNB Chain
  '0x55d398326f99059ff775485246999027b3197955': { symbol: 'USDT', name: 'Tether USD (BSC)', icon: 'https://cryptologos.cc/logos/tether-usdt-logo.svg' },
  '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d': { symbol: 'USDC', name: 'USD Coin (BSC)', icon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.svg' },
  '0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c': { symbol: 'WBNB', name: 'Wrapped BNB', icon: 'https://cryptologos.cc/logos/bnb-bnb-logo.svg' },
  // Polygon
  '0xc2132d05d31c914a87c6611c10748aeb04b58e8f': { symbol: 'USDT', name: 'Tether USD (Polygon)', icon: 'https://cryptologos.cc/logos/tether-usdt-logo.svg' },
  '0x2791bca1f2de4661ed88a30c99a7a9449aa84174': { symbol: 'USDC', name: 'USD Coin (Polygon)', icon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.svg' },
};

// Solana SPL Token Metadata (mint address -> token info)
const SOLANA_TOKEN_METADATA = {
  // Native SOL (wrapped)
  'So11111111111111111111111111111111111111112': { symbol: 'SOL', name: 'Wrapped SOL', icon: 'https://cryptologos.cc/logos/solana-sol-logo.svg' },
  // USDC (Circle)
  'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v': { symbol: 'USDC', name: 'USD Coin', icon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.svg' },
  // USDT (Tether)
  'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB': { symbol: 'USDT', name: 'Tether USD', icon: 'https://cryptologos.cc/logos/tether-usdt-logo.svg' },
  // HEIC Token
  'HEiCNrp4uGNoArN5kCPCcxGMCGKniQSPnEjNWwTkQqsV': { symbol: 'HEIC', name: 'HEIC Token', icon: 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png' },
  // Bonk
  'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263': { symbol: 'BONK', name: 'Bonk', icon: 'https://arweave.net/hQiPZOsRZXGXBJd_82PhVdlM_hACsT_q6wqwf5cSY7I' },
  // Jupiter
  'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN': { symbol: 'JUP', name: 'Jupiter', icon: 'https://static.jup.ag/jup/icon.png' },
  // Raydium
  '4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R': { symbol: 'RAY', name: 'Raydium', icon: 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R/logo.png' },
  // Marinade Staked SOL
  'mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So': { symbol: 'mSOL', name: 'Marinade staked SOL', icon: 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/mSoLzYCxHdYgdzU16g5QSh3i5K3z3KZK7ytfqcJm7So/logo.png' },
  // Jito Staked SOL
  'J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn': { symbol: 'JitoSOL', name: 'Jito Staked SOL', icon: 'https://storage.googleapis.com/token-metadata/JitoSOL-256.png' },
  // Pyth Network
  'HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3': { symbol: 'PYTH', name: 'Pyth Network', icon: 'https://pyth.network/token.svg' },
  // Render Token
  'rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof': { symbol: 'RENDER', name: 'Render Token', icon: 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof/logo.png' },
  // Wormhole
  '85VBFQZC9TZkfaptBWjvUw7YbZjy52A6mjtPGjstQAmQ': { symbol: 'W', name: 'Wormhole', icon: 'https://wormhole.com/token.png' },
};

// ERC20 ABI for balance and metadata
const ERC20_ABI = [
  'function balanceOf(address) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
];

// Chain ID to network name mapping
const CHAIN_ID_TO_NETWORK = {
  1: 'ethereum',
  56: 'bnb',
  137: 'polygon',
};

// RPC endpoints by chain ID
const CHAIN_RPC = {
  1: RPC_CONFIG.ethereum,
  56: RPC_CONFIG.bnb,
  137: RPC_CONFIG.polygon,
};

/**
 * Hook to discover and fetch all tokens in a connected wallet
 * Combines predefined tokens from backend with discovered tokens
 */
export const useWalletTokens = (activeNetwork = 'ethereum') => {
  const { address: evmAddress, isConnected } = useAccount();
  const chainId = useChainId();
  
  const [discoveredTokens, setDiscoveredTokens] = useState([]);
  const [predefinedTokens, setPredefinedTokens] = useState([]);
  const [allTokens, setAllTokens] = useState([]);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [error, setError] = useState(null);

  // Fetch predefined tokens from backend
  const fetchPredefinedTokens = useCallback(async () => {
    try {
      const res = await fetch(`${API_CONFIG.backendUrl}/api/admin/gettokens`);
      const data = await res.json();
      if (Array.isArray(data)) {
        const filtered = data.filter(t => !t.network || t.network === activeNetwork);
        setPredefinedTokens(filtered);
      }
    } catch (err) {
      console.error('[useWalletTokens] Failed to fetch predefined tokens:', err);
    }
  }, [activeNetwork]);

  // Helper: Get price for a token symbol
  const getTokenPrice = useCallback((symbol) => {
    const upperSymbol = symbol?.toUpperCase();
    return KNOWN_TOKEN_PRICES[upperSymbol] || DEFAULT_DISCOVERED_TOKEN_PRICE;
  }, []);

  // Discover EVM tokens using direct RPC calls
  const discoverEVMTokens = useCallback(async () => {
    if (!evmAddress || !isConnected) return [];
    
    const discovered = [];
    const targetChainId = Object.keys(CHAIN_ID_TO_NETWORK).find(
      id => CHAIN_ID_TO_NETWORK[id] === activeNetwork
    ) || chainId;
    
    const rpcUrl = CHAIN_RPC[targetChainId];
    if (!rpcUrl) return [];

    // Add native token
    try {
      const nativeBalance = await fetchNativeBalance(rpcUrl, evmAddress);
      if (nativeBalance > 0) {
        const nativeSymbols = { ethereum: 'ETH', bnb: 'BNB', polygon: 'MATIC' };
        const nativeNames = { ethereum: 'Ethereum', bnb: 'BNB', polygon: 'Polygon' };
        const nativeIcons = {
          ethereum: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg',
          bnb: 'https://cryptologos.cc/logos/bnb-bnb-logo.svg',
          polygon: 'https://cryptologos.cc/logos/polygon-matic-logo.svg'
        };
        const nativeSymbol = nativeSymbols[activeNetwork] || 'ETH';
        
        discovered.push({
          id: 'native',
          symbol: nativeSymbol,
          name: nativeNames[activeNetwork] || 'Native',
          icon: nativeIcons[activeNetwork],
          decimals: 18,
          balance: nativeBalance,
          isNative: true,
          network: activeNetwork,
          isDiscovered: true,
          price: getTokenPrice(nativeSymbol),
        });
      }
    } catch (err) {
      console.warn('[useWalletTokens] Native balance fetch failed:', err);
    }

    // Try to discover common ERC20 tokens
    const commonTokens = Object.entries(TOKEN_METADATA);
    
    for (const [contractAddress, metadata] of commonTokens) {
      try {
        const balance = await fetchERC20Balance(rpcUrl, contractAddress, evmAddress);
        if (balance > 0) {
          discovered.push({
            id: contractAddress,
            address: contractAddress,
            symbol: metadata.symbol,
            name: metadata.name,
            icon: metadata.icon,
            decimals: 18,
            balance: balance,
            isNative: false,
            network: activeNetwork,
            isDiscovered: true,
            price: getTokenPrice(metadata.symbol),
          });
        }
      } catch (err) {
        // Token not on this chain or error
      }
    }

    return discovered;
  }, [evmAddress, isConnected, activeNetwork, chainId, getTokenPrice]);

  // Helper to get Solana wallet public key
  const getSolanaPublicKey = useCallback(() => {
    // Check multiple wallet providers
    if (window.solana?.publicKey) return window.solana.publicKey;
    if (window.phantom?.solana?.publicKey) return window.phantom.solana.publicKey;
    if (window.solflare?.publicKey) return window.solflare.publicKey;
    return null;
  }, []);

  // Discover Solana tokens
  const discoverSolanaTokens = useCallback(async () => {
    const solanaPublicKey = getSolanaPublicKey();
    
    if (!solanaPublicKey) {
      console.log('[useWalletTokens] No Solana wallet connected');
      return [];
    }
    
    // Validate the address
    const publicKeyStr = solanaPublicKey.toString();
    if (!isValidSolanaAddress(publicKeyStr)) {
      console.warn('[useWalletTokens] Invalid Solana wallet address');
      return [];
    }
    
    console.log('[useWalletTokens] Discovering Solana tokens for:', publicKeyStr);
    const discovered = [];
    
    try {
      const connection = await throttledSolanaCall(() => createSolanaConnection());
      const publicKey = new PublicKey(publicKeyStr);
      
      // Get native SOL balance with throttling
      const solBalance = await throttledSolanaCall(() => connection.getBalance(publicKey));
      console.log('[useWalletTokens] SOL balance:', solBalance / 1e9);
      
      if (solBalance > 0) {
        discovered.push({
          id: 'So11111111111111111111111111111111111111112',
          symbol: 'SOL',
          name: 'Solana',
          icon: 'https://cryptologos.cc/logos/solana-sol-logo.svg',
          decimals: 9,
          balance: solBalance / 1e9,
          isNative: true,
          network: 'solana',
          isDiscovered: true,
          price: getTokenPrice('SOL'),
        });
      }

      // Get SPL token accounts with throttling
      const tokenAccounts = await throttledSolanaCall(() => 
        connection.getParsedTokenAccountsByOwner(publicKey, {
          programId: TOKEN_PROGRAM_ID,
        })
      );
      
      console.log('[useWalletTokens] Found', tokenAccounts.value.length, 'SPL token accounts');

      for (const { account } of tokenAccounts.value) {
        const tokenData = account.data.parsed.info;
        const balance = tokenData.tokenAmount.uiAmount;
        const mintAddress = tokenData.mint;
        
        if (balance > 0) {
          // Check if we have metadata for this token
          const knownToken = SOLANA_TOKEN_METADATA[mintAddress];
          const tokenSymbol = knownToken?.symbol || mintAddress.slice(0, 4).toUpperCase();
          const tokenName = knownToken?.name || `SPL Token (${mintAddress.slice(0, 8)}...)`;
          const tokenIcon = knownToken?.icon || 'https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/So11111111111111111111111111111111111111112/logo.png';
          
          console.log('[useWalletTokens] Found token:', tokenSymbol, 'balance:', balance);
          
          discovered.push({
            id: mintAddress,
            address: mintAddress,
            symbol: tokenSymbol,
            name: tokenName,
            icon: tokenIcon,
            decimals: tokenData.tokenAmount.decimals,
            balance: balance,
            isNative: false,
            network: 'solana',
            isDiscovered: true,
            price: getTokenPrice(tokenSymbol),
          });
        }
      }
    } catch (err) {
      console.error('[useWalletTokens] Solana discovery error:', err);
    }

    return discovered;
  }, [getTokenPrice, getSolanaPublicKey]);

  // Main discovery function
  const discoverTokens = useCallback(async () => {
    const hasSolanaWallet = getSolanaPublicKey() !== null;
    
    if (!isConnected && !hasSolanaWallet) {
      console.log('[useWalletTokens] No wallet connected');
      setDiscoveredTokens([]);
      return;
    }
    
    console.log('[useWalletTokens] Starting discovery for network:', activeNetwork);

    setIsDiscovering(true);
    setError(null);

    try {
      let tokens = [];
      
      if (activeNetwork === 'solana') {
        tokens = await discoverSolanaTokens();
      } else {
        tokens = await discoverEVMTokens();
      }
      
      setDiscoveredTokens(tokens);
    } catch (err) {
      console.error('[useWalletTokens] Discovery error:', err);
      setError(err.message);
    } finally {
      setIsDiscovering(false);
    }
  }, [isConnected, activeNetwork, discoverEVMTokens, discoverSolanaTokens, getSolanaPublicKey]);

  // Merge predefined and discovered tokens
  useEffect(() => {
    const merged = [...predefinedTokens];
    
    // Add discovered tokens that aren't already in predefined list
    for (const discovered of discoveredTokens) {
      const exists = predefinedTokens.some(
        p => p.id?.toLowerCase() === discovered.id?.toLowerCase() ||
             p.symbol?.toLowerCase() === discovered.symbol?.toLowerCase()
      );
      
      if (!exists) {
        merged.push(discovered);
      } else {
        // Update existing token with balance info
        const idx = merged.findIndex(
          p => p.id?.toLowerCase() === discovered.id?.toLowerCase() ||
               p.symbol?.toLowerCase() === discovered.symbol?.toLowerCase()
        );
        if (idx !== -1) {
          merged[idx] = { ...merged[idx], balance: discovered.balance, isDiscovered: true };
        }
      }
    }
    
    setAllTokens(merged);
  }, [predefinedTokens, discoveredTokens]);

  // Fetch predefined tokens on mount and network change
  useEffect(() => {
    fetchPredefinedTokens();
  }, [fetchPredefinedTokens]);

  // Auto-discover on connection or network change
  useEffect(() => {
    if (isConnected || window.solana?.publicKey) {
      discoverTokens();
    }
  }, [isConnected, activeNetwork, evmAddress, discoverTokens]);

  return {
    tokens: allTokens,
    predefinedTokens,
    discoveredTokens,
    isDiscovering,
    error,
    refetch: discoverTokens,
  };
};

// Helper: Fetch native balance via RPC
async function fetchNativeBalance(rpcUrl, address) {
  const response = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_getBalance',
      params: [address, 'latest'],
    }),
  });
  
  const data = await response.json();
  if (data.error) throw new Error(data.error.message);
  
  return parseInt(data.result, 16) / 1e18;
}

// Helper: Fetch ERC20 balance via RPC
async function fetchERC20Balance(rpcUrl, tokenAddress, walletAddress) {
  // balanceOf(address) selector: 0x70a08231
  const data = '0x70a08231' + walletAddress.slice(2).padStart(64, '0');
  
  const response = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_call',
      params: [{ to: tokenAddress, data }, 'latest'],
    }),
  });
  
  const result = await response.json();
  if (result.error || !result.result || result.result === '0x') return 0;
  
  return parseInt(result.result, 16) / 1e18;
}

export default useWalletTokens;
