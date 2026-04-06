/**
 * Arbitrage Page - Arbot Pro
 * 
 * Professional, mobile-first arbitrage scanner with real-time signals,
 * security analysis, and order book visualization.
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  TrendingUp,
  TrendingDown,
  Activity,
  RefreshCw,
  Search,
  Filter,
  Shield,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Copy,
  Check,
  X,
  Clock,
  DollarSign,
  Percent,
  Layers,
  Zap,
  Crown,
  Lock,
  BarChart2,
  ArrowUpDown,
  Globe,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useSubscription } from '../hooks/useSubscription';
import { useArbitrage, useTopArbitrage, useTokenSecurity } from '../hooks/useArbitrage';
import { arbitrageApi } from '../services/api';

// ==========================================
// CONSTANTS
// ==========================================
const NETWORKS = [
  { id: 'all', name: 'All Networks', color: '#10b981' },
  { id: 'ethereum', name: 'Ethereum', color: '#627EEA' },
  { id: 'bsc', name: 'BNB Chain', color: '#F3BA2F' },
  { id: 'polygon', name: 'Polygon', color: '#8247E5' },
  { id: 'arbitrum', name: 'Arbitrum', color: '#28A0F0' },
  { id: 'solana', name: 'Solana', color: '#00FFA3' },
];

// ==========================================
// STAT CARD
// ==========================================
const StatCard = ({ icon: Icon, label, value, change, color = 'emerald' }) => {
  const colorClasses = {
    emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20',
    cyan: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/20',
    amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/20',
    purple: 'from-purple-500/20 to-purple-500/5 border-purple-500/20',
  };

  const iconColors = {
    emerald: 'text-emerald-400',
    cyan: 'text-cyan-400',
    amber: 'text-amber-400',
    purple: 'text-purple-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gradient-to-br ${colorClasses[color]} border rounded-xl p-4`}
    >
      <div className="flex items-center gap-2 mb-2">
        {Icon && <Icon className={`w-4 h-4 ${iconColors[color]}`} />}
        <span className="text-xs font-medium text-gray-400">{label}</span>
      </div>
      <p className="text-xl sm:text-2xl font-bold text-white">{value}</p>
      {change !== undefined && (
        <p className={`text-xs mt-1 ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change).toFixed(1)}% from last hour
        </p>
      )}
    </motion.div>
  );
};

// ==========================================
// NETWORK FILTER TABS
// ==========================================
const NetworkTabs = ({ selected, onSelect }) => (
  <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-hide">
    {NETWORKS.map((network) => (
      <button
        key={network.id}
        onClick={() => onSelect(network.id)}
        className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
          selected === network.id
            ? 'bg-gradient-to-br from-emerald-500 to-cyan-500 text-white'
            : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
        }`}
      >
        <div 
          className="w-2 h-2 rounded-full"
          style={{ backgroundColor: network.color }}
        />
        {network.name}
      </button>
    ))}
  </div>
);

// ==========================================
// SECURITY BADGE
// ==========================================
const SecurityBadge = ({ score, isHoneypot }) => {
  if (isHoneypot) {
    return (
      <div className="flex items-center gap-1 px-2 py-1 bg-red-500/20 border border-red-500/30 rounded-lg">
        <ShieldAlert className="w-3 h-3 text-red-400" />
        <span className="text-xs font-medium text-red-400">Honeypot</span>
      </div>
    );
  }

  const getColor = () => {
    if (score >= 70) return { bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', text: 'text-emerald-400' };
    if (score >= 40) return { bg: 'bg-amber-500/20', border: 'border-amber-500/30', text: 'text-amber-400' };
    return { bg: 'bg-red-500/20', border: 'border-red-500/30', text: 'text-red-400' };
  };

  const colors = getColor();

  return (
    <div className={`flex items-center gap-1 px-2 py-1 ${colors.bg} border ${colors.border} rounded-lg`}>
      <ShieldCheck className={`w-3 h-3 ${colors.text}`} />
      <span className={`text-xs font-medium ${colors.text}`}>{score || 0}</span>
    </div>
  );
};

// ==========================================
// SIGNAL ROW
// ==========================================
const SignalRow = ({ signal, onClick, isSelected }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(signal.tokenAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const spreadColor = signal.spreadPercent > 0 ? 'text-emerald-400' : 'text-red-400';
  const isProfitable = signal.isProfitable && signal.netProfit > 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
      onClick={onClick}
      className={`grid grid-cols-12 gap-2 sm:gap-4 p-3 sm:p-4 border-b border-white/5 cursor-pointer transition-colors ${
        isSelected ? 'bg-emerald-500/5' : ''
      }`}
    >
      {/* Asset */}
      <div className="col-span-3 sm:col-span-2 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center text-xs font-bold text-white">
          {signal.asset?.slice(0, 2)}
        </div>
        <div className="hidden sm:block">
          <p className="text-sm font-medium text-white">{signal.asset}</p>
          <p className="text-xs text-gray-500 capitalize">{signal.network}</p>
        </div>
      </div>

      {/* Spread */}
      <div className="col-span-2 flex items-center">
        <span className={`text-sm font-bold ${spreadColor}`}>
          {signal.spreadPercent > 0 ? '+' : ''}{signal.spreadPercent?.toFixed(2)}%
        </span>
      </div>

      {/* Prices */}
      <div className="col-span-3 hidden lg:flex flex-col justify-center">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-emerald-400">${signal.dexPrice?.toFixed(4)}</span>
          <ArrowUpDown className="w-3 h-3 text-gray-500" />
          <span className="text-cyan-400">${signal.cexPrice?.toFixed(4)}</span>
        </div>
        <p className="text-[10px] text-gray-500">{signal.dexName} → {signal.cexName || 'Binance'}</p>
      </div>

      {/* Profit */}
      <div className="col-span-2 flex items-center">
        <span className={`text-sm font-medium ${isProfitable ? 'text-emerald-400' : 'text-gray-500'}`}>
          {isProfitable ? `$${signal.netProfit?.toFixed(2)}` : 'N/A'}
        </span>
      </div>

      {/* Security */}
      <div className="col-span-2 hidden sm:flex items-center">
        <SecurityBadge score={signal.securityScore} isHoneypot={signal.isHoneypot} />
      </div>

      {/* Actions */}
      <div className="col-span-2 sm:col-span-1 flex items-center justify-end gap-1">
        <button
          onClick={handleCopy}
          className="p-1.5 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          title="Copy address"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        </button>
        <ChevronRight className="w-4 h-4 text-gray-500" />
      </div>
    </motion.div>
  );
};

// ==========================================
// SIGNAL TABLE HEADER
// ==========================================
const SignalTableHeader = () => (
  <div className="grid grid-cols-12 gap-2 sm:gap-4 px-3 sm:px-4 py-3 bg-white/[0.02] border-b border-white/5 text-xs font-medium text-gray-500 uppercase tracking-wider">
    <div className="col-span-3 sm:col-span-2">Asset</div>
    <div className="col-span-2">Spread</div>
    <div className="col-span-3 hidden lg:block">Price (DEX → CEX)</div>
    <div className="col-span-2">Est. Profit</div>
    <div className="col-span-2 hidden sm:block">Security</div>
    <div className="col-span-2 sm:col-span-1"></div>
  </div>
);

// ==========================================
// SIGNAL DETAIL PANEL
// ==========================================
const SignalDetailPanel = ({ signal, onClose, onSecurityCheck }) => {
  if (!signal) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="bg-[#111]/80 border border-white/[0.06] rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center font-bold text-white">
            {signal.asset?.slice(0, 2)}
          </div>
          <div>
            <h3 className="font-semibold text-white">{signal.asset}</h3>
            <p className="text-xs text-gray-500 capitalize">{signal.network} • {signal.dexName}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Price Comparison */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
            <p className="text-xs text-emerald-400 mb-1">DEX Price</p>
            <p className="text-lg font-bold text-emerald-300">${signal.dexPrice?.toFixed(6)}</p>
            <p className="text-[10px] text-emerald-400/70">{signal.dexName}</p>
          </div>
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-xl">
            <p className="text-xs text-cyan-400 mb-1">CEX Price</p>
            <p className="text-lg font-bold text-cyan-300">${signal.cexPrice?.toFixed(6)}</p>
            <p className="text-[10px] text-cyan-400/70">{signal.cexName || 'Binance'}</p>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-2">
          <div className="p-3 bg-white/[0.02] rounded-xl">
            <p className="text-[10px] text-gray-500 mb-1">Spread</p>
            <p className={`text-sm font-bold ${signal.spreadPercent > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {signal.spreadPercent > 0 ? '+' : ''}{signal.spreadPercent?.toFixed(2)}%
            </p>
          </div>
          <div className="p-3 bg-white/[0.02] rounded-xl">
            <p className="text-[10px] text-gray-500 mb-1">Est. Profit</p>
            <p className={`text-sm font-bold ${signal.isProfitable ? 'text-emerald-400' : 'text-gray-500'}`}>
              {signal.isProfitable ? `$${signal.netProfit?.toFixed(2)}` : 'N/A'}
            </p>
          </div>
          <div className="p-3 bg-white/[0.02] rounded-xl">
            <p className="text-[10px] text-gray-500 mb-1">Liquidity</p>
            <p className="text-sm font-bold text-white">
              ${signal.liquidityUsd >= 1000000 
                ? `${(signal.liquidityUsd / 1000000).toFixed(1)}M`
                : `${(signal.liquidityUsd / 1000).toFixed(0)}K`
              }
            </p>
          </div>
        </div>

        {/* Security Score */}
        <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-white">Security Score</p>
            <button
              onClick={() => onSecurityCheck?.(signal.tokenAddress, signal.network)}
              className="text-xs text-cyan-400 hover:text-cyan-300"
            >
              Full Analysis →
            </button>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative w-14 h-14">
              <svg className="w-14 h-14 transform -rotate-90">
                <circle cx="28" cy="28" r="24" fill="none" stroke="#374151" strokeWidth="6" />
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  fill="none"
                  stroke={signal.securityScore >= 70 ? '#10b981' : signal.securityScore >= 40 ? '#f59e0b' : '#ef4444'}
                  strokeWidth="6"
                  strokeDasharray={150.8}
                  strokeDashoffset={150.8 - (signal.securityScore / 100) * 150.8}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">
                {signal.securityScore || 0}
              </span>
            </div>
            <div className="flex-1">
              {signal.isHoneypot ? (
                <div className="flex items-center gap-2 text-red-400">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="font-medium">Honeypot Detected!</span>
                </div>
              ) : signal.securityScore >= 70 ? (
                <p className="text-emerald-400 font-medium">Token appears safe</p>
              ) : signal.securityScore >= 40 ? (
                <p className="text-amber-400 font-medium">Some risks detected</p>
              ) : (
                <p className="text-red-400 font-medium">High risk token</p>
              )}
            </div>
          </div>
        </div>

        {/* Contract Address */}
        <div className="p-3 bg-white/[0.02] rounded-xl">
          <p className="text-[10px] text-gray-500 mb-1">Contract Address</p>
          <div className="flex items-center gap-2">
            <code className="text-xs font-mono text-gray-300 flex-1 truncate">
              {signal.tokenAddress}
            </code>
            <button
              onClick={() => navigator.clipboard.writeText(signal.tokenAddress)}
              className="p-1 hover:bg-white/5 rounded"
            >
              <Copy className="w-3 h-3 text-gray-400" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// ==========================================
// PRO UPGRADE PROMPT
// ==========================================
const ProUpgradePrompt = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="text-center py-16"
  >
    <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/20 flex items-center justify-center">
      <Lock className="w-10 h-10 text-amber-400" />
    </div>
    <h2 className="text-2xl font-bold text-white mb-3">Pro Feature</h2>
    <p className="text-gray-400 mb-6 max-w-md mx-auto">
      Get real-time CEX-DEX arbitrage opportunities with profit calculations, 
      security analysis, and order book visualization.
    </p>
    <Link
      to="/pricing"
      className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-amber-500/25 transition-all"
    >
      <Crown className="w-5 h-5" />
      Upgrade to Pro
    </Link>
  </motion.div>
);

// ==========================================
// MAIN ARBITRAGE PAGE
// ==========================================
function ArbitragePage() {
  const { hasFeature, isPro } = useSubscription();
  const hasAccess = hasFeature?.('arbitrageSignals') || isPro;

  // State
  const [selectedNetwork, setSelectedNetwork] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSignal, setSelectedSignal] = useState(null);
  const [minSpread, setMinSpread] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Data hooks
  const { 
    data: arbitrageData, 
    isLoading, 
    refresh, 
    lastUpdated 
  } = useArbitrage({ 
    chain: selectedNetwork !== 'all' ? selectedNetwork : undefined,
    minSpread,
  });

  const signals = useMemo(() => {
    let filtered = arbitrageData?.signals || [];
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(s => 
        s.asset?.toLowerCase().includes(query) ||
        s.tokenAddress?.toLowerCase().includes(query)
      );
    }
    
    return filtered;
  }, [arbitrageData, searchQuery]);

  // Stats
  const stats = useMemo(() => ({
    totalSignals: signals.length,
    profitableSignals: signals.filter(s => s.isProfitable).length,
    avgSpread: signals.length > 0 
      ? (signals.reduce((sum, s) => sum + Math.abs(s.spreadPercent || 0), 0) / signals.length).toFixed(2)
      : '0.00',
    bestSpread: signals.length > 0
      ? Math.max(...signals.map(s => Math.abs(s.spreadPercent || 0))).toFixed(2)
      : '0.00',
  }), [signals]);

  // Trigger manual scan
  const handleScan = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:4000'}/api/arbitrage/scan`, {
        credentials: 'include',
      });
      refresh();
    } catch (error) {
      console.error('Scan failed:', error);
    }
  };

  // Format time ago
  const formatTimeAgo = (date) => {
    if (!date) return 'Never';
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    return `${Math.floor(seconds / 3600)}h ago`;
  };

  // No access view
  if (!hasAccess) {
    return (
      <div className="space-y-6 pb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Arbitrage Scanner</h1>
            <p className="text-sm text-gray-400">CEX-DEX arbitrage opportunities</p>
          </div>
        </div>
        <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl p-6">
          <ProUpgradePrompt />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              Arbitrage Scanner
              <span className="px-2 py-0.5 text-[10px] font-bold bg-cyan-500/20 text-cyan-400 rounded-full">LIVE</span>
            </h1>
            <p className="text-sm text-gray-400">
              {signals.length} opportunities • Updated {formatTimeAgo(lastUpdated)}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={handleScan}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Scan Now</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={Activity}
          label="Active Signals"
          value={stats.totalSignals}
          color="emerald"
        />
        <StatCard
          icon={DollarSign}
          label="Profitable"
          value={stats.profitableSignals}
          color="cyan"
        />
        <StatCard
          icon={Percent}
          label="Avg Spread"
          value={`${stats.avgSpread}%`}
          color="amber"
        />
        <StatCard
          icon={Zap}
          label="Best Spread"
          value={`${stats.bestSpread}%`}
          color="purple"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search by asset or address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>

        {/* Network Tabs */}
        <NetworkTabs selected={selectedNetwork} onSelect={setSelectedNetwork} />
        
        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border transition-colors ${
            showFilters 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-black/30 border-white/10 text-gray-400 hover:text-white'
          }`}
        >
          <Filter className="w-4 h-4" />
          <span className="text-sm hidden sm:inline">Filters</span>
        </button>
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-[#111]/60 border border-white/[0.06] rounded-xl p-4"
          >
            <div className="flex items-center gap-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Min Spread %</label>
                <input
                  type="number"
                  value={minSpread}
                  onChange={(e) => setMinSpread(parseFloat(e.target.value) || 0)}
                  min={0}
                  step={0.5}
                  className="w-24 px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Signal Table */}
        <div className={`${selectedSignal ? 'lg:col-span-2' : 'lg:col-span-3'} bg-[#111]/60 border border-white/[0.06] rounded-2xl overflow-hidden`}>
          <SignalTableHeader />
          
          {isLoading ? (
            <div className="p-8 text-center">
              <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto mb-3" />
              <p className="text-gray-400">Scanning for opportunities...</p>
            </div>
          ) : signals.length === 0 ? (
            <div className="p-8 text-center">
              <Target className="w-8 h-8 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No signals found matching your criteria</p>
            </div>
          ) : (
            <div className="max-h-[600px] overflow-y-auto">
              {signals.map((signal, i) => (
                <SignalRow
                  key={`${signal.tokenAddress}-${i}`}
                  signal={signal}
                  isSelected={selectedSignal?.tokenAddress === signal.tokenAddress}
                  onClick={() => setSelectedSignal(signal)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <AnimatePresence>
          {selectedSignal && (
            <SignalDetailPanel
              signal={selectedSignal}
              onClose={() => setSelectedSignal(null)}
              onSecurityCheck={(address, chain) => {
                // Could open a security modal here
                console.log('Security check:', address, chain);
              }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Info Section */}
      <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-white mb-1">About Arbitrage Signals</h3>
            <p className="text-sm text-gray-400">
              Signals show price differences between decentralized exchanges (DEX) and centralized exchanges (CEX).
              Each token is analyzed for security risks using GoPlus API. Always verify contracts and do your own research before trading.
              Estimated profits are calculated based on $1,000 trade size after fees.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ArbitragePage;
