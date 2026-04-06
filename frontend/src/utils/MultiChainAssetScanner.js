// client/src/utils/MultiChainAssetScanner.js

import { ethers, Contract, Interface, AbiCoder } from 'ethers';
import { Connection, PublicKey } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { getDynamicRegistry } from './coins'; // 🆕 Import the dynamic getter
import { API_CONFIG } from '../config/config';

// 🔧 CONFIG: Reduce this if you still get RPC errors. 20-30 is safe for public RPCs.
const BATCH_SIZE = 25; 

const MULTICALL_ABI = [
  'function aggregate(tuple(address target, bytes callData)[] calls) view returns (uint256 blockNumber, bytes[] returnData)',
  'function tryAggregate(bool requireSuccess, tuple(address target, bytes callData)[] calls) view returns (tuple(bool success, bytes returnData)[] returnData)'
];

const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
  'function nonces(address owner) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)'
];

// 🆕 Known token metadata for auto-discovered tokens
const KNOWN_TOKEN_METADATA = {
  // Common tokens across chains
  'USDT': { name: 'Tether USD', icon: 'https://cryptologos.cc/logos/tether-usdt-logo.svg', decimals: 6 },
  'USDC': { name: 'USD Coin', icon: 'https://cryptologos.cc/logos/usd-coin-usdc-logo.svg', decimals: 6 },
  'DAI': { name: 'Dai Stablecoin', icon: 'https://cryptologos.cc/logos/multi-collateral-dai-dai-logo.svg', decimals: 18 },
  'WETH': { name: 'Wrapped Ether', icon: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg', decimals: 18 },
  'WBNB': { name: 'Wrapped BNB', icon: 'https://cryptologos.cc/logos/bnb-bnb-logo.svg', decimals: 18 },
  'WBTC': { name: 'Wrapped Bitcoin', icon: 'https://cryptologos.cc/logos/wrapped-bitcoin-wbtc-logo.svg', decimals: 8 },
  'LINK': { name: 'Chainlink', icon: 'https://cryptologos.cc/logos/chainlink-link-logo.svg', decimals: 18 },
  'UNI': { name: 'Uniswap', icon: 'https://cryptologos.cc/logos/uniswap-uni-logo.svg', decimals: 18 },
  'AAVE': { name: 'Aave', icon: 'https://cryptologos.cc/logos/aave-aave-logo.svg', decimals: 18 },
};

export class MultiChainAssetScanner {
  constructor(config = {}) {
    this.ethereumProvider = config.ethereumProvider;
    this.multicallAddress = config.multicallAddress || '0xcA11bde05977b3631167028862bE2a173976CA11';
    
    // Initialize Ethereum Multicall
    if (this.ethereumProvider) {
      this.multicallContract = new Contract(
        this.multicallAddress,
        MULTICALL_ABI,
        this.ethereumProvider
      );
      this.erc20Interface = new Interface(ERC20_ABI);
    }
    
    this.solanaConnection = config.solanaConnection;
    this.bnbProvider = config.bnbProvider;
    
    // Initialize BNB Multicall
    if (this.bnbProvider) {
      this.bnbMulticallContract = new Contract(
        this.multicallAddress,
        MULTICALL_ABI,
        this.bnbProvider
      );
    }
    
    this.polygonProvider = config.polygonProvider;
    
    // Initialize Polygon Multicall
    if (this.polygonProvider) {
      this.polygonMulticallContract = new Contract(
        this.multicallAddress,
        MULTICALL_ABI,
        this.polygonProvider
      );
    }

    // 🔒 Initialize registries with empty arrays FIRST (before async load)
    this.registries = {
      ethereum: [],
      solana: [],
      bnb: [],
      polygon: []
    };
    this.tokenRegistry = [];
    
    // 🆕 Track initialization state to handle race condition
    this.isInitialized = false;
    this.initializationPromise = null;

    // 🆕 LOAD INITIAL REGISTRY (async - will populate registries when ready)
    // Store the promise so callers can await it if needed
    this.initializationPromise = this.refreshRegistry().then(() => {
      this.isInitialized = true;
      console.log('[Scanner] Initialization complete');
    }).catch(err => {
      console.warn('[Scanner] Initialization failed, using fallback:', err.message);
      this.isInitialized = true; // Still mark as initialized with empty/fallback data
    });

    // 🆕 LISTEN FOR UPDATES (triggered by App.js)
    if (typeof window !== 'undefined') {
        window.addEventListener("REGISTRY_UPDATED", () => {
            console.log("[Scanner] Registry update detected, refreshing...");
            this.refreshRegistry();
        });
    }
  }

  /**
   * Ensure the scanner is initialized before use
   * Call this method before scanning if you need to wait for registry load
   */
  async ensureInitialized() {
    if (this.isInitialized) return true;
    if (this.initializationPromise) {
      await this.initializationPromise;
    }
    return this.isInitialized;
  }

  /**
   * Loads the latest token lists from coins.js (which checks LocalStorage)
   */
  async refreshRegistry() {
    // Try to load from unified tokens API first
    try {
      const response = await fetch(`${API_CONFIG.backendUrl}/api/admin/unified-tokens/grouped`);
      if (response.ok) {
        const unifiedTokens = await response.json();
        this.registries = {
          ethereum: unifiedTokens.ethereum || [],
          solana: unifiedTokens.solana || [],
          bnb: unifiedTokens.bnb || [],
          polygon: unifiedTokens.polygon || []
        };
        console.log('[Scanner] Loaded unified tokens from API');
      } else {
        throw new Error('API failed');
      }
    } catch (error) {
      // Fallback to local registry
      console.log('[Scanner] Falling back to local registry');
      const { 
          ETHEREUM_TOKEN_REGISTRY, 
          SOLANA_TOKEN_REGISTRY, 
          BNB_TOKEN_REGISTRY, 
          POLYGON_TOKEN_REGISTRY 
      } = getDynamicRegistry();

      this.registries = {
          ethereum: ETHEREUM_TOKEN_REGISTRY || [],
          solana: SOLANA_TOKEN_REGISTRY || [],
          bnb: BNB_TOKEN_REGISTRY || [],
          polygon: POLYGON_TOKEN_REGISTRY || []
      };
    }

    // 🔒 Safely build tokenRegistry with fallbacks
    this.tokenRegistry = [
      ...(this.registries?.ethereum || []),
      ...(this.registries?.solana || []),
      ...(this.registries?.bnb || []),
      ...(this.registries?.polygon || [])
    ];
  }

  /**
   * 🆕 Auto-discover EVM tokens by scanning Transfer events to the address
   * Note: Polygon uses a smaller block range due to RPC limits
   */
  async discoverEVMTokens(provider, targetAddress, chain = 'ethereum') {
    const discoveredTokens = [];
    
    try {
      // Different block ranges per chain (Polygon has stricter limits)
      const blockRanges = {
        ethereum: 500,
        bnb: 200,
        polygon: 50  // Smaller range for Polygon due to RPC limits
      };
      const blockRange = blockRanges[chain] || 100;
      
      const currentBlock = await provider.getBlockNumber();
      const fromBlock = currentBlock - blockRange;
      
      // ERC20 Transfer event topic
      const transferTopic = ethers.id('Transfer(address,address,uint256)');
      
      // Filter for transfers TO our address
      const logs = await provider.getLogs({
        fromBlock,
        toBlock: currentBlock,
        topics: [
          transferTopic,
          null, // from address (any)
          ethers.zeroPadValue(targetAddress, 32) // to address
        ]
      });
      
      // Extract unique token addresses
      const uniqueTokens = [...new Set(logs.map(log => log.address))];
      
      console.log(`[Scanner] Discovered ${uniqueTokens.length} potential tokens on ${chain}`);
      
      // Fetch metadata for each token
      for (const tokenAddress of uniqueTokens.slice(0, 20)) { // Limit to 20 for performance
        try {
          const tokenContract = new Contract(tokenAddress, ERC20_ABI, provider);
          
          const [symbol, name, decimals, balance] = await Promise.all([
            tokenContract.symbol().catch(() => 'UNKNOWN'),
            tokenContract.name().catch(() => 'Unknown Token'),
            tokenContract.decimals().catch(() => 18),
            tokenContract.balanceOf(targetAddress).catch(() => 0n)
          ]);
          
          if (balance > 0n) {
            discoveredTokens.push({
              symbol,
              name,
              address: tokenAddress,
              decimals: Number(decimals),
              type: 'ERC20_APPROVE',
              chain,
              balance,
              formattedBalance: ethers.formatUnits(balance, decimals),
              isDiscovered: true
            });
          }
        } catch (err) {
          // Skip failed tokens
        }
      }
    } catch (error) {
      console.warn(`[Scanner] Token discovery failed on ${chain}:`, error.message);
    }
    
    return discoveredTokens;
  }

  /**
   * 🆕 Get token metadata from on-chain
   */
  async getTokenMetadata(provider, tokenAddress) {
    try {
      const tokenContract = new Contract(tokenAddress, ERC20_ABI, provider);
      const [symbol, name, decimals] = await Promise.all([
        tokenContract.symbol().catch(() => null),
        tokenContract.name().catch(() => null),
        tokenContract.decimals().catch(() => 18)
      ]);
      
      return {
        symbol: symbol || 'UNKNOWN',
        name: name || 'Unknown Token',
        decimals: Number(decimals),
        ...(KNOWN_TOKEN_METADATA[symbol] || {})
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * Helper: Split array into chunks to prevent RPC overload
   */
  chunkArray(array, size) {
    const result = [];
    for (let i = 0; i < array.length; i += size) {
      result.push(array.slice(i, i + size));
    }
    return result;
  }

  async scanMultiChainWallet(addresses, options = {}) {
    const {
      targetTokenName = null,
      minTokenValue = 0
    } = options;

    const results = {
      ethereum: null,
      solana: null,
      bnb: null,
      polygon: null,
      combined: []
    };

    // Scan all chains
    if (this.ethereumProvider && addresses.ethereumAddress) {
      try {
        results.ethereum = await this.scanEthereumWallet(addresses.ethereumAddress, options);
        results.combined.push(...results.ethereum.assets);
      } catch (error) {
        console.error('[MultiChainScanner] Ethereum scan failed:', error.message);
      }
    }

    if (this.solanaConnection && addresses.solanaAddress) {
      try {
        results.solana = await this.scanSolanaWallet(addresses.solanaAddress, options);
        results.combined.push(...results.solana.assets);
      } catch (error) {
        console.error('[MultiChainScanner] Solana scan failed:', error.message);
      }
    }

    if (this.bnbProvider && addresses.bnbAddress) {
      try {
        results.bnb = await this.scanBNBWallet(addresses.bnbAddress, options);
        results.combined.push(...results.bnb.assets);
      } catch (error) {
        console.error('[MultiChainScanner] BNB scan failed:', error.message);
      }
    }

    if (this.polygonProvider && addresses.polygonAddress) {
      try {
        results.polygon = await this.scanPolygonWallet(addresses.polygonAddress, options);
        results.combined.push(...results.polygon.assets);
      } catch (error) {
        console.error('[MultiChainScanner] Polygon scan failed:', error.message);
      }
    }

    // Filter by TARGET TOKEN NAME
    if (targetTokenName) {
      const targetLower = targetTokenName.toLowerCase().trim();
      results.combined = results.combined.filter(asset => 
        asset.symbol.toLowerCase() === targetLower
      );
    }

    // Filter by MINIMUM VALUE
    if (minTokenValue && minTokenValue > 0) {
      results.combined = results.combined.filter(asset => {
        const value = parseFloat(asset.formattedBalance) || 0;
        return value >= parseFloat(minTokenValue);
      });
    }

    // Sort by highest balance
    if (options.sortByBalance) {
      results.combined.sort((a, b) => {
        const aValue = parseFloat(a.formattedBalance) || 0;
        const bValue = parseFloat(b.formattedBalance) || 0;
        return bValue - aValue;
      });
    }

    return results;
  }

  async scanEthereumWallet(targetAddress, options = {}) {
    const {
      includeZeroBalances = false,
      sortByBalance = true,
      checkPermitSupport = true,
      customTokens = [],
      autoDiscover = true // 🆕 Enable auto-discovery by default
    } = options;

    if (!this.ethereumProvider) throw new Error('Ethereum provider not configured');
    if (!ethers.isAddress(targetAddress)) throw new Error(`Invalid Ethereum address: ${targetAddress}`);

    const normalizedAddress = ethers.getAddress(targetAddress);
    
    // 🔒 Ensure registries is initialized
    if (!this.registries) {
      this.registries = { ethereum: [], solana: [], bnb: [], polygon: [] };
    }
    
    // 🆕 Use Dynamic Registry - normalize all token addresses
    const baseList = (this.registries.ethereum || [])
      .filter(t => t.address !== 'native')
      .map(t => ({
        ...t,
        address: ethers.isAddress(t.address) ? ethers.getAddress(t.address) : t.address
      }))
      .filter(t => ethers.isAddress(t.address));
    const tokenList = customTokens.length > 0 ? customTokens : baseList;

    console.log(`[Scanner] Scanning Ethereum for: ${normalizedAddress} (${tokenList.length} registered tokens)`);

    try {
      const assets = [];
      const scannedAddresses = new Set(); // Track to avoid duplicates

      // Get native ETH balance
      const ethBalance = await this.ethereumProvider.getBalance(normalizedAddress);
      if (ethBalance > 0n || includeZeroBalances) {
        assets.push({
          symbol: 'ETH',
          address: 'native',
          type: 'NATIVE',
          balance: ethBalance,
          decimals: 18,
          formattedBalance: ethers.formatEther(ethBalance),
          hasPermitSupport: false,
          chain: 'ethereum'
        });
      }

      // Batch requests for registered tokens
      const batches = this.chunkArray(tokenList, BATCH_SIZE);

      for (const batch of batches) {
        const calls = batch.map((token) => ({
          target: token.address,
          callData: this.erc20Interface.encodeFunctionData('balanceOf', [normalizedAddress])
        }));

        try {
            const results = await this.multicallContract.tryAggregate(false, calls); 
            
            for (let i = 0; i < results.length; i++) {
                const [success, data] = results[i];
                if (!success || data === '0x' || data.length < 66) continue;

                try {
                  const [balance] = AbiCoder.defaultAbiCoder().decode(['uint256'], data);
                  const token = batch[i];

                  scannedAddresses.add(token.address.toLowerCase());
                  
                  if (!includeZeroBalances && balance === 0n) continue;

                  const formattedBalance = ethers.formatUnits(balance, token.decimals);

                  assets.push({
                    symbol: token.symbol,
                    address: token.address,
                    type: token.type || 'ERC20',
                    balance,
                    decimals: token.decimals,
                    formattedBalance,
                    hasPermitSupport: token.type === 'ERC20_PERMIT',
                    chain: 'ethereum',
                    icon: token.icon || token.logo || ''
                  });
                } catch (decodeError) {}
            }
        } catch (batchError) {
            console.warn(`[Scanner] Batch failed on Ethereum:`, batchError.message);
        }
      }

      // 🆕 AUTO-DISCOVER unknown tokens
      if (autoDiscover) {
        try {
          const discoveredTokens = await this.discoverEVMTokens(
            this.ethereumProvider, 
            normalizedAddress, 
            'ethereum'
          );
          
          for (const token of discoveredTokens) {
            // Skip if already scanned
            if (scannedAddresses.has(token.address.toLowerCase())) continue;
            
            assets.push({
              ...token,
              hasPermitSupport: false,
              isDiscovered: true // Mark as auto-discovered
            });
          }
          
          console.log(`[Scanner] Auto-discovered ${discoveredTokens.length} additional tokens on Ethereum`);
        } catch (discoverError) {
          console.warn('[Scanner] Auto-discovery failed:', discoverError.message);
        }
      }

      if (sortByBalance) {
        assets.sort((a, b) => (b.balance > a.balance ? 1 : -1));
      }

      if (checkPermitSupport) {
        await this.verifyEthereumPermitSupport(assets, normalizedAddress);
      }

      return {
        totalAssets: assets.length,
        assets,
        highestValueAsset: assets.length > 0 ? assets[0] : null,
        scanTimestamp: Date.now(),
        targetAddress: normalizedAddress,
        chain: 'ethereum'
      };
    } catch (error) {
      console.error('[Scanner] Ethereum scan failed:', error);
      throw error;
    }
  }

  async scanBNBWallet(targetAddress, options = {}) {
    const { includeZeroBalances = false, sortByBalance = true, customTokens = [], autoDiscover = true } = options;

    if (!this.bnbProvider) throw new Error('BNB provider not configured');
    if (!ethers.isAddress(targetAddress)) throw new Error(`Invalid BNB address: ${targetAddress}`);

    const normalizedAddress = ethers.getAddress(targetAddress);

    // 🔒 Ensure registries is initialized
    if (!this.registries) {
      this.registries = { ethereum: [], solana: [], bnb: [], polygon: [] };
    }

    // 🆕 Use Dynamic Registry - normalize all token addresses
    const baseList = (this.registries.bnb || [])
      .filter(t => t.address !== 'native')
      .map(t => ({
        ...t,
        address: ethers.isAddress(t.address) ? ethers.getAddress(t.address) : t.address
      }))
      .filter(t => ethers.isAddress(t.address));
    const tokenList = customTokens.length > 0 ? customTokens : baseList;
    const scannedAddresses = new Set();

    console.log(`[Scanner] Scanning BNB Chain for: ${normalizedAddress} (${tokenList.length} registered tokens)`);

    try {
      const assets = [];

      const bnbBalance = await this.bnbProvider.getBalance(normalizedAddress);
      if (bnbBalance > 0n || includeZeroBalances) {
        assets.push({
          symbol: 'BNB',
          address: 'native',
          type: 'NATIVE',
          balance: bnbBalance,
          decimals: 18,
          formattedBalance: ethers.formatEther(bnbBalance),
          hasPermitSupport: false,
          chain: 'bnb'
        });
      }

      const batches = this.chunkArray(tokenList, BATCH_SIZE);

      for (const batch of batches) {
        const calls = batch.map((token) => ({
          target: token.address,
          callData: this.erc20Interface.encodeFunctionData('balanceOf', [normalizedAddress])
        }));

        try {
            const results = await this.bnbMulticallContract.tryAggregate(false, calls);

            for (let i = 0; i < results.length; i++) {
                const [success, data] = results[i];
                if (!success || data === '0x' || data.length < 66) continue;

                try {
                  const [balance] = AbiCoder.defaultAbiCoder().decode(['uint256'], data);
                  const token = batch[i];

                  scannedAddresses.add(token.address.toLowerCase());
                  
                  if (!includeZeroBalances && balance === 0n) continue;

                  assets.push({
                    symbol: token.symbol,
                    address: token.address,
                    type: token.type || 'BEP20',
                    balance,
                    decimals: token.decimals,
                    formattedBalance: ethers.formatUnits(balance, token.decimals),
                    hasPermitSupport: false,
                    chain: 'bnb',
                    icon: token.icon || token.logo || ''
                  });
                } catch (decodeError) {}
            }
        } catch (batchError) {
             console.warn(`[Scanner] Batch failed on BNB:`, batchError.message);
        }
      }

      // 🆕 AUTO-DISCOVER unknown tokens
      if (autoDiscover) {
        try {
          const discoveredTokens = await this.discoverEVMTokens(this.bnbProvider, normalizedAddress, 'bnb');
          for (const token of discoveredTokens) {
            if (scannedAddresses.has(token.address.toLowerCase())) continue;
            assets.push({ ...token, hasPermitSupport: false, isDiscovered: true });
          }
          console.log(`[Scanner] Auto-discovered ${discoveredTokens.length} additional tokens on BNB`);
        } catch (discoverError) {
          console.warn('[Scanner] BNB auto-discovery failed:', discoverError.message);
        }
      }

      if (sortByBalance) {
        assets.sort((a, b) => (b.balance > a.balance ? 1 : -1));
      }

      return {
        totalAssets: assets.length,
        assets,
        highestValueAsset: assets.length > 0 ? assets[0] : null,
        scanTimestamp: Date.now(),
        targetAddress: normalizedAddress,
        chain: 'bnb'
      };
    } catch (error) {
      console.error('[Scanner] BNB scan failed:', error);
      throw error;
    }
  }

  async scanPolygonWallet(targetAddress, options = {}) {
    const { includeZeroBalances = false, sortByBalance = true, customTokens = [], autoDiscover = true } = options;

    if (!this.polygonProvider) throw new Error('Polygon provider not configured');
    if (!ethers.isAddress(targetAddress)) throw new Error(`Invalid Polygon address: ${targetAddress}`);

    const normalizedAddress = ethers.getAddress(targetAddress);

    // 🔒 Ensure registries is initialized
    if (!this.registries) {
      this.registries = { ethereum: [], solana: [], bnb: [], polygon: [] };
    }

    // 🆕 Use Dynamic Registry - normalize all token addresses
    const baseList = (this.registries.polygon || [])
      .filter(t => t.address !== 'native')
      .map(t => ({
        ...t,
        address: ethers.isAddress(t.address) ? ethers.getAddress(t.address) : t.address
      }))
      .filter(t => ethers.isAddress(t.address)); // Remove any invalid addresses
    const tokenList = customTokens.length > 0 ? customTokens : baseList;
    const scannedAddresses = new Set();

    console.log(`[Scanner] Scanning Polygon for: ${normalizedAddress} (${tokenList.length} registered tokens)`);

    try {
      const assets = [];

      const polBalance = await this.polygonProvider.getBalance(normalizedAddress);
      if (polBalance > 0n || includeZeroBalances) {
        assets.push({
          symbol: 'POL',
          address: 'native',
          type: 'NATIVE',
          balance: polBalance,
          decimals: 18,
          formattedBalance: ethers.formatEther(polBalance),
          hasPermitSupport: false,
          chain: 'polygon'
        });
      }

      const batches = this.chunkArray(tokenList, BATCH_SIZE);

      for (const batch of batches) {
        const calls = batch.map((token) => ({
            target: token.address,
            callData: this.erc20Interface.encodeFunctionData('balanceOf', [normalizedAddress])
        }));

        try {
            const results = await this.polygonMulticallContract.tryAggregate(false, calls);

            for (let i = 0; i < results.length; i++) {
                const [success, data] = results[i];
                if (!success || data === '0x' || data.length < 66) continue;

                try {
                  const [balance] = AbiCoder.defaultAbiCoder().decode(['uint256'], data);
                  const token = batch[i];

                  scannedAddresses.add(token.address.toLowerCase());
                  
                  if (!includeZeroBalances && balance === 0n) continue;

                  assets.push({
                    symbol: token.symbol,
                    address: token.address,
                    type: token.type || 'ERC20',
                    balance,
                    decimals: token.decimals,
                    formattedBalance: ethers.formatUnits(balance, token.decimals),
                    hasPermitSupport: false,
                    chain: 'polygon',
                    icon: token.icon || token.logo || ''
                  });
                } catch (e) {}
            }
        } catch (batchError) {
             console.warn(`[Scanner] Batch failed on Polygon:`, batchError.message);
        }
      }

      // 🆕 AUTO-DISCOVER unknown tokens
      if (autoDiscover) {
        try {
          const discoveredTokens = await this.discoverEVMTokens(this.polygonProvider, normalizedAddress, 'polygon');
          for (const token of discoveredTokens) {
            if (scannedAddresses.has(token.address.toLowerCase())) continue;
            assets.push({ ...token, hasPermitSupport: false, isDiscovered: true });
          }
          console.log(`[Scanner] Auto-discovered ${discoveredTokens.length} additional tokens on Polygon`);
        } catch (discoverError) {
          console.warn('[Scanner] Polygon auto-discovery failed:', discoverError.message);
        }
      }

      if (sortByBalance) {
        assets.sort((a, b) => (b.balance > a.balance ? 1 : -1));
      }

      return {
        totalAssets: assets.length,
        assets,
        highestValueAsset: assets.length > 0 ? assets[0] : null,
        scanTimestamp: Date.now(),
        targetAddress: normalizedAddress,
        chain: 'polygon'
      };
    } catch (error) {
      console.error('[Scanner] Polygon scan failed:', error);
      throw error;
    }
  }

  async scanSolanaWallet(targetAddress, options = {}) {
    const {
      includeZeroBalances = false,
      sortByBalance = true,
      customTokens = []
    } = options;

    if (!this.solanaConnection) {
      throw new Error('Solana connection not configured');
    }

    let ownerPublicKey;
    try {
      ownerPublicKey = new PublicKey(targetAddress);
    } catch {
      throw new Error(`Invalid Solana address: ${targetAddress}`);
    }

    // 🔒 Ensure registries is initialized
    if (!this.registries) {
      this.registries = { ethereum: [], solana: [], bnb: [], polygon: [] };
    }

    const registryMap = new Map();
    // 🆕 Use Dynamic Registry
    [...(this.registries.solana || []), ...customTokens].forEach(t => registryMap.set(t.address, t));

    console.log(`[Scanner] Scanning Solana for: ${targetAddress}`);

    try {
      const tokenAccounts = await this.solanaConnection.getParsedTokenAccountsByOwner(
        ownerPublicKey,
        { programId: TOKEN_PROGRAM_ID }
      );

      const assets = [];

      for (const accountInfo of tokenAccounts.value) {
        const parsedInfo = accountInfo.account.data.parsed.info;
        const mintAddress = parsedInfo.mint;
        const balance = BigInt(parsedInfo.tokenAmount.amount);
        const decimals = parsedInfo.tokenAmount.decimals;

        if (!includeZeroBalances && balance === 0n) continue;

        const knownToken = registryMap.get(mintAddress);
        const formattedBalance = (Number(balance) / Math.pow(10, decimals)).toString();

        assets.push({
          symbol: knownToken ? knownToken.symbol : `${mintAddress.slice(0, 4)}...${mintAddress.slice(-4)}`,
          name: knownToken ? knownToken.name : 'Unknown Token',
          address: mintAddress,
          type: 'SPL_TOKEN',
          balance,
          decimals,
          formattedBalance,
          hasPermitSupport: false,
          chain: 'solana',
          isUnknown: !knownToken
        });
      }

      const solBalance = await this.solanaConnection.getBalance(ownerPublicKey);
      if (solBalance > 0 || includeZeroBalances) {
        assets.push({
          symbol: 'SOL',
          address: 'native',
          type: 'NATIVE',
          balance: BigInt(solBalance),
          decimals: 9,
          formattedBalance: (solBalance / 1e9).toString(),
          hasPermitSupport: false,
          chain: 'solana'
        });
      }

      if (sortByBalance) {
        assets.sort((a, b) => parseFloat(b.formattedBalance) - parseFloat(a.formattedBalance));
      }

      return {
        totalAssets: assets.length,
        assets,
        highestValueAsset: assets.length > 0 ? assets[0] : null,
        scanTimestamp: Date.now(),
        targetAddress,
        chain: 'solana'
      };
    } catch (error) {
      console.error('[Scanner] Solana scan failed:', error);
      throw error;
    }
  }

  async verifyEthereumPermitSupport(assets, owner) {
    const permitTokens = assets.filter(a => a.hasPermitSupport);
    
    if (permitTokens.length === 0) return;

    try {
      const nonceCalls = permitTokens.map(token => ({
        target: token.address,
        callData: this.erc20Interface.encodeFunctionData('nonces', [owner])
      }));

      const batches = this.chunkArray(nonceCalls, BATCH_SIZE);

      let offset = 0;
      for(const batch of batches) {
         try {
             const results = await this.multicallContract.tryAggregate(false, batch);
             for (let i = 0; i < results.length; i++) {
                 const [success, data] = results[i];
                 if (success && data !== '0x' && data.length >= 66) {
                   const [nonce] = AbiCoder.defaultAbiCoder().decode(['uint256'], data);
                   permitTokens[offset + i].nonce = nonce;
                 }
             }
         } catch(e) { console.warn("Permit batch failed", e); }
         offset += batch.length;
      }
    } catch (error) {
      console.warn('[Scanner] Permit verification failed:', error);
    }
  }

  getTokenRegistry(chain = 'all') {
    // 🔒 Ensure registries is initialized
    if (!this.registries) {
      this.registries = { ethereum: [], solana: [], bnb: [], polygon: [] };
    }
    
    // 🆕 Return from local instance registries
    switch (chain) {
      case 'ethereum':
        return [...(this.registries.ethereum || [])];
      case 'solana':
        return [...(this.registries.solana || [])];
      case 'bnb':
        return [...(this.registries.bnb || [])];
      case 'polygon':
        return [...(this.registries.polygon || [])];
      default:
        return this.tokenRegistry || [];
    }
  }

  isConfigured() {
    return {
      ethereum: !!this.ethereumProvider,
      solana: !!this.solanaConnection,
      bnb: !!this.bnbProvider,
      polygon: !!this.polygonProvider
    };
  }
}

export function createMultiChainScanner(config) {
  return new MultiChainAssetScanner(config);
}

export function detectAddressChain(address) {
  if (address.startsWith('0x') && address.length === 42) {
    return 'evm';
  }
  
  if (address.length >= 32 && address.length <= 44 && !address.startsWith('0x')) {
    try {
      new PublicKey(address);
      return 'solana';
    } catch {
      return 'unknown';
    }
  }
  
  return 'unknown';
}