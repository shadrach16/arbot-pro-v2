/**
 * Futures Page - Arbot Pro
 * 
 * Professional, mobile-first funding rates page with real-time data.
 * Features: Funding rate scanner, APR calculations, exchange comparison, wallet-gated access.
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccount, useConnect } from 'wagmi';
import {
  TrendingUp,
  TrendingDown,
  Search,
  RefreshCw,
  Filter,
  Clock,
  ChevronRight,
  ChevronDown,
  BarChart2,
  Wallet,
  Lock,
  Crown,
  ArrowUpDown,
  Activity,
  Zap,
  Info,
  ExternalLink,
  Layers,
  Timer,
  DollarSign,
  Percent,
  CheckCircle,
  AlertCircle,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import { futuresApi } from '../services/api';
import { useSubscription } from '../hooks/useSubscription';
import ConnectWalletModal from '../components/ConnectWalletModal';

// ==========================================
// COUNTDOWN TIMER COMPONENT
// ==========================================
const CountdownTimer = ({ targetTime }) => {
  const [timeLeft, setTimeLeft] = useState('--:--:--');

  useEffect(() => {
    const updateTimer = () => {
      if (!targetTime) {
        setTimeLeft('--:--:--');
        return;
      }
      const diff = new Date(targetTime).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('Now');
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetTime]);

  const isUrgent = timeLeft !== '--:--:--' && timeLeft !== 'Now' && parseInt(timeLeft.split(':')[0]) < 1;

  return (
    <span className={`font-mono text-sm ${isUrgent ? 'text-amber-400' : 'text-gray-300'}`}>
      {timeLeft}
    </span>
  );
};

// ==========================================
// EXCHANGE BADGE
// ==========================================
const ExchangeBadge = ({ exchange }) => {
  const styles = {
    binance: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
    bybit: 'bg-orange-500/15 text-orange-400 border-orange-500/20',
    okx: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    dydx: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
    gate: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/20',
  };

  return (
    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize border ${styles[exchange?.toLowerCase()] || 'bg-gray-500/15 text-gray-400 border-gray-500/20'}`}>
      {exchange}
    </span>
  );
};

// ==========================================
// RATE INDICATOR
// ==========================================
const RateIndicator = ({ rate, showIcon = true }) => {
  const r = parseFloat(rate) * 100;
  const isPositive = r > 0;
  const isNegative = r < 0;

  return (
    <div className={`flex items-center gap-1.5 font-mono font-semibold ${isPositive ? 'text-emerald-400' : isNegative ? 'text-red-400' : 'text-gray-400'}`}>
      {showIcon && (isPositive ? <TrendingUp className="w-4 h-4" /> : isNegative ? <TrendingDown className="w-4 h-4" /> : null)}
      <span>{isPositive ? '+' : ''}{r.toFixed(4)}%</span>
    </div>
  );
};

// ==========================================
// APR BADGE
// ==========================================
const APRBadge = ({ rate }) => {
  const apr = parseFloat(rate) * 100 * 3 * 365; // 3 funding periods per day
  const isHigh = Math.abs(apr) > 50;

  return (
    <div className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
      apr > 0 
        ? isHigh ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-emerald-500/10 text-emerald-400'
        : apr < 0 
          ? isHigh ? 'bg-red-500/20 text-red-300 border border-red-500/30' : 'bg-red-500/10 text-red-400'
          : 'bg-gray-500/10 text-gray-400'
    }`}>
      {apr > 0 ? '+' : ''}{apr.toFixed(1)}% APR
    </div>
  );
};

// ==========================================
// STAT CARD
// ==========================================
const StatCard = ({ icon: Icon, label, value, subValue, color = 'emerald', loading }) => {
  const colors = {
    emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20 text-emerald-400',
    cyan: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/20 text-cyan-400',
    amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/20 text-amber-400',
    purple: 'from-purple-500/20 to-purple-500/5 border-purple-500/20 text-purple-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-4`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl bg-black/20 flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400 truncate">{label}</p>
          {loading ? (
            <div className="h-6 w-16 bg-white/5 animate-pulse rounded mt-1" />
          ) : (
            <p className="text-lg font-bold text-white truncate">{value}</p>
          )}
          {subValue && <p className="text-xs text-gray-500">{subValue}</p>}
        </div>
      </div>
    </motion.div>
  );
};

// ==========================================
// CONNECT WALLET PROMPT
// ==========================================
const ConnectWalletPrompt = ({ onConnect }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-[60vh] flex items-center justify-center px-4"
    >
      <div className="max-w-md w-full text-center">
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          className="relative w-24 h-24 mx-auto mb-6"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 rounded-3xl animate-pulse" />
          <div className="absolute inset-2 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-2xl border border-emerald-500/20 flex items-center justify-center">
            <Wallet className="w-10 h-10 text-emerald-400" />
          </div>
        </motion.div>

        <h2 className="text-2xl font-bold text-white mb-3">
          Connect Your Wallet
        </h2>
        <p className="text-gray-400 mb-8 leading-relaxed">
          Connect your wallet to access real-time funding rates and discover arbitrage opportunities across exchanges.
        </p>

        {/* Features List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 text-left">
          {[
            { icon: BarChart2, text: 'Real-time funding rates' },
            { icon: Percent, text: 'APR calculations' },
            { icon: Activity, text: 'Live market data' },
            { icon: Layers, text: 'Multi-exchange support' },
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="flex items-center gap-2 p-3 bg-white/[0.02] border border-white/[0.05] rounded-xl"
            >
              <feature.icon className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="text-sm text-gray-300">{feature.text}</span>
            </motion.div>
          ))}
        </div>

        {/* Connect Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onConnect}
          className="w-full py-4 px-6 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2"
        >
          <Wallet className="w-5 h-5" />
          Connect Wallet
        </motion.button>

        <p className="text-xs text-gray-500 mt-4">
          Supports MetaMask, WalletConnect, Coinbase Wallet, and more
        </p>
      </div>
    </motion.div>
  );
};

// ==========================================
// FILTER PANEL
// ==========================================
const FilterPanel = ({
  searchQuery,
  setSearchQuery,
  selectedExchanges,
  toggleExchange,
  showPositiveOnly,
  setShowPositiveOnly,
  showNegativeOnly,
  setShowNegativeOnly,
  minRate,
  setMinRate,
  isOpen,
  setIsOpen,
}) => {
  const exchanges = ['binance', 'bybit'];

  return (
    <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl overflow-hidden">
      {/* Search Bar - Always Visible */}
      <div className="p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by symbol (BTC, ETH, SOL...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 transition-colors text-sm"
          />
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border transition-colors ${
            isOpen 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : 'bg-white/[0.03] border-white/10 text-gray-400 hover:text-white hover:border-white/20'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="text-sm font-medium">Filters</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Expandable Filters */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-4 border-t border-white/[0.06] pt-4">
              {/* Exchanges */}
              <div>
                <label className="text-xs font-medium text-gray-400 mb-2 block">Exchanges</label>
                <div className="flex flex-wrap gap-2">
                  {exchanges.map((ex) => (
                    <button
                      key={ex}
                      onClick={() => toggleExchange(ex)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                        selectedExchanges.includes(ex)
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-white/[0.03] text-gray-400 border border-white/10 hover:text-white hover:border-white/20'
                      }`}
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rate Filter */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setShowPositiveOnly(!showPositiveOnly);
                    if (!showPositiveOnly) setShowNegativeOnly(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    showPositiveOnly
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-white/[0.03] text-gray-400 border border-white/10 hover:text-white'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  Positive Only
                </button>
                <button
                  onClick={() => {
                    setShowNegativeOnly(!showNegativeOnly);
                    if (!showNegativeOnly) setShowPositiveOnly(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    showNegativeOnly
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-white/[0.03] text-gray-400 border border-white/10 hover:text-white'
                  }`}
                >
                  <TrendingDown className="w-4 h-4" />
                  Negative Only
                </button>
              </div>

              {/* Min Rate */}
              <div>
                <label className="text-xs font-medium text-gray-400 mb-2 block">
                  Minimum Rate (%) - Current: {(minRate * 100).toFixed(3)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="0.1"
                  step="0.001"
                  value={minRate}
                  onChange={(e) => setMinRate(parseFloat(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ==========================================
// FUNDING RATE CARD (Mobile)
// ==========================================
const FundingRateCard = ({ rate, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const apr = parseFloat(rate.fundingRate) * 100 * 3 * 365;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="bg-[#111]/60 border border-white/[0.06] rounded-xl overflow-hidden"
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 flex items-center gap-3 text-left"
      >
        {/* Symbol Icon */}
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
          <span className="text-sm font-bold text-white">
            {rate.symbol?.replace('USDT', '').slice(0, 2)}
          </span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">{rate.symbol}</span>
            <ExchangeBadge exchange={rate.exchange} />
          </div>
          <div className="flex items-center gap-2 mt-1">
            <RateIndicator rate={rate.fundingRate} showIcon={false} />
            <span className="text-gray-500">•</span>
            <CountdownTimer targetTime={rate.nextFundingTime} />
          </div>
        </div>

        {/* APR */}
        <div className="text-right flex-shrink-0">
          <APRBadge rate={rate.fundingRate} />
        </div>

        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-0 border-t border-white/[0.06] mt-0">
              <div className="grid grid-cols-2 gap-3 pt-3">
                <div className="p-3 bg-black/20 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Mark Price</p>
                  <p className="text-sm font-mono text-white">
                    ${parseFloat(rate.markPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: rate.markPrice > 1 ? 2 : 6 })}
                  </p>
                </div>
                <div className="p-3 bg-black/20 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Est. APR</p>
                  <p className={`text-sm font-bold ${apr > 0 ? 'text-emerald-400' : apr < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                    {apr > 0 ? '+' : ''}{apr.toFixed(2)}%
                  </p>
                </div>
                <div className="p-3 bg-black/20 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Funding Rate</p>
                  <RateIndicator rate={rate.fundingRate} />
                </div>
                <div className="p-3 bg-black/20 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Next Funding</p>
                  <CountdownTimer targetTime={rate.nextFundingTime} />
                </div>
              </div>
              
              {/* Strategy Hint */}
              <div className={`mt-3 p-3 rounded-lg flex items-start gap-2 ${
                parseFloat(rate.fundingRate) > 0 
                  ? 'bg-emerald-500/10 border border-emerald-500/20' 
                  : 'bg-red-500/10 border border-red-500/20'
              }`}>
                <Info className="w-4 h-4 mt-0.5 flex-shrink-0 text-current" />
                <p className="text-xs">
                  {parseFloat(rate.fundingRate) > 0 
                    ? 'Positive rate: Longs pay shorts. Consider shorting or collecting funding by going short.'
                    : 'Negative rate: Shorts pay longs. Consider longing or collecting funding by going long.'}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// ==========================================
// FUNDING RATE TABLE (Desktop)
// ==========================================
const FundingRateTable = ({ rates, sortBy, sortOrder, onSort, loading }) => {
  const SortIcon = ({ column }) => {
    if (sortBy !== column) return <ArrowUpDown className="w-3 h-3 text-gray-600" />;
    return (
      <ChevronDown className={`w-3 h-3 text-emerald-400 transition-transform ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
    );
  };

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-16 bg-white/[0.02] animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/[0.06]">
            <th
              onClick={() => onSort('symbol')}
              className="text-left p-4 text-xs font-semibold text-gray-400 cursor-pointer hover:text-white transition-colors"
            >
              <div className="flex items-center gap-1">
                Symbol <SortIcon column="symbol" />
              </div>
            </th>
            <th className="text-left p-4 text-xs font-semibold text-gray-400">Exchange</th>
            <th
              onClick={() => onSort('fundingRate')}
              className="text-left p-4 text-xs font-semibold text-gray-400 cursor-pointer hover:text-white transition-colors"
            >
              <div className="flex items-center gap-1">
                Funding Rate <SortIcon column="fundingRate" />
              </div>
            </th>
            <th
              onClick={() => onSort('apr')}
              className="text-left p-4 text-xs font-semibold text-gray-400 cursor-pointer hover:text-white transition-colors"
            >
              <div className="flex items-center gap-1">
                Est. APR <SortIcon column="apr" />
              </div>
            </th>
            <th
              onClick={() => onSort('nextFundingTime')}
              className="text-left p-4 text-xs font-semibold text-gray-400 cursor-pointer hover:text-white transition-colors"
            >
              <div className="flex items-center gap-1">
                Next Funding <SortIcon column="nextFundingTime" />
              </div>
            </th>
            <th className="text-right p-4 text-xs font-semibold text-gray-400">Mark Price</th>
          </tr>
        </thead>
        <tbody>
          {rates.map((rate, i) => (
            <motion.tr
              key={`${rate.exchange}-${rate.symbol}-${i}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.02 }}
              className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors"
            >
              <td className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">
                      {rate.symbol?.replace('USDT', '').slice(0, 2)}
                    </span>
                  </div>
                  <span className="font-medium text-white">{rate.symbol}</span>
                </div>
              </td>
              <td className="p-4">
                <ExchangeBadge exchange={rate.exchange} />
              </td>
              <td className="p-4">
                <RateIndicator rate={rate.fundingRate} />
              </td>
              <td className="p-4">
                <APRBadge rate={rate.fundingRate} />
              </td>
              <td className="p-4">
                <CountdownTimer targetTime={rate.nextFundingTime} />
              </td>
              <td className="p-4 text-right">
                <span className="font-mono text-sm text-gray-300">
                  ${parseFloat(rate.markPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: rate.markPrice > 1 ? 2 : 6 })}
                </span>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ==========================================
// INFO SECTION
// ==========================================
const InfoSection = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between text-left"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Info className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white">About Funding Rates</h3>
            <p className="text-xs text-gray-400">Learn how to profit from funding rate arbitrage</p>
          </div>
        </div>
        <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-0 border-t border-white/[0.06] mt-0">
              <p className="text-gray-400 text-sm pt-4 mb-4">
                Funding rates are periodic payments between long and short traders in perpetual futures markets.
                When rates differ between exchanges, arbitrage opportunities exist by going long on one exchange and short on another.
              </p>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm font-semibold text-white">Positive Rate</span>
                  </div>
                  <p className="text-xs text-gray-400">Longs pay shorts. Consider shorting to collect funding.</p>
                </div>
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingDown className="w-4 h-4 text-red-400" />
                    <span className="text-sm font-semibold text-white">Negative Rate</span>
                  </div>
                  <p className="text-xs text-gray-400">Shorts pay longs. Consider longing to collect funding.</p>
                </div>
                <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-cyan-400" />
                    <span className="text-sm font-semibold text-white">Funding Interval</span>
                  </div>
                  <p className="text-xs text-gray-400">Every 8 hours: 00:00, 08:00, 16:00 UTC</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ==========================================
// MAIN FUTURES PAGE
// ==========================================
function FuturesPage() {
  const navigate = useNavigate();
  const { isConnected, address } = useAccount();
  const { connect, connectors } = useConnect();
  const { isPro } = useSubscription();

  // Data state
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExchanges, setSelectedExchanges] = useState(['binance', 'bybit']);
  const [showPositiveOnly, setShowPositiveOnly] = useState(false);
  const [showNegativeOnly, setShowNegativeOnly] = useState(false);
  const [minRate, setMinRate] = useState(0);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);

  // Sort state
  const [sortBy, setSortBy] = useState('fundingRate');
  const [sortOrder, setSortOrder] = useState('desc');

  // Modal state
  const [showConnectModal, setShowConnectModal] = useState(false);

  // Fetch funding rates
  const fetchRates = useCallback(async () => {
    try {
      setLoading(true);
      const res = await futuresApi.getFundingRates({
        exchanges: selectedExchanges.join(','),
      });
      if (res.data?.success) {
        const data = res.data.data;
        setRates(Array.isArray(data) ? data : (data?.rates || data?.items || []));
        setLastUpdated(new Date());
        setError(null);
      }
    } catch (e) {
      console.error('Error fetching funding rates:', e);
      setError('Failed to fetch funding rates');
    } finally {
      setLoading(false);
    }
  }, [selectedExchanges]);

  // Initial fetch and interval
  useEffect(() => {
    if (isConnected) {
      fetchRates();
      const interval = setInterval(fetchRates, 60000); // Refresh every minute
      return () => clearInterval(interval);
    }
  }, [isConnected, fetchRates]);

  // Manual refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchRates();
    setTimeout(() => setRefreshing(false), 500);
  };

  // Toggle exchange filter
  const toggleExchange = (exchange) => {
    setSelectedExchanges((prev) =>
      prev.includes(exchange) ? prev.filter((e) => e !== exchange) : [...prev, exchange]
    );
  };

  // Handle sort
  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  // Filtered and sorted rates
  const filteredRates = useMemo(() => {
    if (!Array.isArray(rates)) return [];

    let filtered = [...rates];

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toUpperCase();
      filtered = filtered.filter(
        (r) => r.symbol?.toUpperCase().includes(q) || r.baseAsset?.toUpperCase().includes(q)
      );
    }

    // Exchange filter
    if (selectedExchanges.length) {
      filtered = filtered.filter((r) => selectedExchanges.includes(r.exchange?.toLowerCase()));
    }

    // Rate filter
    if (showPositiveOnly) {
      filtered = filtered.filter((r) => parseFloat(r.fundingRate) > 0);
    }
    if (showNegativeOnly) {
      filtered = filtered.filter((r) => parseFloat(r.fundingRate) < 0);
    }

    // Min rate filter
    if (minRate > 0) {
      filtered = filtered.filter((r) => Math.abs(parseFloat(r.fundingRate)) >= minRate);
    }

    // Sort
    filtered.sort((a, b) => {
      let av, bv;
      switch (sortBy) {
        case 'symbol':
          return sortOrder === 'asc' ? a.symbol.localeCompare(b.symbol) : b.symbol.localeCompare(a.symbol);
        case 'fundingRate':
        case 'apr':
          av = Math.abs(parseFloat(a.fundingRate));
          bv = Math.abs(parseFloat(b.fundingRate));
          break;
        case 'nextFundingTime':
          av = new Date(a.nextFundingTime).getTime();
          bv = new Date(b.nextFundingTime).getTime();
          break;
        default:
          av = 0;
          bv = 0;
      }
      return sortOrder === 'asc' ? av - bv : bv - av;
    });

    return filtered;
  }, [rates, searchQuery, selectedExchanges, showPositiveOnly, showNegativeOnly, minRate, sortBy, sortOrder]);

  // Calculate stats
  const stats = useMemo(() => {
    if (!Array.isArray(rates) || rates.length === 0) {
      return { total: 0, positive: 0, negative: 0, bestAPR: 0, avgRate: 0 };
    }

    const positive = rates.filter((r) => parseFloat(r.fundingRate) > 0).length;
    const negative = rates.filter((r) => parseFloat(r.fundingRate) < 0).length;
    const bestRate = Math.max(...rates.map((r) => Math.abs(parseFloat(r.fundingRate))));
    const avgRate = rates.reduce((sum, r) => sum + Math.abs(parseFloat(r.fundingRate)), 0) / rates.length;

    return {
      total: rates.length,
      positive,
      negative,
      bestAPR: (bestRate * 100 * 3 * 365).toFixed(1),
      avgRate: (avgRate * 100).toFixed(4),
    };
  }, [rates]);

  // Handle wallet connect
  const handleConnect = () => {
    setShowConnectModal(true);
  };

  // If wallet not connected, show connect prompt
  if (!isConnected) {
    return (
      <div className="min-h-screen bg-[#0a0a0a]">
        <ConnectWalletPrompt onConnect={handleConnect} />
        <ConnectWalletModal 
          isOpen={showConnectModal} 
          onClose={() => setShowConnectModal(false)} 
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
              <BarChart2 className="w-5 h-5 text-white" />
            </div>
            Funding Rates
          </h1>
          <p className="text-sm text-gray-400 mt-1 ml-13">
            Real-time funding rates across exchanges
          </p>
        </div>

        <div className="flex items-center gap-2">
          {lastUpdated && (
            <span className="text-xs text-gray-500 hidden sm:inline">
              Updated: {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            disabled={loading || refreshing}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/[0.05] border border-white/10 rounded-xl text-sm text-gray-400 hover:text-white hover:border-emerald-500/30 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </motion.button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          icon={Layers}
          label="Total Pairs"
          value={stats.total}
          loading={loading}
          color="emerald"
        />
        <StatCard
          icon={TrendingUp}
          label="Positive Rates"
          value={stats.positive}
          subValue="Longs pay shorts"
          loading={loading}
          color="cyan"
        />
        <StatCard
          icon={Percent}
          label="Best APR"
          value={`${stats.bestAPR}%`}
          loading={loading}
          color="amber"
        />
        <StatCard
          icon={Activity}
          label="Avg Rate"
          value={`${stats.avgRate}%`}
          loading={loading}
          color="purple"
        />
      </div>

      {/* Filters */}
      <FilterPanel
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedExchanges={selectedExchanges}
        toggleExchange={toggleExchange}
        showPositiveOnly={showPositiveOnly}
        setShowPositiveOnly={setShowPositiveOnly}
        showNegativeOnly={showNegativeOnly}
        setShowNegativeOnly={setShowNegativeOnly}
        minRate={minRate}
        setMinRate={setMinRate}
        isOpen={filterPanelOpen}
        setIsOpen={setFilterPanelOpen}
      />

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-400">
          Showing <span className="text-white font-medium">{filteredRates.length}</span> of{' '}
          <span className="text-white font-medium">{rates.length}</span> pairs
        </span>
        {!isPro && rates.length > 0 && (
          <Link
            to="/pricing"
            className="flex items-center gap-1 text-amber-400 hover:text-amber-300 transition-colors"
          >
            <Crown className="w-4 h-4" />
            <span>Upgrade for unlimited access</span>
          </Link>
        )}
      </div>

      {/* Main Content */}
      <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl overflow-hidden">
        {loading && rates.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Loading funding rates...</p>
          </div>
        ) : filteredRates.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-800/50 flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-600" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">No results found</h3>
            <p className="text-gray-400 mb-4">Try adjusting your filters or search query</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setShowPositiveOnly(false);
                setShowNegativeOnly(false);
                setMinRate(0);
              }}
              className="text-emerald-400 hover:text-emerald-300 text-sm font-medium"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block">
              <FundingRateTable
                rates={filteredRates}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
                loading={loading}
              />
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden p-4 space-y-3">
              {filteredRates.map((rate, i) => (
                <FundingRateCard key={`${rate.exchange}-${rate.symbol}-${i}`} rate={rate} index={i} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Info Section */}
      <InfoSection />

      {/* Platform Status */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="flex items-center gap-3 p-4 bg-[#111]/60 border border-white/[0.06] rounded-xl">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-sm text-gray-400">All exchanges online</span>
        </div>
        <div className="flex items-center gap-3 p-4 bg-[#111]/60 border border-white/[0.06] rounded-xl">
          <Timer className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-400">Updates every 60s</span>
        </div>
        <div className="flex items-center gap-3 p-4 bg-[#111]/60 border border-white/[0.06] rounded-xl">
          <Wallet className="w-4 h-4 text-emerald-400" />
          <span className="text-sm text-gray-400 truncate">
            {address?.slice(0, 6)}...{address?.slice(-4)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default FuturesPage;
