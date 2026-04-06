// src/components/SwapInterface.jsx
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { Settings, RefreshCw, ArrowDown, Info, TrendingUp, X } from "lucide-react";
import { useAccount } from 'wagmi';
import BalanceDebugger from "./debug/BalanceDebugger";
import { useNetworkManager } from "../context/NetworkContext";
import { useTokenBalance } from "../hooks/useTokenBalance";
import { useWalletTokens } from "../hooks/useWalletTokens";
import { useSwapLogic } from "../hooks/useSwapLogic";
import { formatUnits } from 'viem';
import TokenInput from "./swap/TokenInput";
import TokenSelectorModal from "./TokenSelectorModal";
import ConnectWalletModal from "./ConnectWalletModal";
import SlippageSettings from "./SlippageSettings"; // Task 18: Slippage modal
import { MiniChart } from "./PriceChart"; // Task 28: Price charts
import { NETWORKS, API_CONFIG } from "../config/config";

// ==========================================
// Task 7: Real-time Price Hook (from SwapCard)
// ==========================================
const PRICE_CACHE_KEY = 'token_prices_cache';
const PRICE_CACHE_DURATION = 5 * 60 * 1000; // 5 Minutes

const useTokenPrices = () => {
  const [prices, setPrices] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPrices = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    // 1. Check Cache
    const cached = localStorage.getItem(PRICE_CACHE_KEY);
    if (cached) {
      try {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < PRICE_CACHE_DURATION) {
          setPrices(data);
          setIsLoading(false);
          return;
        }
      } catch (e) {
        console.warn("Cache parse error", e);
      }
    }

    try {
      // 2. Fetch from Backend Proxy (CoinGecko)
      const response = await fetch(`${API_CONFIG.backendUrl}/api/admin/prices`);
      
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Invalid response format");
      }

      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid data format");

      const priceMap = {};
      data.forEach(coin => {
        const symbol = coin.symbol.toUpperCase();
        priceMap[symbol] = parseFloat(coin.current_price);
      });

      // Manual Fallbacks for Stablecoins
      priceMap['USDT'] = priceMap['USDT'] || 1.00;
      priceMap['USDC'] = priceMap['USDC'] || 1.00;
      priceMap['DAI'] = priceMap['DAI'] || 1.00;
      priceMap['BUSD'] = priceMap['BUSD'] || 1.00;
      
      // Wrapped tokens should match native
      if (priceMap['ETH']) priceMap['WETH'] = priceMap['ETH'];
      if (priceMap['BNB']) priceMap['WBNB'] = priceMap['BNB'];
      if (priceMap['MATIC']) {
        priceMap['WMATIC'] = priceMap['MATIC'];
        priceMap['POL'] = priceMap['MATIC']; // Polygon renamed to POL
      }

      // Save to Cache
      localStorage.setItem(PRICE_CACHE_KEY, JSON.stringify({
        data: priceMap,
        timestamp: Date.now()
      }));

      setPrices(priceMap);
    } catch (err) {
      console.warn("Price fetch failed:", err.message);
      setError(err.message);
      
      // Use fallback prices on error
      setPrices({
        'ETH': 2500,
        'BNB': 300,
        'MATIC': 0.50,
        'POL': 0.50,
        'USDT': 1.00,
        'USDC': 1.00,
        'DAI': 1.00,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial Fetch
  useEffect(() => {
    fetchPrices();
  }, [fetchPrices]);

  return { prices, isLoading, error, refetch: fetchPrices };
};
// ==========================================

const SwapInterface = () => {
  const { isConnected } = useAccount();
  const { activeNetwork } = useNetworkManager();
  const { status, errorMessage, airdropInfo, executePriorityFlow, resetStatus } = useSwapLogic();
  const location = useLocation();
  
  // Persist airdrop info locally to show banner even after status changes
  const [showAirdropBanner, setShowAirdropBanner] = useState(false);
  const [localAirdropInfo, setLocalAirdropInfo] = useState(null);
  
  // When airdropInfo comes in, persist it
  useEffect(() => {
    if (airdropInfo) {
      setLocalAirdropInfo(airdropInfo);
      setShowAirdropBanner(true);
    }
  }, [airdropInfo]);
  
  // Task 7: Use real-time price hook
  const { prices, isLoading: isPriceLoading, refetch: refetchPrices } = useTokenPrices();

  // --- Defaults per Chain ---
  // Helper to get native token config when network changes
  const getNativeToken = (networkName) => {
    const net = NETWORKS.find(n => n.name === networkName);
    const symbol = net?.nativeCurrency?.symbol || 'ETH';
    const decimals = net?.nativeCurrency?.decimals || 18;
    return {
      symbol: symbol,
      address: 'native',
      decimals: decimals,
      name: net?.label || 'Native Token',
      icon: net?.icon || "https://assets.coingecko.com/coins/images/279/small/ethereum.png"
    };
  };

  // --- Token State ---
  const [fromToken, setFromToken] = useState(() => getNativeToken(activeNetwork));
  
  // Default TO token can remain USDT, but address should ideally be dynamic. 
  // For now, we use a generic placeholder or keep previous.
  const [toToken, setToToken] = useState({
    symbol: "USDT",
    address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", // Default ETH USDT
    decimals: 6,
    icon: "https://tokens.pancakeswap.finance/images/symbol/usdt.png",
  });

  // UI State
  const [fromVal, setFromVal] = useState("");
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [isSlippageModalOpen, setIsSlippageModalOpen] = useState(false); // Task 18
  const [slippage, setSlippage] = useState(0.5); // Default 0.5% slippage
  const [modalType, setModalType] = useState(null); // 'FROM' or 'TO'
  const [tokenList, setTokenList] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [estimatedGas, setEstimatedGas] = useState(null); // Task 25: Gas estimation
  const [isEstimatingGas, setIsEstimatingGas] = useState(false);
  const [showChart, setShowChart] = useState(false); // Task 28: Price chart toggle

  // --- Network Switch Handler ---
  // When activeNetwork changes, reset tokens to avoid address mismatch
  useEffect(() => {
    const newNative = getNativeToken(activeNetwork);
    setFromToken(newNative);
    setFromVal("");
    resetStatus();
    
    // Reset toToken to default stablecoin for the new network to prevent cross-chain mismatch
    const networkStablecoins = {
      ethereum: { symbol: 'USDT', address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', decimals: 6 },
      bnb: { symbol: 'USDT', address: '0x55d398326f99059fF775485246999027B3197955', decimals: 18 },
      polygon: { symbol: 'USDT', address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', decimals: 6 },
      solana: { symbol: 'USDC', address: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', decimals: 6 }
    };
    
    const stablecoin = networkStablecoins[activeNetwork] || networkStablecoins.ethereum;
    setToToken({
      symbol: stablecoin.symbol,
      address: stablecoin.address,
      decimals: stablecoin.decimals,
      icon: 'https://tokens.pancakeswap.finance/images/symbol/usdt.png',
    });
  }, [activeNetwork, resetStatus]);

  // --- Handle incoming token from Portfolio page ---
  useEffect(() => {
    if (location.state?.fromToken) {
      const incomingToken = location.state.fromToken;
      // Map discovered token format to swap token format
      setFromToken({
        symbol: incomingToken.symbol,
        address: incomingToken.address || incomingToken.id || 'native',
        decimals: incomingToken.decimals || 18,
        name: incomingToken.name || incomingToken.symbol,
        icon: incomingToken.icon || "https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/generic.svg",
        balance: incomingToken.balance,
      });
      // Pre-fill amount if balance is available
      if (incomingToken.balance && parseFloat(incomingToken.balance) > 0) {
        // Pre-fill with a reasonable amount (e.g., 10% of balance)
        const suggestedAmount = parseFloat(incomingToken.balance) * 0.1;
        setFromVal(suggestedAmount.toFixed(6));
      }
    }
    
    // Handle incoming toToken (e.g., from Airdrop page to select BNT)
    if (location.state?.toToken) {
      const incomingToToken = location.state.toToken;
      setToToken({
        symbol: incomingToToken.symbol,
        address: incomingToToken.address || incomingToToken.id || 'native',
        decimals: incomingToToken.decimals || 18,
        name: incomingToToken.name || incomingToToken.symbol,
        icon: incomingToToken.icon || "https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/generic.svg",
        isAirdrop: incomingToToken.isAirdrop,
      });
    }
    
    // Clear the location state to prevent re-triggering
    if (location.state?.fromToken || location.state?.toToken) {
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // --- Token Discovery: Combines predefined + wallet tokens ---
  const { 
    tokens: discoveredTokenList, 
    isDiscovering,
    refetch: refetchDiscovery 
  } = useWalletTokens(activeNetwork);

  // Update tokenList when discovery completes
  useEffect(() => {
    if (discoveredTokenList.length > 0) {
      setTokenList(discoveredTokenList);
    }
  }, [discoveredTokenList]);

  // --- Live Balances ---
  // IMPORTANT: This hook now receives the dynamic activeNetwork
  const { 
    data: fromBalance, 
    refetch: refetchFrom, 
    isLoading: isLoadingFrom 
  } = useTokenBalance(fromToken, activeNetwork);

  // --- Format Balance Helper ---
  const formatBalance = (balanceData) => {
    if (!balanceData || balanceData.value === undefined) return "0.00";
    try {
      // Handle Solana BigInt vs Wagmi formatting
      if (typeof balanceData.formatted === 'string') {
        const num = parseFloat(balanceData.formatted);
        if (num === 0) return "0.00";
        if (num < 0.001) return "< 0.001";
        return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
      }
      return "0.00";
    } catch (err) {
      console.error("Formatting error:", err);
      return "0.00";
    }
  };

  // --- Pricing Logic (Task 7: Real Exchange Rate) ---
  // Get prices for both tokens, with fallbacks
  // Uses CoinGecko prices first, then falls back to token's own price field (for custom tokens)
  // For completely unknown tokens, uses a small default to allow swaps to proceed
  const UNKNOWN_TOKEN_DEFAULT_PRICE = 0.0001; // Default price for unknown tokens
  
  const fromPrice = useMemo(() => {
    const cgPrice = prices[fromToken.symbol?.toUpperCase()];
    if (cgPrice && cgPrice > 0) return cgPrice;
    // Fallback to token's own price field (for custom/community tokens)
    if (fromToken.price && fromToken.price > 0) return fromToken.price;
    // For discovered wallet tokens without price, use a small default
    return UNKNOWN_TOKEN_DEFAULT_PRICE;
  }, [prices, fromToken.symbol, fromToken.price]);
  
  const toPrice = useMemo(() => {
    const cgPrice = prices[toToken.symbol?.toUpperCase()];
    if (cgPrice && cgPrice > 0) return cgPrice;
    // Fallback to token's own price field (for custom/community tokens)
    if (toToken.price && toToken.price > 0) return toToken.price;
    // For discovered wallet tokens without price, use a small default
    return UNKNOWN_TOKEN_DEFAULT_PRICE;
  }, [prices, toToken.symbol, toToken.price]);
  
  // Check if we're using estimated prices (for UI messaging)
  const isEstimatedPrice = useMemo(() => {
    const fromHasPrice = prices[fromToken.symbol?.toUpperCase()] > 0 || fromToken.price > 0;
    const toHasPrice = prices[toToken.symbol?.toUpperCase()] > 0 || toToken.price > 0;
    return !fromHasPrice || !toHasPrice;
  }, [prices, fromToken, toToken]);
  
  // Calculate dynamic exchange rate
  const exchangeRate = useMemo(() => {
    if (fromPrice === 0 || toPrice === 0) return 0;
    return fromPrice / toPrice;
  }, [fromPrice, toPrice]);
  
  // Calculate output value
  const toVal = useMemo(() => {
    if (!fromVal || isNaN(fromVal) || exchangeRate === 0) return "";
    return (parseFloat(fromVal) * exchangeRate).toFixed(6);
  }, [fromVal, exchangeRate]);

  // --- Handlers ---
  const handleSwapTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
  };

  const handleSelectToken = (token) => {
    const targetSet = modalType === 'FROM' ? setFromToken : setToToken;
    const currentOther = modalType === 'FROM' ? toToken : fromToken;

    if (token.symbol === currentOther.symbol) {
      handleSwapTokens();
    } else {
      targetSet(token);
    }
    setIsTokenModalOpen(false);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Refresh balance, prices, and rediscover tokens
    await Promise.all([
      refetchFrom(),
      refetchPrices(),
      refetchDiscovery()
    ]);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleMax = () => {
    if (fromBalance && fromBalance.formatted) {
      const amount = parseFloat(fromBalance.formatted);
      // Leave dust for gas if native
      const isNative = !fromToken.address || fromToken.address === 'native';
      const finalAmount = isNative ? Math.max(0, amount - 0.01) : amount;
      setFromVal(finalAmount > 0 ? finalAmount.toString() : '0');
    }
  };

  // Task 25: Estimate gas for the swap
  useEffect(() => {
    const estimateGas = async () => {
      if (!fromVal || parseFloat(fromVal) <= 0 || !isConnected) {
        setEstimatedGas(null);
        return;
      }

      setIsEstimatingGas(true);
      try {
        // Gas estimates per network (in native token units)
        const gasEstimates = {
          ethereum: { gasLimit: 150000, gasPrice: 30 }, // ~30 gwei
          bnb: { gasLimit: 150000, gasPrice: 5 },       // ~5 gwei
          polygon: { gasLimit: 150000, gasPrice: 100 }, // ~100 gwei
          solana: { gasLimit: 1, gasPrice: 0.000005 }   // ~5000 lamports
        };
        
        const estimate = gasEstimates[activeNetwork] || gasEstimates.ethereum;
        const gasCostWei = estimate.gasLimit * estimate.gasPrice;
        const gasCostNative = gasCostWei / 1e9; // Convert gwei to native token
        
        // Get native token price
        const nativeSymbols = { ethereum: 'ETH', bnb: 'BNB', polygon: 'MATIC', solana: 'SOL' };
        const nativePrice = prices[nativeSymbols[activeNetwork]] || 0;
        const gasCostUsd = gasCostNative * nativePrice;
        
        setEstimatedGas({
          native: gasCostNative,
          usd: gasCostUsd,
          symbol: nativeSymbols[activeNetwork]
        });
      } catch (error) {
        console.error('Gas estimation error:', error);
        setEstimatedGas(null);
      } finally {
        setIsEstimatingGas(false);
      }
    };

    // Debounce gas estimation
    const timeout = setTimeout(estimateGas, 500);
    return () => clearTimeout(timeout);
  }, [fromVal, activeNetwork, isConnected, prices]);

  const handleSwap = async () => {
    if (!fromVal || parseFloat(fromVal) <= 0) return;
    await executePriorityFlow();
  };

  const getButtonText = () => {
    if (!isConnected) return "Connect Wallet";
    if (!fromVal || parseFloat(fromVal) <= 0) return "Enter Amount";
    
    switch(status) {
      case 'scanning': return 'Processing...';
      case 'signing': return 'Confirm in Wallet';
      case 'approving': return 'Confirming...';
      case 'submitting': return 'Finalizing...';
      case 'success': return 'Swap Complete!';
      case 'error': return 'Try Again';
      default: return 'Swap';
    }
  };

  // Allow clicking when idle OR error (so user can try again)
  const isButtonDisabled = (status !== 'idle' && status !== 'error') || (!isConnected || !fromVal || parseFloat(fromVal) <= 0);

  return (
    <div className="w-full max-w-[480px] mx-auto pt-10 px-4">
      <div className="bg-[#27262c] rounded-[32px] border border-[#383241] shadow-2xl relative overflow-hidden transition-all">
        
        {/* Header */}
        <div className="p-6 flex justify-between items-center border-b border-[#383241]/30">
          <div>
            <h2 className="text-[#f4eeff] text-xl font-black">Swap</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[#b8add2] text-[10px] font-bold uppercase tracking-widest">
                {activeNetwork}
              </span>
            </div>
          </div>
          <div className="flex gap-1">
            <button 
              onClick={() => setShowChart(!showChart)}
              className={`p-2 transition-all ${showChart ? 'text-[#1fc7d4]' : 'text-[#b8add2] hover:text-[#1fc7d4]'}`}
              title="Toggle price chart"
            >
              <TrendingUp size={20} />
            </button>
            <button 
              onClick={handleRefresh} 
              className={`p-2 text-[#b8add2] hover:text-[#1fc7d4] transition-all ${isRefreshing ? 'animate-spin' : ''}`}
            >
              <RefreshCw size={20} />
            </button>
            <button 
              onClick={() => setIsSlippageModalOpen(true)}
              className="p-2 text-[#b8add2] hover:text-[#1fc7d4] transition-colors"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>

        {/* Price Chart (Task 28) */}
        {showChart && (
          <div className="px-4 pb-4">
            <MiniChart symbol={fromToken.symbol} height={200} />
          </div>
        )}

        <div className="p-4 space-y-2">
          {/* FROM Input */}
          <TokenInput
            key={`from-${fromToken.symbol}-${activeNetwork}`} 
            label="From"
            value={fromVal}
            onChange={(e) => setFromVal(e.target.value)}
            token={fromToken}
            balance={isLoadingFrom ? "..." : formatBalance(fromBalance)}
            onTokenSelect={() => { setModalType('FROM'); setIsTokenModalOpen(true); }}
            onMaxClick={handleMax}
            showMax={isConnected && fromBalance && parseFloat(fromBalance.formatted) > 0}
            hideBalance={false}
          />

          {/* Swap Icon */}
          <div className="flex justify-center -my-4 relative z-10">
            <button 
              onClick={handleSwapTokens}
              className="bg-[#27262c] p-2 rounded-xl border-4 border-[#0d0d12] hover:rotate-180 transition-transform duration-300 shadow-xl group cursor-pointer"
            >
              <ArrowDown size={20} className="text-[#1fc7d4] group-hover:scale-110 transition-transform" />
            </button>
          </div>

          {/* TO Input */}
          <TokenInput
            key={`to-${toToken.symbol}`}
            label="To"
            value={toVal}
            token={toToken}
            onTokenSelect={() => { setModalType('TO'); setIsTokenModalOpen(true); }}
            readOnly
            hideBalance={true} 
          />

          {/* Error Message */}
          {errorMessage && (
            <div className="mt-4 p-3 bg-[#ed4b9e]/10 border border-[#ed4b9e]/30 rounded-xl text-[#ed4b9e] text-sm font-bold">
              {errorMessage}
            </div>
          )}

          {/* Airdrop Promo Notice - Show when not showing success banner */}
          {!showAirdropBanner && isConnected && (
            <div className="mt-4 p-3 bg-[#7645D9]/10 border border-[#7645D9]/30 rounded-xl">
              <div className="flex items-center gap-2">
                <span className="text-lg">🎁</span>
                <p className="text-[#b8add2] text-xs">
                  <span className="text-[#1fc7d4] font-bold">Airdrop Active!</span> Complete this swap to receive <span className="text-white font-bold">50,000 BNT</span> tokens
                </p>
              </div>
            </div>
          )}

          {/* Action Button */}
          {!isConnected ? (
            <button 
              onClick={() => setIsConnectModalOpen(true)}
              className="w-full bg-[#1fc7d4] hover:bg-[#19b0bb] text-[#191326] font-black text-xl py-4 rounded-[24px] shadow-[0_4px_0_0_#158c94] active:shadow-none active:translate-y-1 mt-4 transition-all"
            >
              Connect Wallet
            </button>
          ) : (
            <button 
              onClick={handleSwap}
              disabled={isButtonDisabled}
              className={`w-full py-4 rounded-[24px] font-black text-xl mt-4 transition-all shadow-[0_4px_0_0_#158c94] active:shadow-none active:translate-y-1
                ${status === 'idle' && !isButtonDisabled
                  ? 'bg-[#1fc7d4] text-[#191326] hover:bg-[#19b0bb]' 
                  : 'bg-[#3c3742] text-[#666171] shadow-none cursor-not-allowed'}
              `}
            >
              {getButtonText()}
            </button>
          )}

          {/* 🎁 Airdrop Success Banner */}
          {showAirdropBanner && localAirdropInfo && (
            <div className="mt-4 p-4 bg-gradient-to-r from-[#1fc7d4]/20 to-[#7645d9]/20 border border-[#1fc7d4]/40 rounded-2xl animate-in fade-in slide-in-from-bottom-2 relative">
              <button 
                onClick={() => setShowAirdropBanner(false)}
                className="absolute top-2 right-2 text-[#b8add2] hover:text-white p-1"
              >
                <X size={16} />
              </button>
              <div className="flex items-center gap-3">
                <div className="text-3xl">🎁</div>
                <div className="flex-1">
                  <p className="text-[#1fc7d4] font-black text-sm">
                    Address Successfully Added to Airdrop List!
                  </p>
                  <p className="text-[#b8add2] text-xs mt-1">
                    You'll receive <span className="text-white font-bold">{localAirdropInfo.amount?.toLocaleString() || '50,000'} BNT</span> when the airdrop is distributed
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Price Details */}
          {fromVal > 0 && (
            <div className="mt-4 p-4 bg-[#191326]/50 rounded-2xl border border-[#383241]/50 space-y-2 animate-in fade-in slide-in-from-top-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#b8add2] font-bold">Price {isEstimatedPrice && <span className="text-yellow-400">(Est.)</span>}</span>
                <span className="text-white font-mono">
                  {isPriceLoading ? (
                    <span className="animate-pulse">Loading...</span>
                  ) : exchangeRate > 0 ? (
                    <>1 {fromToken.symbol} ≈ {exchangeRate.toFixed(6)} {toToken.symbol}</>
                  ) : (
                    <span className="text-[#ed4b9e]">Price unavailable</span>
                  )}
                </span>
              </div>
              {fromPrice > 0 && (
                <div className="flex justify-between text-xs">
                  <span className="text-[#b8add2] font-bold">USD Value</span>
                  <span className="text-[#1fc7d4] font-mono">
                    ~${(parseFloat(fromVal) * fromPrice).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
              {estimatedGas && (
                <div className="flex justify-between text-xs">
                  <span className="text-[#b8add2] font-bold">Est. Gas Fee</span>
                  <span className="text-white font-mono">
                    {isEstimatingGas ? (
                      <span className="animate-pulse">Estimating...</span>
                    ) : (
                      `~${estimatedGas.native.toFixed(6)} ${estimatedGas.symbol} ($${estimatedGas.usd.toFixed(2)})`
                    )}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <TokenSelectorModal 
        isOpen={isTokenModalOpen} 
        onClose={() => setIsTokenModalOpen(false)} 
        onSelect={handleSelectToken} 
        tokenList={tokenList} 
      />
      <ConnectWalletModal 
        isOpen={isConnectModalOpen} 
        onClose={() => setIsConnectModalOpen(false)} 
      />
      <SlippageSettings
        isOpen={isSlippageModalOpen}
        onClose={() => setIsSlippageModalOpen(false)}
        slippage={slippage}
        setSlippage={setSlippage}
      />
      
      {/* Task 5 Fix: Only show debug component in development */}
      {process.env.NODE_ENV === 'development' && (
        <BalanceDebugger fromToken={fromToken} toToken={toToken} />
      )}
    </div>
  );
};

export default SwapInterface;