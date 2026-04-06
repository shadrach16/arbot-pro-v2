import React from "react";
import { ArrowRight } from "lucide-react";
import { CryptoIcon } from "./Icons";

const Featured = () => {
  return (
    <div className="py-16 max-w-6xl mx-auto px-4 relative z-20">
      <h2 className="text-[#f4eeff] text-2xl md:text-3xl font-black mb-10">Featured on Fantokenswap</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Perpetuals Card */}
        <div className="bg-[#27262c] rounded-[32px] p-8 border border-[#383241] flex flex-col justify-between hover:border-[#7645D9] transition-colors">
          <div className="flex justify-between items-start mb-8">
            <h3 className="text-[#9A6AFF] text-2xl font-black">Perpetuals</h3>
          </div>
          
          <div className="space-y-6">
            {/* BTC Row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <CryptoIcon symbol="BTC" />
                <div>
                  <div className="text-[#f4eeff] font-bold text-lg">BTC</div>
                  <div className="text-[#f4eeff] font-bold text-sm">$87,699.78 <span className="text-[#ED4B9E]">-0.59%</span></div>
                </div>
              </div>
              <div className="bg-[#1fc7d4]/10 text-[#1fc7d4] px-4 py-2 rounded-full text-xs font-black uppercase">Up to 1001x leverage</div>
            </div>

            {/* ETH Row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <CryptoIcon symbol="ETH" />
                <div>
                  <div className="text-[#f4eeff] font-bold text-lg">ETH</div>
                  <div className="text-[#f4eeff] font-bold text-sm">$2,964.74 <span className="text-[#ED4B9E]">-0.50%</span></div>
                </div>
              </div>
              <div className="bg-[#1fc7d4]/10 text-[#1fc7d4] px-4 py-2 rounded-full text-xs font-black uppercase">Up to 250x leverage</div>
            </div>
          </div>
        </div>

        {/* Prediction Card */}
        <div className="bg-[#27262c] rounded-[32px] p-8 border border-[#383241] flex flex-col justify-between hover:border-[#ED4B9E] transition-colors">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-[#9A6AFF] text-2xl font-black">Prediction</h3>
            <a href="https://pancakeswap.finance/prediction" target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[#1fc7d4] font-bold text-base hover:underline">
              Play Now <ArrowRight size={18} strokeWidth={3}/>
            </a>
          </div>

          <div className="space-y-6">
            {/* BNB Price */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <CryptoIcon symbol="BNB" />
                <div className="text-[#f4eeff] font-black text-2xl">BNBUSD</div>
              </div>
              <div className="bg-[#ED4B9E]/10 text-[#ED4B9E] px-4 py-2 rounded-xl text-lg font-black">$849.33 -0.38%</div>
            </div>

            {/* Last Winner */}
            <div className="flex items-center justify-between bg-[#372f47] p-4 rounded-2xl border border-[#383241]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#1fc7d4] to-[#7645D9] shadow-inner"></div>
                <div>
                  <div className="text-[#b8add2] text-xs font-bold uppercase tracking-wider">Last Top Winner</div>
                  <div className="text-[#f4eeff] font-bold text-sm font-mono">0xd8b5...8e6c</div>
                </div>
              </div>
              <div className="text-[#191326] font-black text-sm bg-[#1fc7d4] px-4 py-2 rounded-xl shadow-[0_2px_0_0_#158c94]">+258.6 BNB</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Featured;