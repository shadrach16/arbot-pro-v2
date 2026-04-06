import React, { useState, useEffect } from "react";
import { Star, Zap, Database, RefreshCw, TrendingUp, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

const MarketScanner = ({ data = [], isLive = false, loading = false, onRefresh }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-[#0a0a0a] border border-white/10 rounded-lg overflow-hidden">
      {/* Terminal Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-3 sm:px-4 py-2 bg-[#111] border-b border-white/10 gap-2 sm:gap-0">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-red-500/80" />
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-yellow-500/80" />
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-green-500/80" />
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Zap size={12} className="text-emerald-400 sm:w-[14px] sm:h-[14px]" />
            <span className="text-white font-mono text-xs sm:text-sm font-bold">ARBBOT PRO TERMINAL v4.0</span>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${isLive ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'}`} />
            <span className="text-emerald-400 text-[10px] sm:text-xs font-mono">
              {isLive ? 'LIVE_FEED' : 'OFFLINE'}
            </span>
          </div>
          <span className="text-white text-[10px] sm:text-xs font-mono hidden sm:block">
            {currentTime.toLocaleTimeString()}
          </span>
        </div>
      </div>
      
      {/* Scanner Title */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Database size={12} className="text-gray-500 sm:w-[14px] sm:h-[14px]" />
          <span className="text-gray-400 font-mono text-xs sm:text-sm">MARKET_SCANNER</span>
        </div>
        {onRefresh && (
          <button 
            onClick={onRefresh}
            className="p-1.5 hover:bg-white/5 rounded transition-colors"
            disabled={loading}
          >
            <RefreshCw size={14} className={`text-gray-500 ${loading ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>
      
      {/* Table Header */}
      <div className="grid grid-cols-3 px-3 sm:px-4 py-2 border-b border-white/5 text-[10px] sm:text-xs text-gray-500 font-mono uppercase">
        <span>Asset</span>
        <span className="text-center">Spread</span>
        <span className="text-right">Est_APY</span>
      </div>
      
      {/* Table Body */}
      <div className="max-h-[280px] sm:max-h-[350px] overflow-y-auto scrollbar-thin">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw size={20} className="text-emerald-400 animate-spin" />
          </div>
        ) : data.length === 0 ? (
          <div className="text-center py-12 text-gray-500 text-sm">
            No data available
          </div>
        ) : (
          data.map((item, idx) => (
            <div 
              key={idx} 
              className="grid grid-cols-3 px-3 sm:px-4 py-2 sm:py-2.5 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                {idx < 3 && <Star size={10} className="text-yellow-400 fill-yellow-400 sm:w-[12px] sm:h-[12px]" />}
                <span className="text-white font-medium text-xs sm:text-sm">{item.symbol}</span>
              </div>
              <div className="flex items-center justify-center gap-1">
                <TrendingUp size={10} className="text-emerald-400 hidden sm:inline" />
                <span className="text-emerald-400 font-mono font-bold text-xs sm:text-sm">
                  {item.spread.toFixed(3)}%
                </span>
              </div>
              <span className="text-right text-gray-400 font-mono text-xs sm:text-sm">
                {item.apy.toFixed(1)}%
              </span>
            </div>
          ))
        )}
      </div>
      
      {/* Footer */}
      <div className="px-3 sm:px-4 py-2 sm:py-3 bg-[#0d0d0d] border-t border-white/5">
        <Link 
          to="/dashboard/arbitrage"
          className="flex items-center justify-center gap-2 w-full py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-medium text-xs sm:text-sm rounded-lg transition-colors"
        >
          View All Opportunities <ExternalLink size={14} />
        </Link>
      </div>
    </div>
  );
};

export default MarketScanner;
