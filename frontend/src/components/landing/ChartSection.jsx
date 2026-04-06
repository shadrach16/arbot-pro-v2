import React from "react";
import { Link } from "react-router-dom";
import { BarChart3, Activity, Lock, ChevronRight, TrendingUp } from "lucide-react";

const ChartSection = () => {
  return (
    <div className="bg-[#0a0a0a] border border-white/10 rounded-lg overflow-hidden">
      {/* Chart Header */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2 bg-[#111] border-b border-white/10">
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="text-white font-mono text-xs sm:text-sm">BTCUSDT / USD</span>
          <div className="flex items-center gap-1 sm:gap-2">
            <button className="p-1 sm:p-1.5 hover:bg-white/10 rounded">
              <BarChart3 size={12} className="text-gray-400 sm:w-[14px] sm:h-[14px]" />
            </button>
            <button className="p-1 sm:p-1.5 hover:bg-white/10 rounded">
              <Activity size={12} className="text-gray-400 sm:w-[14px] sm:h-[14px]" />
            </button>
          </div>
        </div>
        <span className="text-gray-500 text-[10px] sm:text-xs">Indicators</span>
      </div>
      
      {/* Chart Locked State */}
      <div className="relative h-[280px] sm:h-[350px] flex items-center justify-center bg-gradient-to-br from-[#0a0a0a] to-[#0f0f0f]">
        {/* Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] sm:bg-[size:30px_30px] opacity-30" />
        
        {/* Fake chart lines for visual effect */}
        <svg className="absolute inset-0 w-full h-full opacity-10" preserveAspectRatio="none">
          <path 
            d="M0,150 Q50,100 100,120 T200,80 T300,100 T400,60 T500,90 T600,50" 
            fill="none" 
            stroke="#10b981" 
            strokeWidth="2"
          />
          <path 
            d="M0,200 Q50,180 100,190 T200,150 T300,170 T400,130 T500,160 T600,120" 
            fill="none" 
            stroke="#3b82f6" 
            strokeWidth="1.5"
            strokeDasharray="5,5"
          />
        </svg>
        
        {/* Lock Overlay */}
        <div className="text-center z-10 px-4">
          <div className="w-14 h-14 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4 rounded-xl sm:rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-sm">
            <Lock size={24} className="text-gray-500 sm:w-[32px] sm:h-[32px]" />
          </div>
          <h3 className="text-white font-bold text-sm sm:text-lg mb-1 sm:mb-2">ENCRYPTED DATA STREAM</h3>
          <p className="text-gray-500 text-xs sm:text-sm mb-3 sm:mb-4">PRO ACCESS REQUIRED</p>
          <Link 
            to="/pricing" 
            className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm rounded-lg transition-colors"
          >
            UPGRADE TO PRO <ChevronRight size={14} className="sm:w-[16px] sm:h-[16px]" />
          </Link>
        </div>
      </div>
      
      {/* Mini Stats Bar */}
      <div className="grid grid-cols-3 gap-2 p-3 sm:p-4 bg-[#0d0d0d] border-t border-white/5">
        <div className="text-center">
          <div className="text-[10px] sm:text-xs text-gray-500 mb-0.5">24h Volume</div>
          <div className="text-xs sm:text-sm text-white font-bold">$48.2B</div>
        </div>
        <div className="text-center border-x border-white/5">
          <div className="text-[10px] sm:text-xs text-gray-500 mb-0.5">24h Change</div>
          <div className="text-xs sm:text-sm text-emerald-400 font-bold flex items-center justify-center gap-1">
            <TrendingUp size={10} className="sm:w-[12px] sm:h-[12px]" />
            +2.34%
          </div>
        </div>
        <div className="text-center">
          <div className="text-[10px] sm:text-xs text-gray-500 mb-0.5">Market Cap</div>
          <div className="text-xs sm:text-sm text-white font-bold">$1.2T</div>
        </div>
      </div>
    </div>
  );
};

export default ChartSection;
