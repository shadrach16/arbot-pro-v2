// src/components/TokenSelectorModal.jsx
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Search, X, RefreshCw, TrendingUp, Star, Loader2, AlertCircle, WalletMinimal } from 'lucide-react';
import { useNetworkManager } from '../context/NetworkContext';
import { API_CONFIG } from '../config/config';

// --- CONFIGURATION ---
const CACHE_KEY = 'token_prices_cache';
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes
const FAVORITES_KEY = 'favorite_tokens';

/**
 * Custom Hook: Fetch Token Prices from CoinGecko
 * Implements caching to avoid rate limits
 */
const useTokenPrices = (isOpen) => {
  const [prices, setPrices] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetchTime, setLastFetchTime] = useState(0);

  const fetchPrices = useCallback(async (forceRefresh = false) => {
    // Don't fetch if modal is closed
    if (!isOpen && !forceRefresh) return;

    // Check cache first
    if (!forceRefresh) {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        try {
          const { data, timestamp } = JSON.parse(cached);
          const age = Date.now() - timestamp;
          
          // Use cache if less than 10 minutes old
          if (age < CACHE_DURATION) {
            console.log(`[TokenPrices] Using cached prices (${Math.floor(age / 1000)}s old)`);
            setPrices(data);
            setLastFetchTime(timestamp);
            return;
          }
        } catch (e) {
          console.error('[TokenPrices] Cache parse error:', e);
        }
      }
    }

    setIsLoading(true);
    setError(null);

    try {
      console.log('[TokenPrices] Fetching prices from backend proxy...');
      
      // Use backend proxy to avoid CORS and rate limiting issues
      const response = await fetch(`${API_CONFIG.backendUrl}/api/admin/prices`);

      if (!response.ok) {
        throw new Error(`Price API error: ${response.status}`);
      }

      const data = await response.json();
      
      // Handle both array format (from backend) and object format
      const priceMap = {};
      if (Array.isArray(data)) {
        data.forEach(coin => {
          const symbol = coin.symbol.toUpperCase();
          priceMap[symbol] = {
            price: parseFloat(coin.current_price),
            change24h: coin.price_change_percentage_24h || 0,
            marketCap: coin.market_cap || 0,
          };
        });
      }

      // Add manual fallbacks for stablecoins
      priceMap['USDT'] = priceMap['USDT'] || { price: 1.00, change24h: 0 };
      priceMap['USDC'] = priceMap['USDC'] || { price: 1.00, change24h: 0 };
      priceMap['DAI'] = priceMap['DAI'] || { price: 1.00, change24h: 0 };
      priceMap['BUSD'] = priceMap['BUSD'] || { price: 1.00, change24h: 0 };
      
      // Wrapped tokens should match native
      if (priceMap['ETH']) priceMap['WETH'] = priceMap['ETH'];
      if (priceMap['BNB']) priceMap['WBNB'] = priceMap['BNB'];
      if (priceMap['MATIC']) priceMap['WMATIC'] = priceMap['MATIC'];

      // Save to cache
      const cacheData = {
        data: priceMap,
        timestamp: Date.now()
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
      
      setPrices(priceMap);
      setLastFetchTime(Date.now());
      console.log(`[TokenPrices] Fetched ${Object.keys(priceMap).length} token prices`);

    } catch (err) {
      console.error('[TokenPrices] Fetch failed:', err);
      setError(err.message);
      
      // Try to use stale cache on error
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        try {
          const { data } = JSON.parse(cached);
          setPrices(data);
          console.log('[TokenPrices] Using stale cache due to error');
        } catch (e) {}
      }
    } finally {
      setIsLoading(false);
    }
  }, [isOpen]);

  // Fetch on mount if modal is open
  useEffect(() => {
    if (isOpen) {
      fetchPrices();
    }
  }, [isOpen, fetchPrices]);

  return { 
    prices, 
    isLoading, 
    error,
    refetch: () => fetchPrices(true),
    lastFetchTime 
  };
};

/**
 * Helper: Check if string is a valid contract address
 */
const isValidAddress = (address) => {
  // EVM address (0x...)
  if (/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return 'evm';
  }
  // Solana address (base58, typically 32-44 chars)
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) {
    return 'solana';
  }
  return null;
};

/**
 * Custom Hook: Fetch Token by Contract Address
 */
const useCustomToken = (searchText, activeNetwork) => {
  const [customToken, setCustomToken] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const addressType = isValidAddress(searchText);
    
    // Reset if not a valid address
    if (!addressType) {
      setCustomToken(null);
      setError(null);
      return;
    }

    // Check network compatibility
    if (addressType === 'solana' && activeNetwork !== 'solana') {
      setError('This appears to be a Solana address. Switch to Solana network.');
      setCustomToken(null);
      return;
    }
    if (addressType === 'evm' && activeNetwork === 'solana') {
      setError('This appears to be an EVM address. Switch to Ethereum, BNB, or Polygon.');
      setCustomToken(null);
      return;
    }

    const fetchTokenInfo = async () => {
      setIsLoading(true);
      setError(null);
      setCustomToken(null);

      try {
        if (addressType === 'evm') {
          // Fetch EVM token info from CoinGecko
          const chainMap = {
            ethereum: 'ethereum',
            bnb: 'binance-smart-chain',
            polygon: 'polygon-pos'
          };
          const platform = chainMap[activeNetwork] || 'ethereum';
          
          const response = await fetch(
            `https://api.coingecko.com/api/v3/coins/${platform}/contract/${searchText.toLowerCase()}`
          );
          
          if (!response.ok) {
            if (response.status === 404) {
              throw new Error('Token not found. Verify the contract address.');
            }
            throw new Error('Failed to fetch token info');
          }
          
          const data = await response.json();
          
          setCustomToken({
            id: `custom-${searchText}`,
            symbol: data.symbol?.toUpperCase() || 'UNKNOWN',
            name: data.name || 'Unknown Token',
            address: searchText,
            icon: data.image?.small || 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/generic.svg',
            network: activeNetwork,
            decimals: data.detail_platforms?.[platform]?.decimal_place || 18,
            isCustom: true,
            coingeckoId: data.id
          });
          
        } else if (addressType === 'solana') {
          // For Solana, use a simpler approach - just validate format
          // Full Solana token metadata fetching would require @solana/web3.js
          setCustomToken({
            id: `custom-${searchText}`,
            symbol: 'TOKEN',
            name: `Token (${searchText.slice(0, 6)}...${searchText.slice(-4)})`,
            address: searchText,
            icon: 'https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/generic.svg',
            network: 'solana',
            decimals: 9,
            isCustom: true
          });
        }
      } catch (err) {
        console.error('[CustomToken] Fetch failed:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    // Debounce the fetch
    const timeoutId = setTimeout(fetchTokenInfo, 500);
    return () => clearTimeout(timeoutId);
    
  }, [searchText, activeNetwork]);

  return { customToken, isLoading, error };
};

/**
 * Token Selector Modal Component
 * 
 * Features:
 * - Live price data from CoinGecko
 * - Search by symbol or name
 * - Filter by current network
 * - Common tokens quick select
 * - Favorite tokens (saved to localStorage)
 * - Price change indicators
 * - Smooth animations
 */
const TokenSelectorModal = ({ isOpen, onClose, onSelect, tokenList = [] }) => {
  const { activeNetwork } = useNetworkManager();
  const [searchText, setSearchText] = useState('');
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  
  // Fetch prices
  const { prices, isLoading: isPriceLoading, refetch: refetchPrices, lastFetchTime } = useTokenPrices(isOpen);
  
  // Fetch custom token by address
  const { 
    customToken, 
    isLoading: isCustomTokenLoading, 
    error: customTokenError 
  } = useCustomToken(searchText, activeNetwork);

  /**
   * Filter tokens by search text
   */
  const filteredTokens = useMemo(() => {
    if (!searchText) {
      // No search: show tokens for current network
      return tokenList.filter(token => 
        !token.network || token.network === activeNetwork
      );
    }
    
    const lowerSearch = searchText.toLowerCase();
    return tokenList.filter(token => {
      const matchesSearch = 
        token.symbol.toLowerCase().includes(lowerSearch) ||
        token.name.toLowerCase().includes(lowerSearch) ||
        token.address?.toLowerCase() === lowerSearch;
      
      const matchesNetwork = !token.network || token.network === activeNetwork;
      
      return matchesSearch && matchesNetwork;
    });
  }, [tokenList, searchText, activeNetwork]);

  /**
   * Common tokens for quick selection
   */
  const commonTokens = useMemo(() => {
    return tokenList
      .filter(token => token.isCommon && (!token.network || token.network === activeNetwork))
      .slice(0, 7);
  }, [tokenList, activeNetwork]);

  /**
   * Favorite tokens
   */
  const favoriteTokens = useMemo(() => {
    return tokenList.filter(token => 
      favorites.includes(token.id || token.symbol) &&
      (!token.network || token.network === activeNetwork)
    );
  }, [tokenList, favorites, activeNetwork]);

  /**
   * Toggle favorite status
   */
  const toggleFavorite = useCallback((token) => {
    const tokenId = token.id || token.symbol;
    const newFavorites = favorites.includes(tokenId)
      ? favorites.filter(id => id !== tokenId)
      : [...favorites, tokenId];
    
    setFavorites(newFavorites);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
  }, [favorites]);

  /**
   * Handle token selection
   */
  const handleSelectToken = useCallback((token) => {
    onSelect(token);
    onClose();
    setSearchText(''); // Reset search
  }, [onSelect, onClose]);

  /**
   * Get price data for token
   */
  const getTokenPrice = useCallback((token) => {
    const priceData = prices[token.symbol];
    if (!priceData) {
      // Fallback to token's default price if available
      return token.price ? { price: token.price, change24h: 0 } : null;
    }
    return priceData;
  }, [prices]);

  /**
   * Format price with appropriate decimals
   */
  const formatPrice = (price) => {
    if (!price) return '-';
    if (price >= 1) return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (price >= 0.01) return `$${price.toFixed(4)}`;
    return `$${price.toFixed(6)}`;
  };

  /**
   * Format time since last update
   */
  const getLastUpdateText = () => {
    if (!lastFetchTime) return '';
    const seconds = Math.floor((Date.now() - lastFetchTime) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m ago`;
  };

  /**
   * Render token row
   */
  const TokenRow = ({ token }) => {
    const priceData = getTokenPrice(token);
    const isFavorite = favorites.includes(token.id || token.symbol);

    return (
      <div
        className="group flex items-center justify-between p-3 mx-2 hover:bg-[#2c2c35] rounded-xl cursor-pointer transition-all mb-1"
      >
        {/* Left: Icon + Info */}
        <div 
          className="flex items-center gap-4 flex-1"
          onClick={() => handleSelectToken(token)}
        >
          <img 
            src={token.icon} 
            alt={token.symbol} 
            onError={(e) => {
              e.target.onerror = null; 
              e.target.src = "https://cdn.sushi.com/image/upload/f_auto,c_limit,w_48/d_unknown.png/native-currency/ethereum.svg";
            }}
            className="w-10 h-10 rounded-full border border-[#383241] object-cover" 
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold text-base text-white">{token.symbol}</span>
              {token.isAirdrop && (
                <span className="text-[9px] font-bold text-[#7645D9] bg-[#7645D9]/10 px-1.5 py-0.5 rounded uppercase flex items-center gap-0.5 animate-pulse">
                  🎁 Airdrop
                </span>
              )}
              {token.isDiscovered && !token.isAirdrop && (
                <span className="text-[9px] font-bold text-[#9945FF] bg-[#9945FF]/10 px-1.5 py-0.5 rounded uppercase flex items-center gap-0.5">
                  <WalletMinimal size={8} /> In Wallet
                </span>
              )}
              {token.isCommon && !token.isDiscovered && !token.isAirdrop && (
                <span className="text-[9px] font-bold text-[#1fc7d4] bg-[#1fc7d4]/10 px-1.5 py-0.5 rounded uppercase">
                  Popular
                </span>
              )}
            </div>
            <span className="text-sm text-gray-500 group-hover:text-gray-300 transition-colors">
              {token.name}
              {token.balance > 0 && (
                <span className="text-[#1fc7d4] ml-2">
                  ({token.balance.toLocaleString(undefined, { maximumFractionDigits: 4 })})
                </span>
              )}
            </span>
          </div>
        </div>
        
        {/* Right: Price + Favorite */}
        <div className="flex items-center gap-3">
          {/* Price Info */}
          {priceData && (
            <div className="text-right">
              <div className="text-white font-medium text-sm">
                {formatPrice(priceData.price)}
              </div>
              {priceData.change24h !== undefined && (
                <div className={`text-xs font-bold flex items-center gap-1 ${
                  priceData.change24h >= 0 ? 'text-[#31d0aa]' : 'text-[#ed4b9e]'
                }`}>
                  <TrendingUp size={10} className={priceData.change24h < 0 ? 'rotate-180' : ''} />
                  {Math.abs(priceData.change24h).toFixed(2)}%
                </div>
              )}
            </div>
          )}
          
          {/* Favorite Star */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(token);
            }}
            className="p-2 hover:bg-[#383241] rounded-lg transition-colors"
          >
            <Star 
              size={16} 
              className={`${isFavorite ? 'fill-[#ffb237] text-[#ffb237]' : 'text-gray-600'} transition-colors`}
            />
          </button>
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-[#1e1e24] w-full max-w-lg rounded-3xl shadow-2xl flex flex-col h-[85vh] md:h-auto md:max-h-[650px] relative border border-[#2c2c35] overflow-hidden">
        
        {/* Header */}
        <div className="p-6 pb-4 border-b border-[#2c2c35]">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                Select a token
                {isPriceLoading && <RefreshCw size={14} className="animate-spin text-[#1fc7d4]" />}
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                Search or select from the list below
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* Refresh Button */}
              {lastFetchTime > 0 && (
                <button
                  onClick={refetchPrices}
                  disabled={isPriceLoading}
                  className="p-2 rounded-full hover:bg-[#2c2c35] transition-colors text-gray-400 hover:text-white disabled:opacity-50"
                  title="Refresh prices"
                >
                  <RefreshCw size={16} className={isPriceLoading ? 'animate-spin' : ''} />
                </button>
              )}
              
              {/* Close Button */}
              <button 
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[#2c2c35] transition-colors text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Last Update Time */}
          {lastFetchTime > 0 && (
            <div className="text-[10px] text-gray-500 font-medium mb-3">
              Prices updated {getLastUpdateText()}
            </div>
          )}

          {/* Search Input */}
          <div className="relative group">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-[#1fc7d4] transition-colors" />
            <input
              type="text"
              placeholder="Search name or paste address"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full bg-[#121212] text-white rounded-2xl py-4 pl-12 pr-4 outline-none border border-[#2c2c35] focus:border-[#1fc7d4] transition-all placeholder:text-gray-600 font-medium"
              autoFocus
            />
          </div>

          {/* Common Tokens */}
          {!searchText && commonTokens.length > 0 ? (
            <div className="flex flex-wrap gap-2 mt-4">
              {commonTokens.map((token) => (
                <button
                  key={token.id || token.symbol}
                  onClick={() => handleSelectToken(token)}
                  className="flex items-center gap-2 bg-[#27262c] hover:bg-[#353545] border border-[#383241] hover:border-[#1fc7d4] rounded-xl px-3 py-1.5 text-sm font-medium transition-all text-gray-200"
                >
                  <img 
                    src={token.icon} 
                    alt={token.symbol} 
                    className="w-5 h-5 rounded-full"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/generic.svg";
                    }}
                  />
                  {token.symbol}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Token List */}
        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
          {/* Custom Token by Address Section */}
          {searchText && isValidAddress(searchText) && (
            <div className="mb-4">
              <div className="px-4 py-2 text-xs font-bold text-[#1fc7d4] uppercase tracking-wider flex items-center gap-2">
                <Search size={12} />
                Token by Address
              </div>
              
              {isCustomTokenLoading && (
                <div className="flex items-center gap-3 p-4 mx-2 bg-[#2c2c35]/50 rounded-xl">
                  <Loader2 size={20} className="animate-spin text-[#1fc7d4]" />
                  <span className="text-gray-400 text-sm">Fetching token info...</span>
                </div>
              )}
              
              {customTokenError && (
                <div className="flex items-center gap-3 p-4 mx-2 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <AlertCircle size={18} className="text-red-400" />
                  <span className="text-red-400 text-sm">{customTokenError}</span>
                </div>
              )}
              
              {customToken && !isCustomTokenLoading && (
                <div className="mb-2">
                  <TokenRow token={customToken} />
                  {customToken.isCustom && (
                    <p className="px-4 text-[10px] text-gray-500 mt-1">
                      ⚠️ Custom token detected. Always verify the contract address.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Favorites Section */}
          {!searchText && favoriteTokens.length > 0 ? (
            <div className="mb-4">
              <div className="px-4 py-2 text-xs font-bold text-[#ffb237] uppercase tracking-wider flex items-center gap-2">
                <Star size={12} className="fill-[#ffb237]" />
                Favorites
              </div>
              {favoriteTokens.map((token) => (
                <TokenRow key={token.id || token.symbol} token={token} />
              ))}
            </div>
          ) : null}

          {/* All Tokens Section */}
          <div>
            {!searchText && (
              <div className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
                {favoriteTokens.length > 0 ? 'All Tokens' : 'Popular Tokens'}
              </div>
            )}

            {filteredTokens.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                {searchText 
                  ? `No tokens found matching "${searchText}"`
                  : 'No tokens available for this network'
                }
              </div>
            ) : (
              filteredTokens.map((token) => (
                <TokenRow key={token.id || token.symbol} token={token} />
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#2c2c35] bg-[#1e1e24]">
          <p className="text-[10px] text-center text-gray-600 font-medium">
            Showing tokens for <span className="text-[#1fc7d4] font-bold uppercase">{activeNetwork}</span> network
          </p>
        </div>
      </div>

      {/* Custom Scrollbar Styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #383241;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #4a4458;
        }
      `}</style>
    </div>
  );
};

export default TokenSelectorModal;