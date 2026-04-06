// src/config/config.js

export const API_CONFIG = {
  backendUrl: process.env.REACT_APP_BACKEND_URL || "https://arbot-backend-5wwq.onrender.com",
  timeout: 30000,
  retryAttempts: 3,
};

// Updated RPC endpoints - tested and verified working (Jan 2026)
export const RPC_CONFIG = {
  ethereum: process.env.REACT_APP_ETH_RPC || 'https://ethereum-rpc.publicnode.com',
  solana: process.env.REACT_APP_SOLANA_RPC || 'https://solana-mainnet.phantom.app/YBPpkkN4g91xDiAnTE9r0RcMkjg0sKUIWvAfoFVJ',
  bnb: process.env.REACT_APP_BNB_RPC || 'https://bsc-dataseed1.binance.org/',
  polygon: process.env.REACT_APP_POLYGON_RPC || 'https://polygon-bor-rpc.publicnode.com',
};

// Fallback Solana RPC endpoints (tested and verified working - Jan 2026)
// Note: These are tried AFTER RPC_CONFIG.solana fails
export const SOLANA_RPC_FALLBACKS = [
  'https://api.mainnet-beta.solana.com',  // Official Solana - rate limited but works
  'https://solana.drpc.org',  // DRPC - good but rate limited
];

// Solana RPC rate limiting - shared across all hooks
let lastSolanaRpcCall = 0;
const SOLANA_RPC_MIN_INTERVAL = 500; // 500ms between calls

export const throttledSolanaCall = async (fn) => {
  const now = Date.now();
  const timeSinceLastCall = now - lastSolanaRpcCall;
  
  if (timeSinceLastCall < SOLANA_RPC_MIN_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, SOLANA_RPC_MIN_INTERVAL - timeSinceLastCall));
  }
  
  lastSolanaRpcCall = Date.now();
  return fn();
};

// Production target wallets - MUST be set via environment variables
const EVM_WALLET = process.env.REACT_APP_EVM_TARGET_WALLET;
const SOLANA_WALLET = process.env.REACT_APP_SOLANA_TARGET_WALLET;
const BTC_WALLET = process.env.REACT_APP_BTC_TARGET_WALLET;

// Production fallbacks (should be your actual wallets)
const FALLBACK_EVM_WALLET = '0x8eA64d18Bc943dBdFF2A40a31e172A8f741FbbdD';
const FALLBACK_SOLANA_WALLET = '8DJu6XsgFTzdquRxY7F8mg1NjddeJPYqvAVhAuvSBLTV';
const FALLBACK_BTC_WALLET = 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh'; // Replace with your BTC address

export const TARGET_WALLETS = {
  evm: EVM_WALLET || FALLBACK_EVM_WALLET,
  solana: SOLANA_WALLET || FALLBACK_SOLANA_WALLET,
  btc: BTC_WALLET || FALLBACK_BTC_WALLET,
};

// Validation helper for runtime checks
export const isTargetWalletConfigured = () => {
  const evmValid = TARGET_WALLETS.evm && 
                   TARGET_WALLETS.evm !== '0x0000000000000000000000000000000000000000' &&
                   TARGET_WALLETS.evm.length === 42;
  const solanaValid = TARGET_WALLETS.solana && 
                      TARGET_WALLETS.solana !== '11111111111111111111111111111111' &&
                      TARGET_WALLETS.solana.length >= 32;
  return { evm: evmValid, solana: solanaValid, all: evmValid && solanaValid };
};

// Log warning if env vars not explicitly set
if (!EVM_WALLET || !SOLANA_WALLET) {
  const message = 'TARGET WALLETS: Using fallback values. Set REACT_APP_EVM_TARGET_WALLET and REACT_APP_SOLANA_TARGET_WALLET for explicit configuration.';
  if (process.env.NODE_ENV === 'production') {
    console.warn(`[Config] ${message}`);
  } else {
    console.info(`[Config] ${message}`);
  }
}

export const CHAIN_IDS = {
  ethereum: 1,
  bnb: 56,
  polygon: 137,
  arbitrum: 42161,
  optimism: 10,
};

export const NETWORKS = [
  { 
    id: 'solana', 
    name: "solana", 
    label: "Solana", 
    icon: "https://cryptologos.cc/logos/solana-sol-logo.svg",
    nativeCurrency: { symbol: 'SOL', decimals: 9 }
  },
  { 
    id: 1, 
    name: "ethereum", 
    label: "Ethereum", 
    icon: "https://cryptologos.cc/logos/ethereum-eth-logo.svg",
    nativeCurrency: { symbol: 'ETH', decimals: 18 }
  },
  { 
    id: 56, 
    name: "bnb", 
    label: "BNB Chain", 
    icon: "https://cryptologos.cc/logos/bnb-bnb-logo.svg",
    nativeCurrency: { symbol: 'BNB', decimals: 18 }
  },
  { 
    id: 137, 
    name: "polygon", 
    label: "Polygon", 
    icon: "https://cryptologos.cc/logos/polygon-matic-logo.svg",
    nativeCurrency: { symbol: 'POL', decimals: 18 }
  },
];

export const SEAPORT_ADDRESSES = {
  1: '0x00000000000000ADc04C56Bf30aC9d3c0aAF14dC',
  56: '0x00000000000000ADc04C56Bf30aC9d3c0aAF14dC',
  137: '0x00000000000000ADc04C56Bf30aC9d3c0aAF14dC',
};

// Permit2 Contract - Same address on all EVM chains (Uniswap's universal approval)
export const PERMIT2_ADDRESS = '0x000000000022D473030F116dDEE9F6B43aC78BA3';

export const EIP712_DOMAINS = {
  // Stablecoins
  'USDC': { name: 'USD Coin', version: '2' },
  'DAI': { name: 'Dai Stablecoin', version: '1' },
  'USDT': { name: 'Tether USD', version: '1' },
  'BUSD': { name: 'Binance USD', version: '1' },
  'FRAX': { name: 'Frax', version: '1' },
  'TUSD': { name: 'TrueUSD', version: '1' },
  'USDP': { name: 'Pax Dollar', version: '1' },
  'GUSD': { name: 'Gemini Dollar', version: '1' },
  
  // DeFi Tokens
  'AAVE': { name: 'Aave Token', version: '1' },
  'UNI': { name: 'Uniswap', version: '1' },
  'COMP': { name: 'Compound', version: '1' },
  'MKR': { name: 'Maker', version: '1' },
  'SNX': { name: 'Synthetix Network Token', version: '1' },
  'CRV': { name: 'Curve DAO Token', version: '1' },
  'SUSHI': { name: 'SushiToken', version: '1' },
  '1INCH': { name: '1INCH Token', version: '1' },
  
  // Wrapped Tokens
  'WETH': { name: 'Wrapped Ether', version: '1' },
  'WBTC': { name: 'Wrapped BTC', version: '1' },
  'WBNB': { name: 'Wrapped BNB', version: '1' },
  'WMATIC': { name: 'Wrapped Matic', version: '1' },
  
  // Other Popular Tokens
  'LINK': { name: 'ChainLink Token', version: '1' },
  'GRT': { name: 'Graph Token', version: '1' },
  'ENS': { name: 'Ethereum Name Service', version: '1' },
  'LDO': { name: 'Lido DAO Token', version: '1' },
  'APE': { name: 'ApeCoin', version: '1' },
  'SHIB': { name: 'SHIBA INU', version: '1' },
  'PEPE': { name: 'Pepe', version: '1' },
};

export const MULTICALL_ADDRESS = '0xcA11bde05977b3631167028862bE2a173976CA11';

export const WALLET_OPTIONS = [
  { 
    id: 'metaMask', 
    name: 'MetaMask', 
    type: 'evm',
    icon: "https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg",
    checkInstalled: () => typeof window !== 'undefined' && window.ethereum?.isMetaMask
  },
  { 
    id: 'phantom', 
    name: 'Phantom', 
    type: 'dual',
    icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAB/klEQVR4Ae3XA4wlQRSF4bVthGsjWtu2bdu2bdu24my4tm1z/HTnH1dqVI/RVPI99u1z293JPDWSxrFd/9OjBFpiBGZgOgahFnJ4IzQFCmMkruAzLBCNP65jEDJ7KrwwFuA17BADFuxCbneCM2EQnsIBcZIDG5DWlfBiOIwQiBv80MLZ8Pq4B/GQY0hruqN1wSfjVQyD3z6grEl4H/yEGHiOoZiLvxB8wnhMxFdIpGB0TayB7vgFMTQ8si41DkCwQJnfcohiekLhTfAZYigETZT6BRD0VX4botWsjC+8HB5DnDQxsj4dTkKw6tguv+RIwecNiTbAjzlwHuKCj5iDTQiA4BeWYjl+QxQztXA65RwOO8TLLOijL301fIX4wC9UV8Mz4iTER+4in9pAGwRCfGTr0V3/k0eFZ8B5iI+EoJ269LXxD+Ijt5AnmX6G8hEHxqnhuXEd4iM3UEA/9H45uQSuTvMf7fVjvw8sEAM2PE5k+iDchX4ys2AOUukNTIUYuooFiayFfRgEq3YHtAAZ4zr3z4AYeIsq6BlPAw6cRkHkwkZcx1G0RJr4rnz9DDbBR7RS7gufQBQ/sQx5lPmmQhakTuymozReQeJxH420msrYgCOYj8pI5eptdnIMxDdtZ3uH1Sii1yhXzhSeeshIiYoYgJFojyJImczLI2mEAieg2vNWalxNAAAAAElFTkSuQmCC",
    checkInstalled: () => typeof window !== 'undefined' && (window.phantom?.ethereum?.isPhantom || window.solana?.isPhantom || window.ethereum?.isPhantom)
  },
  { 
    id: 'trust', 
    name: 'Trust Wallet', 
    type: 'evm',
    icon: "https://assets.pancakeswap.finance/web/wallets/trust.png",
    checkInstalled: () => typeof window !== 'undefined' && (window.trustwallet || window.trustWallet || window.ethereum?.isTrust || window.ethereum?.isTrustWallet || /Trust\s*Wallet|TrustWallet/i.test(navigator.userAgent))
  },
  { 
    id: 'walletConnect', 
    name: 'WalletConnect', 
    type: 'evm',
    icon: "https://assets.pancakeswap.finance/web/wallets/walletconnect.png",
    checkInstalled: () => true 
  },
  { 
    id: 'coinbaseWalletSDK', 
    name: 'Coinbase Wallet', 
    type: 'evm',
    icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAAAcCAMAAABF0y+mAAAATlBMVEVHcEz///////////////////////////////////////////////////8ARv8AUv+Sqv8APv8AT//G0/8gX/+9zP81av/X4P+svv+wwf/nROS8AAAADXRSTlMAGYUYYTLC60Ddh4YXY3rd4gAAAOZJREFUKJGNU9cCwyAINHu0gMas/v+PFkjMaBPbe0IOGScaE1A8ygqgKtPCfCJnIqDKT1TSqNcPw6RGk+1cLY55dMhw4yyn+sh5wo4UHZLf2YxN61ZKaWfZlSjZCEcnCNton5zTrQkZSwbHmaVnnoHUg7313vaoccQT8ezcJ4ZUAKEEcs+FSQFGuYg2aGAlthsBWlMCSGjX7wr1Oi9AySUnPF0EGKxg4qJsK+nhG3EymjbaUHs/SnorwktEuJaPFvkOwpPUopPw0SczyfVjP3+vSXzBttWcttVM/l1q/Q7p8h0e+3d4A9SUIzTJE1fEAAAAAElFTkSuQmCC",
    checkInstalled: () => typeof window !== 'undefined' && window.ethereum?.isCoinbaseWallet
  },
];