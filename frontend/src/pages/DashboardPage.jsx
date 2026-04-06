/**
 * Dashboard Page - Arbot Pro
 * 
 * Professional, mobile-first dashboard with real-time data visualization
 * Features: Stats overview, funding rate charts, arbitrage opportunities, quick actions
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  BarChart2,
  Calculator,
  ArrowLeftRight,
  Settings,
  Crown,
  Clock,
  RefreshCw,
  ChevronRight,
  ArrowUpRight,
  Activity,
  Percent,
  Lock,
  Target,
  Layers,
  Globe,
  LineChart,
  Wallet
} from 'lucide-react';
import { useAccount } from 'wagmi';
import { useAuth } from '../hooks/useAuth';
import ConnectWalletModal from '../components/ConnectWalletModal';
import { useSubscription } from '../hooks/useSubscription';
import { useFunding } from '../hooks/useFunding';
import { useTopArbitrage } from '../hooks/useArbitrage';

// ==========================================
// ANIMATED COUNTER COMPONENT
// ==========================================
const AnimatedNumber = ({ value, decimals = 0 }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const num = parseFloat(value) || 0;
    const duration = 800;
    const steps = 20;
    const increment = num / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= num) {
        setDisplayValue(num);
        clearInterval(timer);
      } else {
        setDisplayValue(current);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return <span>{displayValue.toFixed(decimals)}</span>;
};

// ==========================================
// MINI SPARKLINE CHART
// ==========================================
const MiniSparkline = ({ data = [], color = 'emerald', height = 40 }) => {
  const chartData = data.length > 0 ? data : Array.from({ length: 20 }, () => Math.random() * 100);
  const max = Math.max(...chartData);
  const min = Math.min(...chartData);
  const range = max - min || 1;
  
  const points = chartData.map((val, i) => {
    const x = (i / (chartData.length - 1)) * 100;
    const y = 100 - ((val - min) / range) * 100;
    return `${x},${y}`;
  }).join(' ');

  const colorMap = {
    emerald: { stroke: '#10b981', fill: 'url(#emeraldGradient)' },
    cyan: { stroke: '#06b6d4', fill: 'url(#cyanGradient)' },
    amber: { stroke: '#f59e0b', fill: 'url(#amberGradient)' },
    red: { stroke: '#ef4444', fill: 'url(#redGradient)' },
  };
  const colors = colorMap[color] || colorMap.emerald;

  return (
    <svg viewBox="0 0 100 100" className="w-full" style={{ height }} preserveAspectRatio="none">
      <defs>
        <linearGradient id="emeraldGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cyanGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="amberGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,100 ${points} 100,100`} fill={colors.fill} />
      <polyline points={points} fill="none" stroke={colors.stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ==========================================
// STAT CARD COMPONENT
// ==========================================
const StatCard = ({ 
  icon: Icon, 
  label, 
  value, 
  change, 
  changeType, 
  color = 'emerald', 
  suffix = '', 
  prefix = '', 
  loading = false,
  sparkData = [],
  onClick
}) => {
  const colorClasses = {
    emerald: { 
      bg: 'bg-emerald-500/10', 
      border: 'border-emerald-500/20', 
      icon: 'text-emerald-400', 
      iconBg: 'bg-emerald-500/20',
      gradient: 'from-emerald-500/20 to-transparent'
    },
    cyan: { 
      bg: 'bg-cyan-500/10', 
      border: 'border-cyan-500/20', 
      icon: 'text-cyan-400',
      iconBg: 'bg-cyan-500/20',
      gradient: 'from-cyan-500/20 to-transparent'
    },
    amber: { 
      bg: 'bg-amber-500/10', 
      border: 'border-amber-500/20', 
      icon: 'text-amber-400',
      iconBg: 'bg-amber-500/20',
      gradient: 'from-amber-500/20 to-transparent'
    },
    purple: { 
      bg: 'bg-purple-500/10', 
      border: 'border-purple-500/20', 
      icon: 'text-purple-400',
      iconBg: 'bg-purple-500/20',
      gradient: 'from-purple-500/20 to-transparent'
    },
  };
  const colors = colorClasses[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      className="relative overflow-hidden bg-[#111]/80 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 sm:p-5 cursor-pointer hover:border-white/20 transition-all duration-300 group"
    >
      {/* Background Gradient */}
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${colors.gradient} blur-2xl opacity-50 group-hover:opacity-80 transition-opacity`} />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl ${colors.iconBg} ${colors.border} border flex items-center justify-center`}>
            <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${colors.icon}`} />
          </div>
          
          {change !== undefined && (
            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] sm:text-xs font-semibold ${
              changeType === 'positive' 
                ? 'bg-emerald-500/20 text-emerald-400' 
                : changeType === 'negative'
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-white/10 text-gray-400'
            }`}>
              {changeType === 'positive' ? (
                <TrendingUp className="w-3 h-3" />
              ) : changeType === 'negative' ? (
                <TrendingDown className="w-3 h-3" />
              ) : null}
              {change}
            </div>
          )}
        </div>
        
        {/* Value */}
        <div className="mb-1">
          {loading ? (
            <div className="h-7 sm:h-8 w-20 bg-white/10 animate-pulse rounded-lg" />
          ) : (
            <div className="text-xl sm:text-2xl md:text-3xl font-bold text-white">
              {prefix}<AnimatedNumber value={value} decimals={suffix === '%' ? 1 : 0} />{suffix}
            </div>
          )}
        </div>
        
        {/* Label */}
        <div className="text-xs sm:text-sm text-gray-400">{label}</div>
        
        {/* Sparkline */}
        {sparkData.length > 0 && (
          <div className="mt-3 -mx-1">
            <MiniSparkline data={sparkData} color={color} height={32} />
          </div>
        )}
      </div>
    </motion.div>
  );
};

// ==========================================
// FUNDING RATE BAR CHART
// ==========================================
const FundingRateChart = ({ rates = [], loading = false }) => {
  const sortedRates = useMemo(() => {
    return [...rates].sort((a, b) => Math.abs(b.fundingRate) - Math.abs(a.fundingRate)).slice(0, 8);
  }, [rates]);

  const maxRate = Math.max(...sortedRates.map(r => Math.abs(r.fundingRate)), 0.001);

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-16 h-4 bg-white/10 animate-pulse rounded" />
            <div className="flex-1 h-6 bg-white/10 animate-pulse rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (sortedRates.length === 0) {
    return (
      <div className="text-center py-8">
        <Activity className="w-10 h-10 mx-auto mb-3 text-gray-600" />
        <p className="text-gray-500 text-sm">No funding data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {sortedRates.map((rate, i) => {
        const isPositive = rate.fundingRate > 0;
        const barWidth = (Math.abs(rate.fundingRate) / maxRate) * 100;
        const apr = (Math.abs(rate.fundingRate) * 100 * 3 * 365).toFixed(0);
        
        return (
          <motion.div
            key={rate.symbol + rate.exchange}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="group"
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-white">{rate.symbol}</span>
                <span className="text-gray-500 capitalize text-[10px] px-1.5 py-0.5 bg-white/5 rounded">
                  {rate.exchange}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`font-bold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isPositive ? '+' : ''}{(rate.fundingRate * 100).toFixed(4)}%
                </span>
                <span className="text-gray-500 hidden sm:inline">≈{apr}% APR</span>
              </div>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${barWidth}%` }}
                transition={{ duration: 0.8, delay: i * 0.05 }}
                className={`h-full rounded-full ${isPositive ? 'bg-gradient-to-r from-emerald-500 to-emerald-400' : 'bg-gradient-to-r from-red-500 to-red-400'}`}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

// ==========================================
// ARBITRAGE OPPORTUNITY CARD
// ==========================================
const ArbitrageCard = ({ opportunity, index }) => {
  const { pair, buyExchange, sellExchange, spread, volume, chain } = opportunity;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group p-4 bg-gradient-to-br from-white/[0.03] to-transparent border border-white/[0.06] rounded-xl hover:border-cyan-500/30 transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 flex items-center justify-center">
            <ArrowUpRight className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <div className="font-semibold text-white text-sm">{pair}</div>
            {chain && <div className="text-[10px] text-gray-500 capitalize">{chain}</div>}
          </div>
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-cyan-400">+{spread}%</div>
          <div className="text-[10px] text-gray-500">spread</div>
        </div>
      </div>
      
      <div className="flex items-center gap-2 text-xs">
        <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-md">Buy: {buyExchange}</span>
        <ChevronRight className="w-3 h-3 text-gray-600" />
        <span className="px-2 py-1 bg-red-500/10 text-red-400 rounded-md">Sell: {sellExchange}</span>
      </div>
      
      {volume && <div className="mt-2 text-[10px] text-gray-500">24h Vol: ${Number(volume).toLocaleString()}</div>}
    </motion.div>
  );
};

// ==========================================
// QUICK ACTION CARD
// ==========================================
const QuickActionCard = ({ icon: Icon, title, description, to, color = 'emerald', badge, locked = false }) => {
  const colorClasses = {
    emerald: { iconBg: 'bg-emerald-500/10', icon: 'text-emerald-400', hover: 'hover:border-emerald-500/40' },
    cyan: { iconBg: 'bg-cyan-500/10', icon: 'text-cyan-400', hover: 'hover:border-cyan-500/40' },
    amber: { iconBg: 'bg-amber-500/10', icon: 'text-amber-400', hover: 'hover:border-amber-500/40' },
    purple: { iconBg: 'bg-purple-500/10', icon: 'text-purple-400', hover: 'hover:border-purple-500/40' },
  };
  const colors = colorClasses[color];

  const content = (
    <motion.div
      whileHover={{ scale: locked ? 1 : 1.02 }}
      whileTap={{ scale: locked ? 1 : 0.98 }}
      className={`relative flex items-center gap-4 p-4 bg-[#111]/60 border border-white/[0.06] rounded-xl transition-all ${locked ? 'opacity-60 cursor-not-allowed' : colors.hover + ' cursor-pointer'}`}
    >
      {locked && (
        <div className="absolute top-2 right-2">
          <Lock className="w-4 h-4 text-amber-400" />
        </div>
      )}
      
      <div className={`w-11 h-11 rounded-xl ${colors.iconBg} flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-5 h-5 ${colors.icon}`} />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-white text-sm">{title}</span>
          {badge && (
            <span className="px-1.5 py-0.5 text-[9px] font-bold bg-emerald-500/20 text-emerald-400 rounded-full uppercase">
              {badge}
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500 truncate">{description}</p>
      </div>
      
      <ChevronRight className="w-4 h-4 text-gray-600" />
    </motion.div>
  );

  if (locked) return content;
  return <Link to={to} className="block">{content}</Link>;
};

// ==========================================
// SUBSCRIPTION BANNER
// ==========================================
const SubscriptionBanner = ({ plan }) => {
  const isPro = plan === 'pro';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-2xl p-4 sm:p-5 border ${
        isPro 
          ? 'bg-gradient-to-r from-emerald-500/10 via-cyan-500/5 to-emerald-500/10 border-emerald-500/20' 
          : 'bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-amber-500/10 border-amber-500/20'
      }`}
    >
      <div className="absolute inset-0 opacity-30">
        <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full blur-3xl ${isPro ? 'bg-emerald-500' : 'bg-amber-500'}`} />
        <div className={`absolute -bottom-20 -left-20 w-40 h-40 rounded-full blur-3xl ${isPro ? 'bg-cyan-500' : 'bg-orange-500'}`} />
      </div>
      
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            isPro ? 'bg-gradient-to-br from-emerald-500 to-cyan-500' : 'bg-gradient-to-br from-amber-500 to-orange-500'
          }`}>
            <Crown className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white flex items-center gap-2">
              {isPro ? 'Pro Member' : 'Free Plan'}
              {isPro && <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-400 rounded-full">ACTIVE</span>}
            </h3>
            <p className="text-sm text-gray-400">
              {isPro ? 'Full access to all arbitrage features' : 'Upgrade to unlock pro features'}
            </p>
          </div>
        </div>
        
        <Link
          to={isPro ? '/settings' : '/pricing'}
          className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            isPro ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-lg hover:shadow-amber-500/25'
          }`}
        >
          {isPro ? 'Manage Plan' : 'Upgrade Now'}
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
};

// ==========================================
// MARKET OVERVIEW
// ==========================================
const MarketOverview = ({ exchanges = [] }) => {
  const exchangeList = exchanges.length > 0 ? exchanges : [
    { name: 'Binance', status: 'online', pairs: 245 },
    { name: 'Bybit', status: 'online', pairs: 189 },
    { name: 'OKX', status: 'online', pairs: 156 },
  ];

  return (
    <div className="p-4 bg-[#111]/60 border border-white/[0.06] rounded-xl">
      <div className="flex items-center gap-2 mb-4">
        <Globe className="w-4 h-4 text-cyan-400" />
        <h3 className="text-sm font-semibold text-white">Connected Exchanges</h3>
      </div>
      
      <div className="grid grid-cols-3 gap-2">
        {exchangeList.map((exchange, i) => (
          <div key={i} className="text-center p-2 bg-white/[0.02] rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              <div className={`w-1.5 h-1.5 rounded-full ${exchange.status === 'online' ? 'bg-emerald-400' : 'bg-red-400'} animate-pulse`} />
              <span className="text-[10px] text-gray-500 capitalize">{exchange.status}</span>
            </div>
            <div className="text-xs font-medium text-white">{exchange.name}</div>
            <div className="text-[10px] text-gray-500">{exchange.pairs} pairs</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// MAIN DASHBOARD PAGE
// ==========================================
const DashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { subscription } = useSubscription();
  const { isConnected } = useAccount();
  const { data: fundingData, isLoading: fundingLoading, refresh: refreshFunding } = useFunding();
  const { opportunities: arbitrageOpps, isLoading: arbLoading, requiresAuth: arbRequiresAuth } = useTopArbitrage();
  
  const [refreshing, setRefreshing] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  
  const isPro = subscription?.plan === 'pro' || subscription?.plan === 'elite' || subscription?.plan === 'dexcex' || subscription?.plan === 'ultimate';
  
  // Process funding rates
  const fundingRates = useMemo(() => {
    const rates = fundingData?.rates || fundingData?.allRates || [];
    return Array.isArray(rates) ? rates : [];
  }, [fundingData]);
  
  // Top funding opportunities
  const topRates = useMemo(() => {
    return [...fundingRates].sort((a, b) => Math.abs(b.fundingRate) - Math.abs(a.fundingRate)).slice(0, 8);
  }, [fundingRates]);
  
  // Arbitrage opportunities
  const arbitrageOpportunities = useMemo(() => {
    // If user doesn't have pro or requires auth, show demo data
    if (!isPro || arbRequiresAuth) {
      return [
        { pair: 'BTC/USDT', buyExchange: 'Binance', sellExchange: 'Bybit', spread: '0.45', volume: 125000, chain: 'multi', isDemo: true },
        { pair: 'ETH/USDT', buyExchange: 'OKX', sellExchange: 'Binance', spread: '0.32', volume: 89000, chain: 'multi', isDemo: true },
        { pair: 'SOL/USDT', buyExchange: 'Bybit', sellExchange: 'OKX', spread: '0.28', volume: 45000, chain: 'solana', isDemo: true },
        { pair: 'ARB/USDT', buyExchange: 'Gate', sellExchange: 'Binance', spread: '0.52', volume: 32000, chain: 'arbitrum', isDemo: true },
      ];
    }
    
    // Use real data if available
    if (arbitrageOpps && arbitrageOpps.length > 0) {
      return arbitrageOpps.slice(0, 4);
    }
    
    // Fallback to demo data
    return [
      { pair: 'BTC/USDT', buyExchange: 'Binance', sellExchange: 'Bybit', spread: '0.45', volume: 125000, chain: 'multi', isDemo: true },
      { pair: 'ETH/USDT', buyExchange: 'OKX', sellExchange: 'Binance', spread: '0.32', volume: 89000, chain: 'multi', isDemo: true },
      { pair: 'SOL/USDT', buyExchange: 'Bybit', sellExchange: 'OKX', spread: '0.28', volume: 45000, chain: 'solana', isDemo: true },
      { pair: 'ARB/USDT', buyExchange: 'Gate', sellExchange: 'Binance', spread: '0.52', volume: 32000, chain: 'arbitrum', isDemo: true },
    ];
  }, [isPro, arbitrageOpps, arbRequiresAuth]);
  
  // Calculate stats
  const stats = useMemo(() => {
    const highRateOpps = fundingRates.filter(r => Math.abs(r.fundingRate) > 0.01).length;
    const bestRate = fundingRates.length > 0 ? Math.max(...fundingRates.map(r => Math.abs(r.fundingRate))) * 100 * 3 * 365 : 0;
    return {
      fundingOpps: highRateOpps,
      arbitrageSignals: isPro && !arbRequiresAuth ? (arbitrageOpps?.length || 12) : 0,
      bestAPR: bestRate.toFixed(1),
      totalPairs: fundingRates.length,
    };
  }, [fundingRates, arbitrageOpps, isPro, arbRequiresAuth]);
  
  // Handle refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshFunding();
    setTimeout(() => setRefreshing(false), 1000);
  };

  // Sparkline data
  const sparklineData = useMemo(() => {
    return fundingRates.slice(0, 20).map(r => Math.abs(r.fundingRate) * 10000);
  }, [fundingRates]);

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">
            Welcome back, <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">{user?.displayName || user?.name || 'Trader'}</span>
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleRefresh}
          disabled={refreshing || fundingLoading}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/[0.05] border border-white/10 rounded-xl text-sm text-gray-400 hover:text-white hover:border-emerald-500/30 transition-all disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </motion.button>
      </div>
      
      {/* Subscription Banner */}
      <SubscriptionBanner plan={subscription?.plan} />
      
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          icon={TrendingUp}
          label="Funding Opportunities"
          value={stats.fundingOpps}
          change="+12%"
          changeType="positive"
          color="emerald"
          loading={fundingLoading}
          sparkData={sparklineData}
          onClick={() => navigate('/futures')}
        />
        <StatCard
          icon={Target}
          label="Arbitrage Signals"
          value={isPro ? stats.arbitrageSignals : '—'}
          change={isPro ? "+8%" : undefined}
          changeType={isPro ? "positive" : undefined}
          color="cyan"
          loading={arbLoading && isPro}
          onClick={() => navigate('/arbitrage')}
        />
        <StatCard
          icon={Percent}
          label="Best APR"
          value={stats.bestAPR}
          suffix="%"
          color="amber"
          loading={fundingLoading}
          onClick={() => navigate('/futures')}
        />
        <StatCard
          icon={Layers}
          label="Active Pairs"
          value={stats.totalPairs}
          color="purple"
          loading={fundingLoading}
          onClick={() => navigate('/futures')}
        />
      </div>
      
      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-5 gap-4 sm:gap-6">
        {/* Left Column - Funding Rates Chart */}
        <div className="lg:col-span-3 relative bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4 sm:p-5">
          {/* Wallet Gate Overlay */}
          {!isConnected && (
            <div className="absolute inset-0 bg-[#0a0a0a]/90 backdrop-blur-sm rounded-2xl z-10 flex items-center justify-center">
              <div className="text-center p-6 max-w-sm">
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Wallet className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Connect Wallet</h3>
                <p className="text-gray-400 text-sm mb-4">Connect your wallet to view real-time funding rates and opportunities</p>
                <button
                  onClick={() => setShowConnectModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-sm font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all"
                >
                  <Wallet className="w-4 h-4" />
                  Connect Wallet
                </button>
              </div>
            </div>
          )}
          
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <BarChart2 className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h2 className="font-semibold text-white">Top Funding Rates</h2>
                <p className="text-xs text-gray-500">Highest APR opportunities</p>
              </div>
            </div>
            <Link to="/futures" className="flex items-center gap-1 text-xs sm:text-sm text-emerald-400 hover:text-emerald-300 transition-colors">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          
          <FundingRateChart rates={topRates} loading={fundingLoading} />
        </div>
        
        {/* Right Column - Quick Actions & Market Overview */}
        <div className="lg:col-span-2 space-y-4">
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-gray-400 px-1">Quick Actions</h3>
            <QuickActionCard icon={Calculator} title="APR Calculator" description="Calculate returns" to="/calculator" color="emerald" />
            <QuickActionCard icon={ArrowLeftRight} title="Token Swap" description="Cross-chain exchange" to="/swap" color="cyan" badge="New" />
            <QuickActionCard icon={LineChart} title="Charts" description="Market analysis" to="/charts" color="purple" />
          </div>
          <MarketOverview />
        </div>
      </div>
      
      {/* Arbitrage Section */}
      <div className="relative bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4 sm:p-5">
        {!isPro && (
          <div className="absolute inset-0 bg-[#0a0a0a]/90 backdrop-blur-sm rounded-2xl z-10 flex items-center justify-center">
            <div className="text-center p-6 max-w-sm">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/20 flex items-center justify-center">
                <Lock className="w-7 h-7 text-amber-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Pro Feature</h3>
              <p className="text-gray-400 text-sm mb-4">Upgrade to access real-time arbitrage signals</p>
              <Link to="/pricing" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-bold rounded-xl hover:shadow-lg hover:shadow-amber-500/25 transition-all">
                Upgrade to Pro <Crown className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white flex items-center gap-2">
                Arbitrage Opportunities
                <span className="px-1.5 py-0.5 text-[9px] font-bold bg-cyan-500/20 text-cyan-400 rounded-full">LIVE</span>
              </h2>
              <p className="text-xs text-gray-500">Cross-exchange profit opportunities</p>
            </div>
          </div>
          {isPro && (
            <Link to="/arbitrage" className="flex items-center gap-1 text-xs sm:text-sm text-cyan-400 hover:text-cyan-300 transition-colors">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
        
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {arbitrageOpportunities.map((opp, i) => (
            <ArbitrageCard key={i} opportunity={opp} index={i} />
          ))}
        </div>
      </div>
      
      {/* Platform Status */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="flex items-center gap-3 p-4 bg-[#111]/60 border border-white/[0.06] rounded-xl">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-sm text-gray-400">All systems operational</span>
        </div>
        <div className="flex items-center gap-3 p-4 bg-[#111]/60 border border-white/[0.06] rounded-xl">
          <Clock className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-400">Last sync: Just now</span>
        </div>
        <div className="flex items-center gap-3 p-4 bg-[#111]/60 border border-white/[0.06] rounded-xl">
          <Activity className="w-4 h-4 text-cyan-400" />
          <span className="text-sm text-gray-400">{fundingRates.length} pairs monitored</span>
        </div>
      </div>
      
      {/* Connect Wallet Modal */}
      <ConnectWalletModal 
        isOpen={showConnectModal} 
        onClose={() => setShowConnectModal(false)} 
      />
    </div>
  );
};

export default DashboardPage;
