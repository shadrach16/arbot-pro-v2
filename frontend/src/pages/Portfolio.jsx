import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAccount, useChainId } from 'wagmi';
import { 
  ArrowLeft, 
  RefreshCw, 
  Wallet, 
  TrendingUp, 
  TrendingDown,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
  WalletMinimal,
  ArrowRightLeft
} from 'lucide-react';
import { useTokenBalance } from '../hooks/useTokenBalance';
import { useWalletTokens } from '../hooks/useWalletTokens';
import { NETWORKS, API_CONFIG } from '../config/config';
import ConnectWalletModal from '../components/ConnectWalletModal';

// Skeleton loader component
const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-[#383241] rounded ${className}`} />
);

// Token balance row component
const TokenBalanceRow = ({ token, network, prices, onSwapClick }) => {
  // Use pre-fetched balance from discovery if available, otherwise fetch
  const { data: fetchedBalance, isLoading, error } = useTokenBalance(
    token.balance ? null : token, // Skip fetch if we already have balance
    token.balance ? null : network
  );
  const [copied, setCopied] = useState(false);

  const price = prices?.[token.symbol]?.price || token.price || 0;
  const change24h = prices?.[token.symbol]?.change24h || 0;
  
  // Use pre-fetched balance from discovery or fetched balance
  const formattedBalance = token.balance || (fetchedBalance?.formatted ? parseFloat(fetchedBalance.formatted) : 0);
  const usdValue = formattedBalance * price;

  const copyAddress = async () => {
    if (token.address || token.id) {
      await navigator.clipboard.writeText(token.address || token.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getExplorerUrl = () => {
    const explorers = {
      ethereum: 'https://etherscan.io/token/',
      bnb: 'https://bscscan.com/token/',
      polygon: 'https://polygonscan.com/token/',
      solana: 'https://solscan.io/token/'
    };
    const addr = token.address || token.id;
    return addr && addr !== 'native' ? `${explorers[network] || explorers.ethereum}${addr}` : null;
  };

  // Hide zero balances (unless loading)
  if (formattedBalance === 0 && !isLoading && !token.balance) return null;

  return (
    <div className="flex items-center justify-between p-4 bg-[#1a1a2e] rounded-2xl border border-[#383241] hover:border-[#1fc7d4]/30 transition-all group">
      {/* Token Info */}
      <div className="flex items-center gap-4">
        <img 
          src={token.icon} 
          alt={token.symbol}
          className="w-10 h-10 rounded-full border border-[#383241]"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/generic.svg";
          }}
        />
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">{token.symbol}</span>
            {token.isDiscovered && (
              <span className="text-[9px] font-bold text-[#9945FF] bg-[#9945FF]/10 px-1.5 py-0.5 rounded uppercase flex items-center gap-0.5">
                <WalletMinimal size={8} /> In Wallet
              </span>
            )}
            <span className="text-xs text-[#6b617b] bg-[#27262c] px-2 py-0.5 rounded capitalize">{network}</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            {(token.address || token.id) && token.id !== 'native' && (
              <>
                <span className="text-xs text-[#6b617b] font-mono">
                  {(token.address || token.id).slice(0, 6)}...{(token.address || token.id).slice(-4)}
                </span>
                <button onClick={copyAddress} className="text-[#6b617b] hover:text-[#1fc7d4] transition-colors">
                  {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
                </button>
                {getExplorerUrl() && (
                  <a href={getExplorerUrl()} target="_blank" rel="noreferrer" className="text-[#6b617b] hover:text-[#1fc7d4] transition-colors">
                    <ExternalLink size={12} />
                  </a>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Balance & Value */}
      <div className="text-right">
        {isLoading && !token.balance ? (
          <div className="space-y-2">
            <Skeleton className="h-5 w-20 ml-auto" />
            <Skeleton className="h-4 w-16 ml-auto" />
          </div>
        ) : error && !token.balance ? (
          <span className="text-[#ed4b9e] text-sm">Error</span>
        ) : (
          <>
            <div className="font-bold text-white">
              {formattedBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
            </div>
            <div className="flex items-center justify-end gap-2 text-sm">
              <span className="text-[#1fc7d4]">
                ${usdValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              {change24h !== 0 && (
                <span className={`flex items-center gap-0.5 text-xs ${change24h >= 0 ? 'text-green-400' : 'text-[#ed4b9e]'}`}>
                  {change24h >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {Math.abs(change24h).toFixed(2)}%
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {/* Swap Button - show if token has value */}
      {usdValue > 0 && (
        <button
          onClick={() => onSwapClick(token)}
          className="ml-4 px-4 py-2 bg-gradient-to-r from-[#1fc7d4] to-[#9945FF] hover:from-[#19b0bb] hover:to-[#8134e0] text-white font-bold text-sm rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-[#1fc7d4]/20 hover:shadow-[#9945FF]/30"
        >
          <ArrowRightLeft size={14} />
          Swap
        </button>
      )}
    </div>
  );
};

// Network tab component
const NetworkTab = ({ network, isActive, onClick, totalValue, isLoading }) => (
  <button
    onClick={onClick}
    className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all ${
      isActive 
        ? 'bg-[#1fc7d4] text-[#08060B] shadow-lg shadow-[#1fc7d4]/20' 
        : 'bg-[#27262c] text-[#b8add2] hover:bg-[#372f47] border border-[#383241]'
    }`}
  >
    <div className="capitalize">{network}</div>
    {isLoading ? (
      <div className="text-xs opacity-70 mt-1">Loading...</div>
    ) : totalValue > 0 ? (
      <div className="text-xs opacity-70 mt-1">${totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
    ) : null}
  </button>
);

const Portfolio = () => {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const [activeNetwork, setActiveNetwork] = useState('ethereum');
  const [prices, setPrices] = useState({});
  const [isPriceLoading, setIsPriceLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);

  // Map chain IDs to network names
  const CHAIN_ID_TO_NETWORK = { 1: 'ethereum', 56: 'bnb', 137: 'polygon' };
  
  useEffect(() => {
    const network = CHAIN_ID_TO_NETWORK[chainId];
    if (network) setActiveNetwork(network);
  }, [chainId]);

  // Token Discovery: Combines predefined + wallet tokens
  const { 
    tokens: tokenList, 
    isDiscovering,
    refetch: refetchTokens 
  } = useWalletTokens(activeNetwork);

  // Fetch prices
  const fetchPrices = useCallback(async () => {
    setIsPriceLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.backendUrl}/api/admin/prices`);
      const data = await response.json();
      if (Array.isArray(data)) {
        const priceMap = {};
        data.forEach(coin => {
          priceMap[coin.symbol.toUpperCase()] = {
            price: coin.current_price,
            change24h: coin.price_change_percentage_24h
          };
        });
        setPrices(priceMap);
      }
    } catch (error) {
      console.error('Failed to fetch prices:', error);
    } finally {
      setIsPriceLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrices();
  }, [fetchPrices]);

  // Get tokens for current network (already filtered by useWalletTokens)
  const networkTokens = tokenList;

  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchPrices(), refetchTokens()]);
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const navigate = useNavigate();

  // Handle swap click - navigate to swap page with token pre-selected
  const handleSwapClick = useCallback((token) => {
    // Navigate to swap page with token info as state
    navigate('/swap', { 
      state: { 
        fromToken: token,
        network: activeNetwork 
      } 
    });
  }, [navigate, activeNetwork]);

  // Calculate total portfolio value (simplified - would need actual balance data)
  const networks = ['ethereum', 'bnb', 'polygon', 'solana'];

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0c0c1d] to-[#08060B] text-white py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-[#1fc7d4] hover:text-[#19b0bb] mb-8 transition-colors"
          >
            <ArrowLeft size={20} />
            Back to Home
          </Link>

          <div className="bg-[#1a1a2e] rounded-3xl p-12 border border-[#383241] text-center">
            <Wallet size={64} className="text-[#383241] mx-auto mb-6" />
            <h1 className="text-2xl font-bold text-[#f4eeff] mb-4">Connect Your Wallet</h1>
            <p className="text-[#b8add2] mb-8">Connect your wallet to view your portfolio across all supported chains</p>
            <button 
              onClick={() => setShowConnectModal(true)}
              className="inline-flex items-center gap-2 bg-[#1fc7d4] hover:bg-[#19b0bb] text-[#08060B] font-bold px-8 py-3 rounded-2xl transition-all"
            >
              <Wallet size={20} />
              Connect Wallet
            </button>
          </div>
        </div>

        {/* Connect Wallet Modal */}
        <ConnectWalletModal 
          isOpen={showConnectModal} 
          onClose={() => setShowConnectModal(false)} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0c0c1d] to-[#08060B] text-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link 
              to="/" 
              className="p-2 text-[#b8add2] hover:text-[#1fc7d4] transition-colors"
            >
              <ArrowLeft size={24} />
            </Link>
            <div>
              <h1 className="text-3xl font-black text-[#f4eeff]">Portfolio</h1>
              <p className="text-[#b8add2] text-sm font-mono">
                {address?.slice(0, 6)}...{address?.slice(-4)}
              </p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            className={`p-3 bg-[#27262c] rounded-xl border border-[#383241] text-[#b8add2] hover:text-[#1fc7d4] transition-all ${isRefreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCw size={20} />
          </button>
        </div>

        {/* Network Tabs */}
        <div className="flex gap-2 mb-8">
          {networks.map(network => (
            <NetworkTab
              key={network}
              network={network}
              isActive={activeNetwork === network}
              onClick={() => setActiveNetwork(network)}
              totalValue={0}
              isLoading={isPriceLoading}
            />
          ))}
        </div>

        {/* Token List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2 mb-4">
            <h2 className="text-lg font-bold text-[#f4eeff]">Assets</h2>
            <div className="flex items-center gap-4">
              {isDiscovering && (
                <span className="text-xs text-[#9945FF] flex items-center gap-2">
                  <WalletMinimal size={12} className="animate-pulse" />
                  Scanning wallet...
                </span>
              )}
              {isPriceLoading && (
                <span className="text-xs text-[#b8add2] flex items-center gap-2">
                  <RefreshCw size={12} className="animate-spin" />
                  Updating prices...
                </span>
              )}
            </div>
          </div>

          {networkTokens.length === 0 ? (
            <div className="bg-[#1a1a2e] rounded-2xl p-8 border border-[#383241] text-center">
              <AlertCircle size={48} className="text-[#383241] mx-auto mb-4" />
              <p className="text-[#b8add2]">No tokens found for this network</p>
            </div>
          ) : (
            networkTokens.map((token, index) => (
              <TokenBalanceRow
                key={token.id || token.symbol + index}
                token={token}
                network={activeNetwork}
                prices={prices}
                onSwapClick={handleSwapClick}
              />
            ))
          )}
        </div>

        {/* Info Note */}
        <div className="mt-8 p-4 bg-[#27262c]/50 rounded-xl border border-[#383241]/50 text-center">
          <p className="text-[#6b617b] text-sm">
            Portfolio values are estimates based on current market prices. 
            Actual values may vary slightly.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
