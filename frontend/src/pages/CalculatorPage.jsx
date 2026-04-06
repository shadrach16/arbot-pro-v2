/**
 * Calculator Page - Arbot Pro
 * 
 * Professional, mobile-first backtest calculator with real-time simulation.
 * Features: Configuration, Results metrics, PnL chart, Spread analysis.
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  BarChart2,
  DollarSign,
  Percent,
  Target,
  Activity,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Play,
  Crown,
  Lock,
  Info,
  AlertTriangle,
  CheckCircle,
  ArrowUpDown,
  Layers,
  Zap,
  PieChart,
} from 'lucide-react';
import { calculatorApi } from '../services/api';
import { useCalculatorAssets, useCalculatorExchanges, useSpreadData } from '../hooks/useCalculator';
import { useSubscription } from '../hooks/useSubscription';

// ==========================================
// ANIMATED NUMBER COMPONENT
// ==========================================
const AnimatedNumber = ({ value, prefix = '', suffix = '', decimals = 2, className = '' }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const num = parseFloat(value) || 0;
    const duration = 600;
    const steps = 20;
    const increment = num / steps;
    let current = 0;

    const timer = setInterval(() => {
      current += increment;
      if ((increment > 0 && current >= num) || (increment < 0 && current <= num)) {
        setDisplayValue(num);
        clearInterval(timer);
      } else {
        setDisplayValue(current);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <span className={className}>
      {prefix}{displayValue.toFixed(decimals)}{suffix}
    </span>
  );
};

// ==========================================
// SELECT DROPDOWN
// ==========================================
const SelectDropdown = ({ label, value, options, onChange, icon: Icon, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <label className="text-xs font-medium text-gray-400 mb-1.5 block">{label}</label>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 bg-black/30 border border-white/10 rounded-xl text-left transition-all ${
          disabled 
            ? 'opacity-50 cursor-not-allowed' 
            : 'hover:border-emerald-500/30 focus:border-emerald-500/50'
        }`}
      >
        <div className="flex items-center gap-2">
          {Icon && <Icon className="w-4 h-4 text-gray-500" />}
          <span className="text-white font-medium capitalize">{value || 'Select...'}</span>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 w-full mt-1 py-1 bg-[#1a1a1f] border border-white/10 rounded-xl shadow-xl max-h-48 overflow-auto"
          >
            {options.map((option) => (
              <button
                key={option}
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
                className={`w-full px-3 py-2 text-left text-sm capitalize hover:bg-white/5 transition-colors ${
                  value === option ? 'text-emerald-400 bg-emerald-500/10' : 'text-white'
                }`}
              >
                {option}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ==========================================
// NUMBER INPUT
// ==========================================
const NumberInput = ({ label, value, onChange, min, max, step = 1, prefix, suffix, icon: Icon }) => {
  return (
    <div>
      <label className="text-xs font-medium text-gray-400 mb-1.5 block">{label}</label>
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        )}
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{prefix}</span>
        )}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
          min={min}
          max={max}
          step={step}
          className={`w-full py-2.5 bg-black/30 border border-white/10 rounded-xl text-white font-medium focus:outline-none focus:border-emerald-500/50 transition-colors ${
            prefix ? 'pl-8 pr-4' : Icon ? 'pl-10 pr-4' : 'px-4'
          } ${suffix ? 'pr-10' : ''}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{suffix}</span>
        )}
      </div>
    </div>
  );
};

// ==========================================
// LEVERAGE SLIDER
// ==========================================
const LeverageSlider = ({ value, onChange, max = 10 }) => {
  const leverageOptions = Array.from({ length: max }, (_, i) => i + 1);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-medium text-gray-400">Leverage</label>
        <span className="text-sm font-bold text-emerald-400">{value}x</span>
      </div>
      <div className="flex gap-1">
        {leverageOptions.map((lev) => (
          <button
            key={lev}
            onClick={() => onChange(lev)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
              value === lev
                ? 'bg-gradient-to-br from-emerald-500 to-cyan-500 text-white'
                : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {lev}x
          </button>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// RESULT METRIC CARD
// ==========================================
const MetricCard = ({ label, value, suffix = '', prefix = '', isPositive, isNegative, icon: Icon, color = 'emerald' }) => {
  const colorClasses = {
    emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20',
    cyan: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/20',
    amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/20',
    red: 'from-red-500/20 to-red-500/5 border-red-500/20',
    purple: 'from-purple-500/20 to-purple-500/5 border-purple-500/20',
  };

  const iconColors = {
    emerald: 'text-emerald-400',
    cyan: 'text-cyan-400',
    amber: 'text-amber-400',
    red: 'text-red-400',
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
      <div className={`text-xl sm:text-2xl font-bold ${
        isPositive ? 'text-emerald-400' : isNegative ? 'text-red-400' : 'text-white'
      }`}>
        {prefix}{value}{suffix}
      </div>
    </motion.div>
  );
};

// ==========================================
// PNL CHART (Simple SVG)
// ==========================================
const PnLChart = ({ data = [], isLoading }) => {
  if (isLoading) {
    return (
      <div className="h-48 bg-white/[0.02] rounded-xl animate-pulse flex items-center justify-center">
        <RefreshCw className="w-6 h-6 text-gray-600 animate-spin" />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="h-48 bg-white/[0.02] rounded-xl flex items-center justify-center">
        <p className="text-gray-500 text-sm">Run simulation to see PnL chart</p>
      </div>
    );
  }

  // Handle both field naming conventions (cumulativePnL from real API, pnl from mock)
  const values = data.map(d => d.cumulativePnL ?? d.pnl ?? d.value ?? 0);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  // Use larger viewBox for better resolution
  const width = 400;
  const height = 200;
  const padding = 10;

  const points = values.map((val, i) => {
    const x = padding + (i / Math.max(1, values.length - 1)) * (width - 2 * padding);
    const y = height - padding - ((val - minVal) / range) * (height - 2 * padding);
    return `${x},${y}`;
  }).join(' ');

  const isPositive = values[values.length - 1] >= values[0];
  const gradientId = `pnl-gradient-${Math.random().toString(36).substr(2, 9)}`;

  // Get dates for labels (handle both timestamp and date fields)
  const startDate = data[0]?.date || data[0]?.timestamp?.split('T')[0] || 'Start';
  const endDate = data[data.length - 1]?.date || data[data.length - 1]?.timestamp?.split('T')[0] || 'End';

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity="0.4" />
            <stop offset="100%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        {/* Filled area under the line */}
        <polygon
          points={`${padding},${height - padding} ${points} ${width - padding},${height - padding}`}
          fill={`url(#${gradientId})`}
        />
        {/* Main line */}
        <polyline
          points={points}
          fill="none"
          stroke={isPositive ? '#10b981' : '#ef4444'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Data points */}
        {values.length <= 60 && values.map((val, i) => {
          const x = padding + (i / Math.max(1, values.length - 1)) * (width - 2 * padding);
          const y = height - padding - ((val - minVal) / range) * (height - 2 * padding);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="3"
              fill={isPositive ? '#10b981' : '#ef4444'}
              opacity="0.7"
            />
          );
        })}
      </svg>
      
      {/* Labels */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-between px-2 text-[10px] text-gray-500">
        <span>{startDate}</span>
        <span>{endDate}</span>
      </div>
      
      {/* Min/Max labels */}
      <div className="absolute top-2 right-2 text-right">
        <div className="text-[10px] text-emerald-400">Max: ${maxVal.toFixed(2)}</div>
        <div className="text-[10px] text-red-400">Min: ${minVal.toFixed(2)}</div>
      </div>
    </div>
  );
};

// ==========================================
// SPREAD BAR CHART
// ==========================================
const SpreadBarChart = ({ data = [], isLoading }) => {
  if (isLoading) {
    return (
      <div className="h-32 bg-white/[0.02] rounded-xl animate-pulse" />
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="h-32 bg-white/[0.02] rounded-xl flex items-center justify-center">
        <p className="text-gray-500 text-sm">No spread data available</p>
      </div>
    );
  }

  const maxAbsSpread = Math.max(...data.map(d => Math.abs(d.spread || 0)));
  const scale = maxAbsSpread > 0 ? 50 / maxAbsSpread : 1;

  return (
    <div className="h-32 flex items-end gap-0.5 px-2">
      {data.slice(-30).map((item, i) => {
        const spread = item.spread || 0;
        const height = Math.abs(spread) * scale;
        const isPositive = spread >= 0;
        
        return (
          <div
            key={i}
            className="flex-1 flex flex-col justify-end items-center"
            style={{ height: '100%' }}
          >
            <div
              className={`w-full rounded-t transition-all ${
                isPositive ? 'bg-emerald-500/60' : 'bg-red-500/60'
              }`}
              style={{ height: `${Math.max(height, 2)}%` }}
            />
          </div>
        );
      })}
    </div>
  );
};

// ==========================================
// PROFIT PROBABILITY PIE
// ==========================================
const ProfitProbability = ({ positiveRate = 50, isLoading }) => {
  if (isLoading) {
    return <div className="h-32 w-32 rounded-full bg-white/[0.02] animate-pulse mx-auto" />;
  }

  const positivePercentage = Math.max(0, Math.min(100, positiveRate));
  const negativePercentage = 100 - positivePercentage;
  const circumference = 2 * Math.PI * 40;
  const positiveStroke = (positivePercentage / 100) * circumference;

  return (
    <div className="relative w-32 h-32 mx-auto">
      <svg className="w-full h-full transform -rotate-90">
        <circle
          cx="64"
          cy="64"
          r="40"
          fill="none"
          stroke="rgba(239, 68, 68, 0.3)"
          strokeWidth="12"
        />
        <circle
          cx="64"
          cy="64"
          r="40"
          fill="none"
          stroke="#10b981"
          strokeWidth="12"
          strokeDasharray={`${positiveStroke} ${circumference}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-white">{positivePercentage.toFixed(0)}%</span>
        <span className="text-[10px] text-gray-400">Win Rate</span>
      </div>
    </div>
  );
};

// ==========================================
// PRO UPGRADE BANNER (Dismissible top banner)
// ==========================================
const ProUpgradeBanner = () => {
  const [dismissed, setDismissed] = useState(false);
  
  if (dismissed) return null;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="relative bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-4"
    >
      <button 
        onClick={() => setDismissed(true)}
        className="absolute top-2 right-2 p-1 text-gray-500 hover:text-white transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/30 to-orange-500/20 flex items-center justify-center flex-shrink-0">
            <Crown className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <p className="text-white font-medium text-sm">Unlock Advanced Features</p>
            <p className="text-gray-400 text-xs">Get Pro for unlimited backtests, historical data export, and priority support.</p>
          </div>
        </div>
        <Link
          to="/pricing"
          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold text-sm rounded-lg hover:shadow-lg hover:shadow-amber-500/25 transition-all whitespace-nowrap"
        >
          <Zap className="w-4 h-4" />
          Upgrade to Pro
        </Link>
      </div>
    </motion.div>
  );
};

// ==========================================
// PRO UPGRADE PROMPT (Full page block - keeping for reference)
// ==========================================
const ProUpgradePrompt = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="text-center py-12"
  >
    <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/20 flex items-center justify-center">
      <Lock className="w-10 h-10 text-amber-400" />
    </div>
    <h2 className="text-2xl font-bold text-white mb-3">Pro Feature</h2>
    <p className="text-gray-400 mb-6 max-w-md mx-auto">
      The backtest calculator is available for Pro and Premium subscribers. 
      Upgrade to simulate funding rate arbitrage strategies with historical data.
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
// MAIN CALCULATOR PAGE
// ==========================================
function CalculatorPage() {
  const { subscription } = useSubscription();
  const { assets, isLoading: assetsLoading } = useCalculatorAssets();
  const { exchanges, isLoading: exchangesLoading } = useCalculatorExchanges();

  const hasAccess = subscription?.features?.backtesting || subscription?.plan === 'pro' || subscription?.plan === 'premium';

  // Configuration state
  const [config, setConfig] = useState({
    asset: 'BTC',
    longExchange: 'bybit',
    shortExchange: 'binance',
    capital: 50000,
    leverage: 1,
    period: '30d',
  });

  // Results state
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Get spread data for selected asset
  const { spreads, isLoading: spreadsLoading } = useSpreadData(config.asset);

  // Update asset when assets load
  useEffect(() => {
    if (assets.length > 0 && !config.asset) {
      setConfig(prev => ({ ...prev, asset: assets[0] }));
    }
  }, [assets]);

  // Run backtest
  const handleRunSimulation = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await calculatorApi.runBacktest({
        ...config,
        fees: { makerFee: 0.02, takerFee: 0.05, fundingFee: true },
      });
      
      if (response.data?.success) {
        setResult(response.data.data.result);
        // Show warning if simulated data
        if (response.data.data.simulated || response.data.data.result?.dataWarning) {
          setError(response.data.data.result?.dataWarning || 'Using simulated data due to exchange API issues.');
        }
      } else {
        setError(response.data?.error?.message || 'Simulation failed');
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to run simulation');
    } finally {
      setLoading(false);
    }
  };

  // Calculate derived metrics
  const metrics = useMemo(() => {
    if (!result) {
      return {
        estAPY: 0,
        winRate: 0,
        maxDrawdown: 0,
        sharpeRatio: 0,
        netPnL: 0,
        totalTrades: 0,
        positiveCount: 0,
        negativeCount: 0,
      };
    }

    return {
      estAPY: result.estimatedAPY || result.annualizedReturn || result.apy || 0,
      winRate: result.winRate || (result.profitDays / (result.profitDays + result.lossDays) * 100) || 0,
      maxDrawdown: result.maxDrawdown || 0,
      sharpeRatio: result.sharpeRatio || 0,
      netPnL: result.totalPnL || result.netPnL || 0,
      totalTrades: result.totalTrades || result.periods || 0,
      positiveCount: result.profitDays || result.winningTrades || 0,
      negativeCount: result.lossDays || result.losingTrades || 0,
    };
  }, [result]);

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* Pro Upgrade Banner - Show if no subscription */}
      {!hasAccess && <ProUpgradeBanner />}
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
            <Calculator className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Backtest Calculator</h1>
            <p className="text-sm text-gray-400">Simulate funding rate arbitrage strategies</p>
          </div>
        </div>
      </div>

      {/* Error/Warning Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`flex items-center gap-3 p-4 rounded-xl ${
              error.includes('simulated') || error.includes('Data completeness')
                ? 'bg-amber-500/10 border border-amber-500/20'
                : 'bg-red-500/10 border border-red-500/20'
            }`}
          >
            {error.includes('simulated') || error.includes('Data completeness') ? (
              <Info className="w-5 h-5 text-amber-400 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
            )}
            <p className={`text-sm ${
              error.includes('simulated') || error.includes('Data completeness')
                ? 'text-amber-400'
                : 'text-red-400'
            }`}>{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-[340px_1fr] gap-4 sm:gap-6">
        {/* Configuration Panel */}
        <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4 sm:p-5">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" />
            Configuration
          </h2>

          <div className="space-y-4">
            {/* Asset */}
            <SelectDropdown
              label="Asset"
              value={config.asset}
              options={assets.length > 0 ? assets : ['BTC', 'ETH', 'SOL', 'BNB', 'ARB']}
              onChange={(val) => setConfig(prev => ({ ...prev, asset: val }))}
              icon={Target}
              disabled={assetsLoading}
            />

            {/* Long Exchange */}
            <SelectDropdown
              label="Long (Buy)"
              value={config.longExchange}
              options={exchanges.length > 0 ? exchanges : ['binance', 'bybit', 'okx']}
              onChange={(val) => setConfig(prev => ({ ...prev, longExchange: val }))}
              icon={TrendingUp}
              disabled={exchangesLoading}
            />

            {/* Short Exchange */}
            <SelectDropdown
              label="Short (Sell)"
              value={config.shortExchange}
              options={exchanges.length > 0 ? exchanges : ['binance', 'bybit', 'okx']}
              onChange={(val) => setConfig(prev => ({ ...prev, shortExchange: val }))}
              icon={TrendingDown}
              disabled={exchangesLoading}
            />

            {/* Capital */}
            <NumberInput
              label="Capital (USD)"
              value={config.capital}
              onChange={(val) => setConfig(prev => ({ ...prev, capital: val }))}
              min={100}
              max={1000000}
              step={1000}
              prefix="$"
            />

            {/* Leverage */}
            <LeverageSlider
              value={config.leverage}
              onChange={(val) => setConfig(prev => ({ ...prev, leverage: val }))}
              max={10}
            />

            {/* Period */}
            <SelectDropdown
              label="Backtest Period"
              value={config.period}
              options={['24h', '7d', '30d', '90d']}
              onChange={(val) => setConfig(prev => ({ ...prev, period: val }))}
            />

            {/* Run Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleRunSimulation}
              disabled={loading || config.longExchange === config.shortExchange}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  RUN SIMULATION
                </>
              )}
            </motion.button>

            {config.longExchange === config.shortExchange && (
              <p className="text-xs text-amber-400 text-center">
                Long and short exchanges must be different
              </p>
            )}
          </div>
        </div>

        {/* Results Panel */}
        <div className="space-y-4 sm:space-y-6">
          {/* Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            <MetricCard
              label="Est. APY"
              value={metrics.estAPY.toFixed(2)}
              suffix="%"
              isPositive={metrics.estAPY > 0}
              isNegative={metrics.estAPY < 0}
              icon={Percent}
              color={metrics.estAPY >= 0 ? 'emerald' : 'red'}
            />
            <MetricCard
              label="Win Rate"
              value={metrics.winRate.toFixed(0)}
              suffix="%"
              icon={Target}
              color="cyan"
            />
            <MetricCard
              label="Max Drawdown"
              value={Math.abs(metrics.maxDrawdown).toFixed(2)}
              prefix="-$"
              icon={TrendingDown}
              color="red"
            />
            <MetricCard
              label="Sharpe Ratio"
              value={metrics.sharpeRatio.toFixed(1)}
              icon={BarChart2}
              color="purple"
            />
            <MetricCard
              label="Net PnL"
              value={Math.abs(metrics.netPnL).toFixed(2)}
              prefix={metrics.netPnL >= 0 ? '$' : '-$'}
              isPositive={metrics.netPnL > 0}
              isNegative={metrics.netPnL < 0}
              icon={DollarSign}
              color={metrics.netPnL >= 0 ? 'emerald' : 'red'}
            />
            <MetricCard
              label="Total Trades"
              value={metrics.totalTrades}
              suffix=""
              icon={Activity}
              color="amber"
            />
          </div>

          {/* PnL Chart */}
          <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                Cumulative PnL
              </h3>
              {result && (
                <span className={`text-sm font-bold ${metrics.netPnL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {metrics.netPnL >= 0 ? '+' : ''}${metrics.netPnL.toFixed(2)}
                </span>
              )}
            </div>
            <PnLChart data={result?.pnlHistory || result?.history} isLoading={loading} />
          </div>

          {/* Charts Row */}
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Spread Volatility */}
            <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4">
              <h3 className="font-semibold text-white text-sm mb-3 flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-cyan-400" />
                Spread Volatility (bps)
              </h3>
              <SpreadBarChart data={spreads} isLoading={spreadsLoading} />
            </div>

            {/* Profit Probability */}
            <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4">
              <h3 className="font-semibold text-white text-sm mb-3 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-purple-400" />
                Profit Probability
              </h3>
              <ProfitProbability
                positiveRate={metrics.winRate}
                isLoading={loading && !result}
              />
              <div className="flex justify-center gap-4 mt-3 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-gray-400">Positive</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-red-500" />
                  <span className="text-gray-400">Negative</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-white mb-1">How It Works</h3>
            <p className="text-sm text-gray-400">
              This calculator simulates a funding rate arbitrage strategy by going long on one exchange and short on another.
              It uses historical funding rate data to estimate potential returns, accounting for trading fees and funding payments.
              Results are based on historical data and do not guarantee future performance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CalculatorPage;
