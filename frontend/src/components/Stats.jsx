import React from "react";
import { SocialIcon } from "./Icons"; // Assumes SocialIcon is in Icons.jsx

const Stats = () => {
  return (
    <div className="relative z-20 py-20 text-center overflow-hidden">
      
      {/* Modern DeFi Visual Element */}
      <div className="flex justify-center mb-[-40px] relative z-10 pointer-events-none">
        <div className="w-[200px] md:w-[280px] h-[200px] md:h-[280px] relative">
          {/* Animated rings */}
          <div className="absolute inset-0 rounded-full border-2 border-[#1fc7d4]/30 animate-pulse" />
          <div className="absolute inset-4 rounded-full border-2 border-[#7645D9]/30 animate-ping" style={{ animationDuration: '3s' }} />
          <div className="absolute inset-8 rounded-full border-2 border-[#ED4B9E]/30 animate-pulse" style={{ animationDelay: '0.5s' }} />
          {/* Center icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 md:w-24 md:h-24 bg-gradient-to-br from-[#1fc7d4] to-[#7645D9] rounded-full flex items-center justify-center shadow-lg shadow-[#1fc7d4]/20">
              <span className="text-3xl md:text-4xl">🔄</span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-20 container mx-auto px-4 mt-8">
        {/* 2. Headline - Updated to be honest */}
        <h2 className="text-[#f4eeff] text-3xl md:text-5xl font-black mb-12 tracking-tight">
          Multi-Chain <span className="text-[#1fc7d4]">Swaps.</span> One <span className="text-[#7645D9]">Platform.</span>
        </h2>

        {/* 3. Stats Cards - Now with real/honest data */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto mb-16">
          {[
            { title: "Supported Networks", val: "4", sub: "ETH, BSC, Polygon, Solana", color: "text-[#1fc7d4]" },
            { title: "Token Pairs", val: "50+", sub: "And growing", color: "text-[#7645D9]" },
            { title: "Swap Speed", val: "~15s", sub: "Average confirmation", color: "text-[#1fc7d4]" },
            { title: "Platform Status", val: "Beta", sub: "Early access", color: "text-[#ED4B9E]" },
          ].map((stat, i) => (
            <div key={i} className="bg-[#27262c] rounded-[32px] p-8 border-b-4 border-[#383241] flex flex-col items-center justify-center min-h-[160px] hover:border-[#1fc7d4]/50 transition-all">
              <p className="text-[#b8add2] font-bold text-sm uppercase tracking-wide mb-1">{stat.title}</p>
              <h3 className={`text-4xl font-black ${stat.color} mb-1`}>{stat.val}</h3>
              {stat.sub && <p className="text-[#6b617b] text-xs font-bold">{stat.sub}</p>}
            </div>
          ))}
        </div>

        {/* 4. Social Icons Row */}
        <div className="flex flex-wrap justify-center gap-8 md:gap-12 opacity-80 hover:opacity-100 transition-opacity">
            {["X", "Telegram", "Discord", "Instagram", "Youtube"].map((name) => (
                <div key={name} className="group flex flex-col items-center gap-2">
                    <SocialIcon name={name} />
                    <span className="text-[#b8add2] text-xs font-bold opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                        {name}
                    </span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default Stats;