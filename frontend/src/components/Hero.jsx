import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ShieldCheck, Zap, Lock, Activity, Globe } from "lucide-react";

// --- Unified Background (Fixed Position) ---
// This covers the entire viewport to ensure the "galaxy" blends behind the Swap Card on the right.
const PancakeGalaxyBackground = ({ count = 40 }) => {
  const stars = useMemo(() => {
    return [...Array(count)].map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 2 + 1,
      duration: Math.random() * 3 + 2,
      delay: Math.random() * 2,
    }));
  }, [count]);

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
      {/* 1. Base Layer: PancakeSwap Dark Background */}
      <div className="absolute inset-0 bg-[#08060B]" />

      {/* 2. Gradient Mesh (Purple/Cyan/Dark Blue) */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-[#7645D9]/20 via-[#08060B] to-[#08060B]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-[#1FC7D4]/10 via-[#08060B] to-[#08060B]" />

      {/* 3. Floating "Nebula" Orbs */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-[#7645D9] blur-[150px] opacity-30 mix-blend-screen" 
      />
      
      {/* 4. Stars */}
      {stars.map((star) => (
        <motion.div
          key={star.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
          }}
          animate={{ opacity: [0.2, 0.8, 0.2], scale: [1, 1.3, 1] }}
          transition={{ duration: star.duration, repeat: Infinity, delay: star.delay }}
        />
      ))}
    </div>
  );
};

const Hero = () => {
  const navigate = useNavigate();

  return (
    <>
      {/* Background rendered once, fixed to viewport */}
      <PancakeGalaxyBackground />

      {/* Content Container - Left Aligned */}
      <div className="relative w-full max-w-2xl flex flex-col justify-center py-12 lg:py-24 z-10 px-4 lg:px-0">
        
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="text-left"
        >
          {/* Badge: Pancake Style (Translucent Pill) */}
          <motion.div 
              whileHover={{ scale: 1.02 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#7645D9]/20 border-2 border-[#7645D9] shadow-[0px_0px_10px_rgba(118,69,217,0.3)] mb-6 cursor-default"
          >
              <Activity size={14} className="text-[#9A6AFF]" />
              <span className="text-[#9A6AFF] text-[12px] font-bold uppercase tracking-wide">
                  V3 Private Router Live
              </span>
          </motion.div>

          {/* Headline: "Kanit" style bold typography */}
          <h1 className="text-5xl sm:text-7xl font-black text-[#F4EEFF] leading-[1.1] mb-6 drop-shadow-xl">
            Stop Getting <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1FC7D4] to-[#7645D9]">
               Front-Run.
            </span>
          </h1>

          {/* Subheadline: Pancake "Lavender" Text */}
          <p className="text-[#B8ADD2] text-lg sm:text-xl font-semibold leading-relaxed mb-10 max-w-lg">
            Shield your trades from MEV bots and secure <span className="text-[#1FC7D4] font-bold">0% slippage</span> via our encrypted private relay network.
          </p>
          
          {/* CTA Buttons: The Signature "Pancake" Look (Hard Shadows) */}
          <div className="flex flex-col sm:flex-row items-start gap-4">
              
              {/* Primary Button: Cyan + Hard Shadow */}
              <button 
                  onClick={() => navigate('/swap')}
                  className="group relative bg-[#1FC7D4] text-[#191326] text-lg font-bold px-8 py-4 rounded-2xl 
                             shadow-[0px_4px_0px_0px_#149EAA] 
                             transition-all 
                             active:shadow-none active:translate-y-[4px] 
                             hover:bg-[#53DEE9]
                             w-full sm:w-auto flex items-center justify-center gap-2"
              >
                  Start Swapping
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
              
              {/* Secondary Button: Transparent + Purple Border/Text */}
              <a 
                  href="https://docs.pancakeswap.finance/products/pancakeswap-exchange/trade"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative bg-transparent text-[#1FC7D4] text-lg font-bold px-8 py-4 rounded-2xl 
                             border-2 border-[#1FC7D4]
                             shadow-none
                             transition-all 
                             active:translate-y-[2px]
                             hover:bg-[#1FC7D4]/10
                             w-full sm:w-auto flex items-center justify-center gap-2"
              >
                  <ShieldCheck size={20} />
                  How it Works
              </a>
          </div>

          {/* Trust Features: Small Grid */}
          <div className="mt-12 flex flex-wrap gap-6 text-[#B8ADD2] font-bold text-sm">
              <div className="flex items-center gap-2">
                  <Zap size={18} className="text-[#FFB237]" fill="currentColor" />
                  <span>Instant Settlement</span>
              </div>
              <div className="flex items-center gap-2">
                  <Lock size={18} className="text-[#31D0AA]" />
                  <span>Encrypted Mempool</span>
              </div>
          </div>

        </motion.div>
      </div>
    </>
  );
};

export default Hero;