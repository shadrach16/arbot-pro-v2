import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

const ScrollingTicker = ({ data = [], loading = false }) => {
  // Double the data for seamless infinite scroll
  const displayData = data.length > 0 ? [...data, ...data] : [];

  if (loading) {
    return (
      <div className="relative overflow-hidden bg-[#0d0d0d] border-y border-white/5 py-3">
        <div className="flex items-center justify-center">
          <div className="animate-pulse text-gray-500 text-sm">Loading market data...</div>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return null;
  }

  return (
    <div className="relative overflow-hidden bg-[#0d0d0d] border-y border-white/5 py-2.5 sm:py-3">
      <div className="flex animate-scroll-x whitespace-nowrap">
        {displayData.map((item, idx) => (
          <div 
            key={idx} 
            className="flex items-center gap-1.5 sm:gap-2 mx-4 sm:mx-6 text-xs sm:text-sm"
          >
            <span className="text-white font-bold">{item.symbol}</span>
            <span className={`font-medium flex items-center gap-0.5 ${
              item.spread >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}>
              {item.spread >= 0 ? (
                <TrendingUp size={12} className="hidden sm:inline" />
              ) : (
                <TrendingDown size={12} className="hidden sm:inline" />
              )}
              {item.spread >= 0 ? '+' : ''}{item.spread.toFixed(3)}%
            </span>
            <span className="text-gray-500 text-[10px] sm:text-xs hidden sm:inline">
              ({item.exchanges})
            </span>
          </div>
        ))}
      </div>
      
      {/* Gradient overlays for smooth edges */}
      <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-16 bg-gradient-to-r from-[#0d0d0d] to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-8 sm:w-16 bg-gradient-to-l from-[#0d0d0d] to-transparent pointer-events-none" />
    </div>
  );
};

export default ScrollingTicker;
