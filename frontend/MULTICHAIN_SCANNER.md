# MultiChainAssetScanner Documentation

## Overview

The `MultiChainAssetScanner` is a powerful utility class that scans and retrieves token balances across multiple blockchain networks (Ethereum, BNB Chain, Polygon, and Solana). It's designed to provide a unified interface for discovering and managing user assets across different chains.

## How It Works

### 1. **Initialization**
When the scanner is created, it:
- Connects to multiple blockchain providers (Ethereum, BNB, Polygon, Solana)
- Loads token registries from the backend API or local storage
- Sets up Multicall contracts for batch RPC calls (reduces RPC load significantly)
- Listens for registry updates to stay in sync

```javascript
const scanner = new MultiChainAssetScanner({
  ethereumProvider: new ethers.JsonRpcProvider(ethereumRpcUrl),
  bnbProvider: new ethers.JsonRpcProvider(bnbRpcUrl),
  polygonProvider: new ethers.JsonRpcProvider(polygonRpcUrl),
  solanaConnection: new Connection(solanaRpcUrl),
  multicallAddress: '0xcA11bde05977b3631167028862bE2a173976CA11' // Universal multicall address
});
```

### 2. **Token Registry System**
The scanner maintains token registries for each network:
- **Primary Source**: Fetches from `/api/admin/unified-tokens/grouped` (backend)
- **Fallback**: Uses local registry from `coins.js`
- **Auto-Discovery**: Can discover unknown tokens by scanning blockchain events

Each token entry contains:
```javascript
{
  symbol: 'USDT',
  name: 'Tether USD',
  address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
  decimals: 6,
  chain: 'ethereum',
  icon: 'https://...',
  type: 'ERC20_APPROVE' // or 'NATIVE', 'SPL_TOKEN'
}
```

### 3. **Scanning Process**

#### **EVM Chains (Ethereum, BNB, Polygon)**
Uses **Multicall2** for efficient batch RPC calls:

1. **Registry Scan**: Checks all registered tokens in parallel (batches of 25)
   - Calls `balanceOf(userAddress)` for each token
   - Returns only tokens with balance > 0

2. **Native Token**: Checks ETH/BNB/MATIC balance separately

3. **Auto-Discovery** (Optional): Scans recent `Transfer` events
   - Looks for tokens sent TO the user's address
   - Fetches metadata (symbol, name, decimals) for unknown tokens
   - Limited to recent blocks to avoid RPC rate limits

```javascript
// Example: Scan Ethereum tokens
const ethResults = await scanner.scanEthereumTokens(userAddress, {
  autoDiscover: true,
  includeNative: true,
  includeZeroBalances: false
});
```

#### **Solana Network**
Uses **getParsedTokenAccountsByOwner** with rate limiting:

1. Fetches all SPL token accounts owned by the wallet
2. Filters for non-zero balances
3. Matches against Solana registry for metadata
4. Returns native SOL balance separately

```javascript
// Example: Scan Solana tokens
const solResults = await scanner.scanSolanaTokens(userAddress, {
  includeNative: true,
  throttle: 500 // 500ms between calls to avoid rate limits
});
```

### 4. **Batching & Performance**

**Why Multicall?**
- Without: 100 tokens = 100 RPC calls (slow, expensive, rate-limited)
- With Multicall: 100 tokens = 4 batches × 1 call = 4 RPC calls (fast, efficient)

**Batch Configuration:**
```javascript
const BATCH_SIZE = 25; // Configurable - lower if RPC has strict limits
```

### 5. **Rate Limiting**
Solana RPCs are notoriously strict:
- Implements 500ms minimum delay between calls
- Uses `throttledSolanaCall()` wrapper function
- Prevents "429 Too Many Requests" errors

## Usage in the App

### In `SwapInterface.jsx`
```javascript
import { MultiChainAssetScanner } from '../utils/MultiChainAssetScanner';

// Initialize scanner
const scanner = new MultiChainAssetScanner({
  ethereumProvider: wagmiProvider,
  solanaConnection: new Connection(NETWORKS.solana.rpcUrl),
  // ... other providers
});

// Wait for registry to load
await scanner.ensureInitialized();

// Scan user's tokens
const tokens = await scanner.scanEthereumTokens(userAddress);
```

### In `TokenSelectorModal.jsx`
Shows discovered tokens in the token selector, grouped by:
- **Common tokens** (from registry)
- **Your tokens** (user's balances)
- **Favorites** (user-saved)

## Network Switching

When users switch networks in the app:

1. **NetworkContext** updates `activeNetwork` state
2. **Components re-render** with new network context
3. **Scanner uses appropriate provider**:
   - Ethereum → `ethereumProvider`
   - BNB → `bnbProvider`
   - Polygon → `polygonProvider`
   - Solana → `solanaConnection`
4. **Token lists update** to show tokens for active chain

## Auto-Discovery Feature

The scanner can find tokens you've received that aren't in the registry:

```javascript
// Scan recent Transfer events (last 500 blocks for Ethereum)
const logs = await provider.getLogs({
  fromBlock: currentBlock - 500,
  toBlock: currentBlock,
  topics: [
    '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef', // Transfer event
    null, // from any address
    ethers.zeroPadValue(userAddress, 32) // to user's address
  ]
});

// Extract unique token addresses
const tokenAddresses = [...new Set(logs.map(log => log.address))];

// Fetch metadata for each token
for (const address of tokenAddresses) {
  const token = new ethers.Contract(address, ERC20_ABI, provider);
  const [symbol, name, decimals, balance] = await Promise.all([
    token.symbol(),
    token.name(),
    token.decimals(),
    token.balanceOf(userAddress)
  ]);
  // Add to discovered tokens if balance > 0
}
```

## Network Awareness Features

### 1. **Airdrop Page Banner**
When users visit the airdrop page on the wrong network:
- Shows a prominent banner suggesting to switch to Solana
- Displays current network name
- One-click switch button
- Dismissible but re-appears on page reload

### 2. **Navbar Network Indicator**
- Pulsing blue dot on network selector (desktop)
- Tooltip: "Switch blockchain network - Click to change"
- Makes users aware they CAN change networks

### 3. **Automatic Network Detection**
- Syncs with MetaMask/wallet chain when connected
- Saves user preference to localStorage
- Respects manual selections over wallet auto-switch

## Common Issues & Solutions

### Issue: "429 Too Many Requests" (Solana)
**Solution:** Increase throttle delay in config.js:
```javascript
export const SOLANA_THROTTLE_MS = 1000; // Increase from 500ms
```

### Issue: Polygon "Block range too large"
**Solution:** Reduce block range for auto-discovery:
```javascript
const blockRanges = {
  ethereum: 500,
  bnb: 200,
  polygon: 50  // Smaller range
};
```

### Issue: Tokens not appearing after discovery
**Solution:** Refresh the registry:
```javascript
await scanner.refreshRegistry();
```

### Issue: Network doesn't switch
**Solution:** Clear localStorage:
```javascript
localStorage.removeItem('fantoken_selected_network');
```

## Best Practices

1. **Always call `ensureInitialized()`** before scanning:
   ```javascript
   await scanner.ensureInitialized();
   const tokens = await scanner.scanEthereumTokens(address);
   ```

2. **Cache scan results** to avoid repeated RPC calls:
   ```javascript
   const CACHE_KEY = 'token_scan_cache';
   const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
   ```

3. **Use autoDiscover sparingly** - it's RPC-intensive:
   ```javascript
   const tokens = await scanner.scanEthereumTokens(address, {
     autoDiscover: false // Use registry only for better performance
   });
   ```

4. **Handle errors gracefully**:
   ```javascript
   try {
     const tokens = await scanner.scanSolanaTokens(address);
   } catch (error) {
     console.warn('Scan failed, using fallback:', error);
     // Show cached data or empty state
   }
   ```

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    FanToken Swap App                         │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   NetworkContext                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ activeNetwork: 'solana' | 'ethereum' | 'bnb' | ...   │  │
│  │ setActiveNetwork(network)                            │  │
│  │ Saves to: localStorage                               │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              MultiChainAssetScanner                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Token Registries:                                     │  │
│  │  - ethereum: [USDT, USDC, DAI, ...]                  │  │
│  │  - solana: [SOL, USDC, RAY, ...]                     │  │
│  │  - bnb: [BUSD, CAKE, ...]                            │  │
│  │  - polygon: [MATIC, USDC, ...]                       │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Providers:                                            │  │
│  │  - ethereumProvider (ethers.js)                      │  │
│  │  - solanaConnection (web3.js)                        │  │
│  │  - bnbProvider (ethers.js)                           │  │
│  │  - polygonProvider (ethers.js)                       │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
           │                │                │
           ▼                ▼                ▼
┌────────────────┐ ┌────────────────┐ ┌──────────────┐
│  Multicall2    │ │  Multicall2    │ │   Solana     │
│  (Ethereum)    │ │  (BNB/Polygon) │ │   RPC API    │
└────────────────┘ └────────────────┘ └──────────────┘
           │                │                │
           ▼                ▼                ▼
┌────────────────────────────────────────────────────┐
│         Blockchain Networks                         │
│  Ethereum  │  BNB Chain  │  Polygon  │  Solana     │
└────────────────────────────────────────────────────┘
```

## Summary

The MultiChainAssetScanner is a critical piece of infrastructure that:
- ✅ Efficiently scans multiple blockchains in parallel
- ✅ Uses Multicall to minimize RPC calls (cost & speed)
- ✅ Implements rate limiting for Solana's strict limits
- ✅ Auto-discovers unknown tokens
- ✅ Syncs with network switching via NetworkContext
- ✅ Provides a unified API across chains

It powers the token selector, balance display, and multi-chain swap functionality throughout the app.
