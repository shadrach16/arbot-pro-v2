// src/pages/ComingSoon.js
import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { 
  Clock, ArrowLeft, Rocket, Zap, ExternalLink,
  ArrowRightLeft, Layers, CandlestickChart, Coins, BarChart3
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// Feature info with external links to PancakeSwap/other platforms
const FEATURE_INFO = {
  limit: {
    title: "Limit Orders",
    description: "Set your target price and let the system execute your trade automatically when the market reaches your desired rate.",
    icon: <CandlestickChart size={48} className="text-[#1fc7d4]" />,
    externalLink: "https://pancakeswap.finance/swap?showTradingReward=true&inputCurrency=BNB&outputCurrency=0x55d398326f99059ff775485246999027b3197955",
    externalName: "PancakeSwap",
  },
  liquidity: {
    title: "Liquidity Pools",
    description: "Provide liquidity to earn trading fees and rewards. Add your tokens to liquidity pools and earn passive income.",
    icon: <Layers size={48} className="text-[#7645D9]" />,
    externalLink: "https://pancakeswap.finance/liquidity",
    externalName: "PancakeSwap",
  },
  pools: {
    title: "Staking Pools",
    description: "Stake your tokens in our pools to earn rewards. Choose from flexible or locked staking options.",
    icon: <Coins size={48} className="text-[#ed4b9e]" />,
    externalLink: "https://pancakeswap.finance/pools",
    externalName: "PancakeSwap",
  },
  farms: {
    title: "Yield Farms",
    description: "Farm yield by staking LP tokens. Earn additional tokens on top of trading fees from liquidity provision.",
    icon: <BarChart3 size={48} className="text-green-400" />,
    externalLink: "https://pancakeswap.finance/farms",
    externalName: "PancakeSwap",
  },
  bridge: {
    title: "Cross-Chain Bridge",
    description: "Bridge your assets across different blockchains seamlessly. Transfer tokens between Ethereum, BSC, Polygon, and Solana.",
    icon: <ArrowRightLeft size={48} className="text-blue-400" />,
    externalLink: "https://www.portalbridge.com/",
    externalName: "Portal Bridge",
  },
  default: {
    title: "New Feature",
    description: "We're working hard to bring you this exciting new feature. Stay tuned for updates!",
    icon: <Rocket size={48} className="text-[#1fc7d4]" />,
    externalLink: null,
    externalName: null,
  }
};

const ComingSoon = () => {
  const [searchParams] = useSearchParams();
  const feature = searchParams.get("feature") || "default";
  const info = FEATURE_INFO[feature] || FEATURE_INFO.default;

  return (
    <div className="min-h-screen bg-[#08060B] font-sans selection:bg-[#7645D9] selection:text-white overflow-x-hidden flex flex-col">
      
      {/* Background */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-[#7645D9]/15 rounded-full blur-[180px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#1fc7d4]/10 rounded-full blur-[180px]" />
        <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] bg-[#ed4b9e]/10 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 flex-grow flex flex-col">
        <Navbar />
        
        <main className="flex-grow container mx-auto px-4 lg:px-8 flex items-center justify-center py-16">
          <div className="max-w-xl w-full text-center">
            
            {/* Icon */}
            <div className="w-24 h-24 md:w-32 md:h-32 mx-auto mb-8 rounded-full bg-[#27262c] border border-[#383241] flex items-center justify-center shadow-2xl">
              {info.icon}
            </div>

            {/* Coming Soon Badge */}
            <div className="inline-flex items-center gap-2 bg-[#1fc7d4]/10 border border-[#1fc7d4]/30 text-[#1fc7d4] px-4 py-2 rounded-full text-sm font-bold mb-6">
              <Clock size={16} />
              Coming Soon
            </div>
            
            {/* Title */}
            <h1 className="text-3xl md:text-5xl font-black text-white mb-4">
              {info.title}
            </h1>
            
            {/* Description */}
            <p className="text-[#b8add2] text-lg mb-8 max-w-md mx-auto">
              {info.description}
            </p>

            {/* Progress Indicator */}
            <div className="bg-[#27262c] border border-[#383241] rounded-2xl p-6 mb-8">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[#b8add2] text-sm font-bold">Development Progress</span>
                <span className="text-[#1fc7d4] font-bold">In Progress</span>
              </div>
              <div className="h-2 bg-[#191326] rounded-full overflow-hidden">
                <div className="h-full w-2/3 bg-gradient-to-r from-[#1fc7d4] to-[#7645D9] rounded-full animate-pulse" />
              </div>
              <p className="text-[#5c546b] text-xs mt-3">
                Our team is actively working on this feature
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/"
                className="flex items-center justify-center gap-2 bg-[#27262c] hover:bg-[#383241] text-white font-bold py-3.5 px-6 rounded-2xl border border-[#383241] transition-all"
              >
                <ArrowLeft size={18} />
                Back to Home
              </Link>
              
              {info.externalLink && (
                <a
                  href={info.externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#1fc7d4] to-[#7645D9] hover:opacity-90 text-white font-bold py-3.5 px-6 rounded-2xl transition-all"
                >
                  Use on {info.externalName}
                  <ExternalLink size={16} />
                </a>
              )}
            </div>

            {/* Newsletter Signup Teaser */}
            <div className="mt-12 p-6 bg-[#191326]/50 border border-[#383241] rounded-2xl">
              <div className="flex items-center justify-center gap-2 text-[#b8add2] mb-2">
                <Zap size={16} className="text-yellow-400" />
                <span className="text-sm font-bold">Want to be notified?</span>
              </div>
              <p className="text-[#5c546b] text-xs">
                Follow us on social media for updates on new feature releases
              </p>
            </div>

            {/* Alternative Options */}
            <div className="mt-8">
              <p className="text-[#5c546b] text-sm mb-4">In the meantime, try these features:</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  to="/swap"
                  className="px-4 py-2 bg-[#27262c] hover:bg-[#383241] text-white text-sm font-semibold rounded-xl border border-[#383241] transition-all"
                >
                  🔄 Swap Tokens
                </Link>
                <Link
                  to="/airdrop"
                  className="px-4 py-2 bg-[#7645D9]/20 hover:bg-[#7645D9]/30 text-[#1fc7d4] text-sm font-semibold rounded-xl border border-[#7645D9]/30 transition-all"
                >
                  🎁 Claim Airdrop
                </Link>
                <Link
                  to="/portfolio"
                  className="px-4 py-2 bg-[#27262c] hover:bg-[#383241] text-white text-sm font-semibold rounded-xl border border-[#383241] transition-all"
                >
                  💼 View Portfolio
                </Link>
              </div>
            </div>

          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default ComingSoon;
