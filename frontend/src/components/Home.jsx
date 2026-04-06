import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ConnectWalletModal from "./ConnectWalletModal";
import { ArrowRight, ArrowUp, ExternalLink, TrendingUp } from "lucide-react";

// Import home page components
import {
  ScrollingTicker,
  MarketScanner,
  ChartSection,
  FeatureGrid,
  PricingSection,
  StatsSection,
  AboutSection,
  CTASection,
} from "./landing";

// Import custom hook for real market data
import useMarketData from "../hooks/useMarketData";

// ===========================================
// ANIMATED BACKGROUND
// ===========================================
const AnimatedBackground = () => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
    <div className="absolute inset-0 bg-[#0a0a0a]" />
    <div className="absolute top-0 left-1/4 w-[400px] sm:w-[600px] h-[400px] sm:h-[600px] bg-emerald-500/5 rounded-full blur-[150px] sm:blur-[180px]" />
    <div className="absolute bottom-0 right-1/4 w-[300px] sm:w-[500px] h-[300px] sm:h-[500px] bg-cyan-500/5 rounded-full blur-[120px] sm:blur-[150px]" />
    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px] sm:bg-[size:50px_50px]" />
  </div>
);

// ===========================================
// HERO SECTION
// ===========================================
const HeroSection = () => (
  <section className="container mx-auto px-4 lg:px-8 pt-6 pb-8 sm:pt-8 sm:pb-12 lg:pt-16 lg:pb-20">
    <div className="max-w-4xl mx-auto text-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 mb-4 sm:mb-6"
      >
        <TrendingUp size={14} className="text-emerald-400 sm:w-[16px] sm:h-[16px]" />
        <span className="text-emerald-400 text-xs sm:text-sm font-medium">Trusted by 1,200+ traders</span>
      </motion.div>

      <motion.h1 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.1 }} 
        className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.1] mb-4 sm:mb-6 px-2"
      >
        The best tools to make money with{" "}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
          arbitrage
        </span>
      </motion.h1>

      <motion.p 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.2 }} 
        className="text-gray-400 text-sm sm:text-base lg:text-lg max-w-2xl mx-auto mb-6 sm:mb-8 leading-relaxed px-4"
      >
        Arbbot Pro is a leading analytical platform for crypto arbitrage traders, offering powerful tools for identifying market inefficiencies and profitable spreads on Spot, CEX, DEX, and Futures markets, with 24/7 monitoring of thousands of assets.
      </motion.p>

      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.3 }} 
        className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 px-4"
      >
        <Link 
          to="/signup" 
          className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          Start For Free <ArrowRight size={16} className="sm:w-[18px] sm:h-[18px]" />
        </Link>
        <Link 
          to="/dashboard" 
          className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-white/5 border border-white/10 text-white font-semibold rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
        >
          Explore Now <ExternalLink size={14} className="sm:w-[16px] sm:h-[16px]" />
        </Link>
      </motion.div>
    </div>
    
    <motion.p 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      transition={{ delay: 0.4 }} 
      className="text-center text-gray-500 text-xs sm:text-sm max-w-2xl mx-auto mt-6 sm:mt-8 px-4"
    >
      Experienced arbitrageur or beginner trader? Arbbot Pro offers a wide range of tools suitable for users with different experience levels.
    </motion.p>
  </section>
);

// ===========================================
// TERMINAL DASHBOARD SECTION
// ===========================================
const TerminalDashboard = ({ marketData, isLive, loading, onRefresh }) => (
  <section className="container mx-auto px-4 lg:px-8 py-8 sm:py-12 lg:py-20">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      <MarketScanner 
        data={marketData} 
        isLive={isLive} 
        loading={loading}
        onRefresh={onRefresh}
      />
      <ChartSection />
    </div>
  </section>
);

// ===========================================
// MAIN HOME COMPONENT
// ===========================================
function Home() {
  const [showModal, setShowModal] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  // Use real market data hook
  const { data: marketData, loading, isLive, refresh } = useMarketData({
    autoRefresh: true,
    refreshInterval: 30000,
    simulateLive: true,
  });

  // Handle scroll for scroll-to-top button
  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <div className="min-h-screen bg-[#0a0a0a] font-sans overflow-x-hidden flex flex-col relative">
      <AnimatedBackground />
      
      {/* Global Styles */}
      <style>{`
        @keyframes scroll-x {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll-x {
          animation: scroll-x 30s linear infinite;
        }
        .scrollbar-thin::-webkit-scrollbar { width: 4px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
      `}</style>
      
      <div className="relative flex-grow flex flex-col z-10">
        <Navbar onConnect={() => setShowModal(true)} />

        <main className="flex-grow">
          {/* Hero Section */}
          <HeroSection />
          
          {/* Scrolling Ticker with Real Data */}
          <ScrollingTicker data={marketData} loading={loading} />
          
          {/* Terminal Dashboard with Real Data */}
          <TerminalDashboard 
            marketData={marketData}
            isLive={isLive}
            loading={loading}
            onRefresh={refresh}
          />
          
          {/* Feature Grid */}
          <FeatureGrid />
          
          {/* Stats Section */}
          <StatsSection />
          
          {/* Pricing Section */}
          <PricingSection />
          
          {/* About Section */}
          <AboutSection />
          
          {/* CTA Section */}
          <CTASection />
        </main>

        <Footer />
      </div>

      {/* Scroll to Top Button */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: 20 }} 
            onClick={scrollToTop} 
            className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 z-40 bg-emerald-500 hover:bg-emerald-600 text-white p-2.5 sm:p-3 rounded-xl shadow-lg transition-all" 
            aria-label="Scroll to top"
          >
            <ArrowUp size={20} className="sm:w-[24px] sm:h-[24px]" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Wallet Modal */}
      <ConnectWalletModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
}

export default Home;
