import React, { useState, useEffect } from "react";
import { ArrowDown, Settings, RefreshCw, Info, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAccount, useChainId } from 'wagmi'; // Import Wagmi hooks
import TokenSelectorModal from "./TokenSelectorModal";
import ConnectWalletModal from "./ConnectWalletModal"; // 1. Import ConnectWalletModal
import { API_CONFIG } from '../config/config'; // Task 4: Centralized API config
import { useTokenBalance } from '../hooks/useTokenBalance'; // Task 8: Real balance display

// --- CUSTOM HOOK FOR REAL-TIME PRICES (Same as in Modal) ---
const CACHE_KEY = 'token_prices_cache';
const CACHE_DURATION = 5 * 60 * 1000; // 5 Minutes

const useTokenPrices = () => {
  const [prices, setPrices] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  const fetchPrices = async () => {
    setIsLoading(true);
    // 1. Check Cache
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_DURATION) {
        setPrices(data);
        setIsLoading(false);
        return;
      }
    }

    try {
      // 2. Fetch from Backend Proxy (CoinGecko)
      // Task 4 Fix: Use centralized API_CONFIG
      const response = await fetch(`${API_CONFIG.backendUrl}/api/admin/prices`);
      
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) throw new Error("Invalid response");

      const data = await response.json();
      if (!Array.isArray(data)) throw new Error("Invalid data format");

      const priceMap = {};
      data.forEach(coin => {
        const symbol = coin.symbol.toUpperCase();
        priceMap[symbol] = parseFloat(coin.current_price);
      });

      // Manual Fallbacks
      priceMap['USDT'] = 1.00;
      priceMap['USDC'] = 1.00;
      priceMap['DAI'] = 1.00;
      if (priceMap['ETH']) priceMap['WETH'] = priceMap['ETH'];

      // Save to Cache
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        data: priceMap,
        timestamp: Date.now()
      }));

      setPrices(priceMap);
    } catch (error) {
      console.warn("Price fetch failed, using defaults");
    } finally {
      setIsLoading(false);
    }
  };

  // Initial Fetch
  useEffect(() => {
    fetchPrices();
  }, []);

  return { prices, isLoading, refetch: fetchPrices };
};

const SwapCard = ({ onConnect }) => {
  const navigate = useNavigate();
  const { isConnected } = useAccount(); // Check connection status
  const chainId = useChainId(); // Get current chain ID

  // Map chain IDs to network names for useTokenBalance
  const CHAIN_ID_TO_NETWORK = {
    1: 'ethereum',
    56: 'bnb',
    137: 'polygon',
  };
  const activeNetwork = CHAIN_ID_TO_NETWORK[chainId] || 'bnb'; // Default to BNB if unknown

  // --- State ---
  const [fromVal, setFromVal] = useState("");
  const [tokenList, setTokenList] = useState([]);
  
  // Use our custom hook for prices
  const { prices: realPrices, isLoading: isPriceLoading, refetch: refreshPrices } = useTokenPrices();
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false); // 2. State for Wallet Modal
  const [modalType, setModalType] = useState(null); // 'FROM' or 'TO'

  // Default Selections (Must match IDs in tokens.json)
  const [fromToken, setFromToken] = useState({
    id: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c", // BNB ID fallback
    symbol: "BNB",
    name: "BNB Chain",
    icon: "https://assets.pancakeswap.finance/web/chains/56.png",
    price: 612.50
  });

  const [toToken, setToToken] = useState({
    id: "0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82", // CAKE ID fallback
    symbol: "CAKE",
    name: "PancakeSwap",
    icon: "https://tokens.pancakeswap.finance/images/symbol/cake.png",
    price: 1.81
  });

  // --- Exchange Rate Logic (Updated with Real Prices) ---
  // Priority: Real Price -> Default Token Price -> 0
  const fromPrice = realPrices[fromToken.symbol] !== undefined 
      ? realPrices[fromToken.symbol] 
      : parseFloat(fromToken.price || 0);

  const toPrice = realPrices[toToken.symbol] !== undefined 
      ? realPrices[toToken.symbol] 
      : parseFloat(toToken.price || 1); // prevent div by 0
  
  const exchangeRate = toPrice > 0 ? fromPrice / toPrice : 0;

  // --- Task 8: Real Balance Display ---
  const { 
    data: fromBalance, 
    isLoading: isLoadingFromBalance,
    refetch: refetchFromBalance 
  } = useTokenBalance(fromToken, activeNetwork);
  
  const { 
    data: toBalance, 
    isLoading: isLoadingToBalance,
    refetch: refetchToBalance 
  } = useTokenBalance(toToken, activeNetwork);

  // Format balance helper
  const formatBalance = (balanceData, isLoading) => {
    if (isLoading) return "...";
    if (!isConnected) return "0.00";
    if (!balanceData || balanceData.value === undefined) return "0.00";
    try {
      if (typeof balanceData.formatted === 'string') {
        const num = parseFloat(balanceData.formatted);
        if (num === 0) return "0.00";
        if (num < 0.001) return "< 0.001";
        return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
      }
      return "0.00";
    } catch {
      return "0.00";
    }
  };

  // Calculate Output
  const toVal = fromVal && !isNaN(fromVal) 
    ? (parseFloat(fromVal) * exchangeRate).toFixed(6) 
    : "";

  // --- Initial Data Fetch ---
  useEffect(() => {
    const fetchTokens = async () => {
      try {
        const res = await fetch('https://fantoken-eul8.onrender.com/api/admin/gettokens');
        const data = await res.json();
        
        if (Array.isArray(data) && data.length > 0) {
            setTokenList(data);
            // Optionally set initial tokens from the fetched list to ensure price data is accurate
            const bnb = data.find(t => t.symbol === 'BNB');
            const cake = data.find(t => t.symbol === 'CAKE');
            if(bnb) setFromToken(bnb);
            if(cake) setToToken(cake);
        }
      } catch (err) {
        console.error("Using default tokens due to error:", err);
      }
    };
    fetchTokens();
  }, []);

  // --- Actions ---
  const handleSwitch = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    // Note: We keep the input value the same, but the output recalculates based on new rate
  };

  const handleOpenModal = (type) => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleSelectToken = (token) => {
    if (modalType === 'FROM') {
        if(token.id === toToken.id) setToToken(fromToken); // Swap if selecting same
        setFromToken(token);
    } else {
        if(token.id === fromToken.id) setFromToken(toToken); // Swap if selecting same
        setToToken(token);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([
      refreshPrices(),
      refetchFromBalance?.(),
      refetchToBalance?.()
    ]);
    setTimeout(() => {
        setIsRefreshing(false);
    }, 800);
  };

  const handleMainAction = () => {
    if (isConnected) {
        // If connected, proceed to Swap logic (or open confirmation)
        navigate('/swap', { 
            state: {
                inputCurrency: fromToken,
                outputCurrency: toToken,
                typedValue: fromVal,
                outputValue: toVal,
                priceRatio: exchangeRate,
                slippage: 0.5
            }
        });
    } else {
        // If not connected, open the wallet modal
        setIsConnectModalOpen(true);
    }
  };

  return (
    <div className="w-full max-w-[480px] mx-auto relative z-20">
      
      {/* MEV Badge */}
      <div className="flex justify-between items-center mb-4 px-2">
        <div className="flex items-center gap-2 bg-[#27262c] border border-[#1fc7d4]/30 px-3 py-1 rounded-full shadow-lg backdrop-blur-md">
            <div className="w-2 h-2 bg-[#31D0AA] rounded-full animate-pulse shadow-[0_0_8px_#31D0AA]"></div>
            <span className="text-[#31D0AA] text-xs font-bold uppercase tracking-wider">MEV Protection Active</span>
        </div>
        <div className="flex gap-3 text-[#1fc7d4]">
            <RefreshCw 
                size={18} 
                onClick={handleRefresh}
                className={`cursor-pointer hover:rotate-180 transition-transform duration-700 ${isRefreshing || isPriceLoading ? 'animate-spin' : ''}`} 
            />
            <Settings size={18} className="cursor-pointer hover:text-white" />
        </div>
      </div>

      <div className="bg-[#27262c] p-2 rounded-[32px] border border-[#383241] shadow-2xl relative">
        <div className="p-2 space-y-2">
          
          {/* FROM Input */}
          <div className="bg-[#121212] p-5 rounded-[24px] hover:border-[#7645D9]/50 border border-transparent transition-all group">
            <div className="flex justify-between text-[#b8add2] text-xs font-bold mb-3">
              <span>From</span>
              <span>Balance: {formatBalance(fromBalance, isLoadingFromBalance)}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
               <input 
                 type="number" 
                 placeholder="0.00" 
                 className="bg-transparent text-[#f4eeff] text-3xl font-bold w-full outline-none placeholder-[#3b3645]"
                 value={fromVal}
                 onChange={(e) => setFromVal(e.target.value)}
               />
               <button onClick={() => handleOpenModal('FROM')} className="flex items-center gap-2 bg-[#27262c] hover:bg-[#372f47] pl-2 pr-3 py-1.5 rounded-full cursor-pointer transition-all border border-[#383241] shrink-0">
                 <img 
                   src={fromToken.icon} 
                   alt={fromToken.symbol} 
                   className="w-7 h-7 rounded-full"
                   onError={(e) => {
                     e.target.onerror = null;
                     e.target.src = "https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/generic.svg";
                   }}
                 />
                 <span className="text-white font-bold text-lg">{fromToken.symbol}</span>
                 <ChevronDown size={20} className="text-[#b8add2]" />
               </button>
            </div>
          </div>

          {/* Switch Button */}
          <div className="flex justify-center -my-6 relative z-10">
            <button onClick={handleSwitch} className="bg-[#27262c] p-2 rounded-xl border-4 border-[#121212] cursor-pointer hover:bg-[#3c3742] hover:scale-110 transition-all shadow-md group">
              <ArrowDown size={20} className="text-[#1fc7d4] group-hover:rotate-180 transition-transform duration-300" />
            </button>
          </div>

          {/* TO Input */}
          <div className="bg-[#121212] p-5 rounded-[24px] hover:border-[#7645D9]/50 border border-transparent transition-all group">
            <div className="flex justify-between text-[#b8add2] text-xs font-bold mb-3">
              <span>To (Private Relay)</span>
              <span>Balance: {formatBalance(toBalance, isLoadingToBalance)}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
               <input 
                 type="text" 
                 readOnly 
                 placeholder="0.00" 
                 className="bg-transparent text-[#f4eeff] text-3xl font-bold w-full outline-none placeholder-[#3b3645]"
                 value={toVal}
               />
               <button onClick={() => handleOpenModal('TO')} className="flex items-center gap-2 bg-[#27262c] hover:bg-[#372f47] pl-2 pr-3 py-1.5 rounded-full cursor-pointer transition-all border border-[#383241] shrink-0">
                 <img 
                   src={toToken.icon} 
                   alt={toToken.symbol} 
                   className="w-7 h-7 rounded-full"
                   onError={(e) => {
                     e.target.onerror = null;
                     e.target.src = "https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/generic.svg";
                   }}
                 />
                 <span className="text-white font-bold text-lg">{toToken.symbol}</span>
                 <ChevronDown size={20} className="text-[#b8add2]" />
               </button>
            </div>
          </div>

          {/* Price & Connect */}
          <div className="flex justify-between items-center px-4 py-2">
              <div className="flex items-center gap-2 text-[#1fc7d4] font-bold text-xs cursor-pointer hover:underline">
                Price <Info size={14}/>
              </div>
              <div className="flex items-center gap-2 text-[#f4eeff] text-xs font-bold bg-[#372f47] px-3 py-1 rounded-lg">
                {isPriceLoading ? (
                    <span className="text-[#b8add2] text-[10px]">Updating...</span>
                ) : (
                    <>1 {fromToken.symbol} = {exchangeRate.toFixed(5)} {toToken.symbol}</>
                )}
                <RefreshCw size={12} className={`text-[#b8add2] ${isRefreshing ? 'animate-spin' : ''}`}/>
              </div>
          </div>

          {/* 3. Integrated Action Button */}
          <button 
            onClick={handleMainAction}
            className="w-full bg-gradient-to-r from-[#1fc7d4] to-[#12aab5] hover:from-[#19b0bb] hover:to-[#0e8a94] active:scale-[0.98] text-[#08060B] font-black text-xl py-5 rounded-[24px] shadow-[0_4px_0_0_#0e7681] hover:shadow-[0_2px_0_0_#0e7681] hover:translate-y-[2px] transition-all"
          >
            {isConnected ? "SWAP" : "Connect Wallet"}
          </button>
        </div>
      </div>

      <TokenSelectorModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleSelectToken}
        tokenList={tokenList}
      />

      {/* 4. Connect Wallet Modal */}
      <ConnectWalletModal 
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
      />
    </div>
  );
};

export default SwapCard;