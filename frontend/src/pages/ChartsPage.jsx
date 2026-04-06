/**
 * Charts Page - Arbot Pro
 * 
 * Professional, mobile-first charts with TradingView integration,
 * spread analytics, and real-time market data.
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart,
  BarChart2,
  TrendingUp,
  TrendingDown,
  Activity,
  RefreshCw,
  ChevronDown,
  Maximize2,
  Clock,
  ArrowUpRight,
  Layers,
  Target,
  Zap,
  Info,
} from 'lucide-react';
import TradingViewChart from '../components/charts/TradingViewChart';
import TradingViewMiniChart from '../components/charts/TradingViewMiniChart';
import { useSpreadHistory } from '../hooks/useCalculator';

// ==========================================
// CONSTANTS
// ==========================================
const ASSETS = [
  { symbol: 'BTC', name: 'Bitcoin', color: '#F7931A' },
  { symbol: 'ETH', name: 'Ethereum', color: '#627EEA' },
  { symbol: 'SOL', name: 'Solana', color: '#00FFA3' },
  { symbol: 'BNB', name: 'BNB', color: '#F3BA2F' },
  { symbol: 'ARB', name: 'Arbitrum', color: '#28A0F0' },
  { symbol: 'MATIC', name: 'Polygon', color: '#8247E5' },
];

const INTERVALS = [
  { value: '1', label: '1m' },
  { value: '5', label: '5m' },
  { value: '15', label: '15m' },
  { value: '60', label: '1H' },
  { value: '240', label: '4H' },
  { value: 'D', label: '1D' },
  { value: 'W', label: '1W' },
];

const PERIODS = [
  { value: '24h', label: '24 Hours' },
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '90d', label: '90 Days' },
];

// ==========================================
// ASSET SELECTOR
// ==========================================
const AssetSelector = ({ selected, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedAsset = ASSETS.find(a => a.symbol === selected) || ASSETS[0];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 px-4 py-2.5 bg-black/30 border border-white/10 rounded-xl hover:border-emerald-500/30 transition-all"
      >
        <div 
          className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
          style={{ backgroundColor: selectedAsset.color }}
        >
          {selectedAsset.symbol.slice(0, 1)}
        </div>
        <span className="font-semibold text-white">{selectedAsset.symbol}/USDT</span>
        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 top-full mt-2 w-56 py-2 bg-[#1a1a1f] border border-white/10 rounded-xl shadow-xl"
          >
            {ASSETS.map((asset) => (
              <button
                key={asset.symbol}
                onClick={() => {
                  onSelect(asset.symbol);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors ${
                  selected === asset.symbol ? 'bg-emerald-500/10' : ''
                }`}
              >
                <div 
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: asset.color }}
                >
                  {asset.symbol.slice(0, 1)}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-white">{asset.symbol}/USDT</p>
                  <p className="text-xs text-gray-500">{asset.name}</p>
                </div>
                {selected === asset.symbol && (
                  <div className="ml-auto w-2 h-2 bg-emerald-500 rounded-full" />
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ==========================================
// INTERVAL TABS
// ==========================================
const IntervalTabs = ({ selected, onSelect }) => (
  <div className="flex items-center gap-1 p-1 bg-black/30 rounded-lg border border-white/5">
    {INTERVALS.map((interval) => (
      <button
        key={interval.value}
        onClick={() => onSelect(interval.value)}
        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
          selected === interval.value
            ? 'bg-gradient-to-br from-emerald-500 to-cyan-500 text-white'
            : 'text-gray-400 hover:text-white hover:bg-white/5'
        }`}
      >
        {interval.label}
      </button>
    ))}
  </div>
);

// ==========================================
// STAT CARD
// ==========================================
const StatCard = ({ label, value, change, icon: Icon, color = 'emerald' }) => {
  const colorClasses = {
    emerald: 'from-emerald-500/20 to-emerald-500/5 border-emerald-500/20 text-emerald-400',
    cyan: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/20 text-cyan-400',
    amber: 'from-amber-500/20 to-amber-500/5 border-amber-500/20 text-amber-400',
    purple: 'from-purple-500/20 to-purple-500/5 border-purple-500/20 text-purple-400',
  };

  return (
    <div className={`bg-gradient-to-br ${colorClasses[color]} border rounded-xl p-4`}>
      <div className="flex items-center gap-2 mb-2">
        {Icon && <Icon className={`w-4 h-4 ${colorClasses[color].split(' ').pop()}`} />}
        <span className="text-xs font-medium text-gray-400">{label}</span>
      </div>
      <p className="text-xl font-bold text-white">{value}</p>
      {change !== undefined && (
        <p className={`text-xs mt-1 ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change).toFixed(2)}%
        </p>
      )}
    </div>
  );
};

// ==========================================
// SPREAD CHART (SVG)
// ==========================================
const SpreadChart = ({ data = [], isLoading }) => {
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
        <p className="text-gray-500 text-sm">No spread history available</p>
      </div>
    );
  }

  const spreads = data.map(d => (d.spread || 0) * 100);
  const minVal = Math.min(...spreads);
  const maxVal = Math.max(...spreads);
  const range = maxVal - minVal || 0.01;

  const width = 100;
  const height = 48;
  const padding = 2;

  const points = spreads.map((val, i) => {
    const x = padding + (i / (spreads.length - 1)) * (width - 2 * padding);
    const y = height - padding - ((val - minVal) / range) * (height - 2 * padding);
    return `${x},${y}`;
  }).join(' ');

  const avgSpread = spreads.reduce((a, b) => a + b, 0) / spreads.length;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48" preserveAspectRatio="none">
        <defs>
          <linearGradient id="spread-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon
          points={`${padding},${height - padding} ${points} ${width - padding},${height - padding}`}
          fill="url(#spread-gradient)"
        />
        <polyline
          points={points}
          fill="none"
          stroke="#06b6d4"
          strokeWidth="0.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      
      <div className="absolute top-2 right-2 text-right">
        <div className="text-[10px] text-cyan-400">Max: {maxVal.toFixed(4)}%</div>
        <div className="text-[10px] text-gray-500">Avg: {avgSpread.toFixed(4)}%</div>
        <div className="text-[10px] text-purple-400">Min: {minVal.toFixed(4)}%</div>
      </div>
    </div>
  );
};

// ==========================================
// MINI ASSET CARDS
// ==========================================
const MiniAssetCard = ({ asset, isActive, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
      isActive 
        ? 'bg-emerald-500/10 border-emerald-500/30' 
        : 'bg-black/30 border-white/5 hover:border-white/10'
    }`}
  >
    <div 
      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
      style={{ backgroundColor: asset.color }}
    >
      {asset.symbol.slice(0, 1)}
    </div>
    <div className="text-left">
      <p className="text-sm font-semibold text-white">{asset.symbol}</p>
      <p className="text-xs text-gray-500">{asset.name}</p>
    </div>
  </motion.button>
);

// ==========================================
// MAIN CHARTS PAGE
// ==========================================
function ChartsPage() {
  const [asset, setAsset] = useState('BTC');
  const [interval, setInterval] = useState('60');
  const [period, setPeriod] = useState('30d');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const { history, isLoading: spreadLoading, refresh } = useSpreadHistory(asset, period, ['binance', 'bybit']);

  const tradingViewSymbol = `BINANCE:${asset}USDT`;

  // Calculate spread stats
  const spreadStats = useMemo(() => {
    if (!history || history.length === 0) {
      return { current: 0, avg: 0, max: 0, min: 0, change: 0 };
    }

    const spreads = history.map(h => (h.spread || 0) * 100);
    const current = spreads[spreads.length - 1] || 0;
    const prev = spreads[spreads.length - 2] || current;
    const avg = spreads.reduce((a, b) => a + b, 0) / spreads.length;

    return {
      current: current.toFixed(4),
      avg: avg.toFixed(4),
      max: Math.max(...spreads).toFixed(4),
      min: Math.min(...spreads).toFixed(4),
      change: ((current - prev) / (prev || 1)) * 100,
    };
  }, [history]);

  // Get latest spread direction
  const latestSpread = useMemo(() => {
    if (!history || history.length === 0) return null;
    return history[history.length - 1];
  }, [history]);

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
            <LineChart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">Advanced Charts</h1>
            <p className="text-sm text-gray-400">Real-time market analysis & spread tracking</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => refresh()}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-300 hover:bg-white/10 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${spreadLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <AssetSelector selected={asset} onSelect={setAsset} />
        <IntervalTabs selected={interval} onSelect={setInterval} />
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          label="Current Spread"
          value={`${spreadStats.current}%`}
          change={spreadStats.change}
          icon={Activity}
          color="emerald"
        />
        <StatCard
          label="Avg Spread"
          value={`${spreadStats.avg}%`}
          icon={BarChart2}
          color="cyan"
        />
        <StatCard
          label="Max Spread"
          value={`${spreadStats.max}%`}
          icon={TrendingUp}
          color="amber"
        />
        <StatCard
          label="Min Spread"
          value={`${spreadStats.min}%`}
          icon={TrendingDown}
          color="purple"
        />
      </div>

      {/* Main Chart */}
      <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h2 className="font-semibold text-white">{asset}/USDT</h2>
              <p className="text-xs text-gray-500">Binance • TradingView</p>
            </div>
          </div>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
        <div className={isFullscreen ? 'h-[600px]' : 'h-[400px] sm:h-[500px]'}>
          <TradingViewChart
            symbol={tradingViewSymbol}
            interval={interval}
            style="1"
            theme="dark"
          />
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Spread History */}
        <div className="lg:col-span-2 bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                <Activity className="w-4 h-4 text-cyan-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Spread History</h3>
                <p className="text-xs text-gray-500">Binance vs Bybit</p>
              </div>
            </div>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-3 py-1.5 text-sm bg-black/30 border border-white/10 rounded-lg text-white focus:outline-none focus:border-emerald-500/50"
            >
              {PERIODS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <SpreadChart data={history} isLoading={spreadLoading} />
          
          {latestSpread && (
            <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span className="text-gray-400">Long:</span>
                <span className="text-white font-medium capitalize">{latestSpread.direction?.long || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-red-400" />
                <span className="text-gray-400">Short:</span>
                <span className="text-white font-medium capitalize">{latestSpread.direction?.short || 'N/A'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Quick Assets */}
        <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4 sm:p-5">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-400" />
            Quick Assets
          </h3>
          <div className="space-y-2">
            {ASSETS.slice(0, 5).map((a) => (
              <MiniAssetCard
                key={a.symbol}
                asset={a}
                isActive={asset === a.symbol}
                onClick={() => setAsset(a.symbol)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Mini Charts Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ASSETS.filter(a => a.symbol !== asset).slice(0, 3).map((a) => (
          <div 
            key={a.symbol}
            className="bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4 cursor-pointer hover:border-emerald-500/20 transition-colors"
            onClick={() => setAsset(a.symbol)}
          >
            <div className="flex items-center gap-2 mb-3">
              <div 
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                style={{ backgroundColor: a.color }}
              >
                {a.symbol.slice(0, 1)}
              </div>
              <span className="font-medium text-white">{a.symbol}/USDT</span>
            </div>
            <div className="h-24">
              <TradingViewMiniChart symbol={`BINANCE:${a.symbol}USDT`} />
            </div>
          </div>
        ))}
      </div>

      {/* Info Section */}
      <div className="bg-[#111]/60 border border-white/[0.06] rounded-2xl p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-white mb-1">About Spread Analysis</h3>
            <p className="text-sm text-gray-400">
              The spread chart shows the price difference between exchanges (Binance vs Bybit). 
              Positive spreads indicate potential long opportunities on Bybit and short on Binance.
              Use this data alongside funding rate analysis to identify optimal arbitrage entry points.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChartsPage;
