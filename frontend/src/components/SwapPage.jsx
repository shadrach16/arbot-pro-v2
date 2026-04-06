/**
 * Token Swap Page - Professional Redesign
 * 
 * Dark theme swap interface with professional styling.
 */

import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SwapInterface from "../components/SwapInterface";
import { ArrowUp, Cookie, ArrowRightLeft, Shield, Zap, TrendingUp, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const SwapPage = () => {
  // --- STATE MANAGEMENT ---
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showCookieConsent, setShowCookieConsent] = useState(false);

  // --- HANDLERS & EFFECTS ---

  // 1. Handle Scroll Visibility
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 2. Handle Cookie Initialization
  useEffect(() => {
    const consent = localStorage.getItem("cookieConsent");
    if (!consent) {
      const timer = setTimeout(() => setShowCookieConsent(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  // 3. Action: Scroll to Top
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // 4. Action: Accept Cookies
  const acceptCookies = () => {
    localStorage.setItem("cookieConsent", "true");
    setShowCookieConsent(false);
  };

  // Function to handle wallet connection (passed to Navbar)
  const handleConnectFn = () => {
    console.log("Open wallet modal from swap page");
  };

  // --- BACKGROUND PARTICLES ---
  const particles = useMemo(() => {
    return [...Array(50)].map((_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 5,
      duration: Math.random() * 10 + 15
    }));
  }, []);

  // Feature cards data
  const features = [
    { icon: Shield, label: "Secure", desc: "Multi-sig protection" },
    { icon: Zap, label: "Fast", desc: "<3s execution" },
    { icon: TrendingUp, label: "Best Rates", desc: "DEX aggregation" }
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] font-sans selection:bg-emerald-500 selection:text-white flex flex-col relative overflow-hidden">
      
      {/* --- CSS Styles for Animations --- */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.3; }
          50% { transform: translateY(-20px) rotate(180deg); opacity: 0.8; }
        }
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 0.6; }
        }
      `}</style>

      {/* --- BACKGROUND SYSTEM --- */}
      
      {/* 1. Gradient overlays */}
      <div className="fixed inset-0 bg-gradient-to-b from-emerald-500/5 via-transparent to-cyan-500/5 pointer-events-none" />
      
      {/* 2. Animated glow orbs */}
      <div className="fixed top-1/4 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none animate-[pulse-glow_8s_ease-in-out_infinite]" />
      <div className="fixed bottom-1/4 right-1/4 w-[400px] h-[400px] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none animate-[pulse-glow_10s_ease-in-out_infinite_2s]" />
      
      {/* 3. Floating particles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full bg-white/30"
            style={{
              top: particle.top,
              left: particle.left,
              width: particle.size + "px",
              height: particle.size + "px",
              animation: `float ${particle.duration}s ease-in-out infinite ${particle.delay}s`
            }}
          />
        ))}
      </div>

      {/* 4. Grid pattern */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.02]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      />

      {/* --- MAIN CONTENT --- */}
      <div className="relative z-10 flex-grow flex flex-col">
        <Navbar onConnect={handleConnectFn} />

        {/* Main Content Area */}
        <main className="flex-grow container mx-auto px-4 py-12 mt-16">
          <div className="max-w-6xl mx-auto">
            {/* Header Section */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-12"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4">
                <ArrowRightLeft className="w-4 h-4 text-emerald-400" />
                <span className="text-sm text-emerald-400 font-medium">Instant Token Swap</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
                Swap Tokens
                <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent"> Instantly</span>
              </h1>
              <p className="text-lg text-white/50 max-w-xl mx-auto">
                Secure cross-chain swaps with the best rates across multiple DEXs
              </p>
            </motion.div>

            {/* Feature Pills */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex flex-wrap justify-center gap-4 mb-8"
            >
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div 
                    key={index}
                    className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-xl"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center">
                      <Icon className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-semibold">{feature.label}</p>
                      <p className="text-white/40 text-xs">{feature.desc}</p>
                    </div>
                  </div>
                );
              })}
            </motion.div>

            {/* Swap Interface */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex justify-center"
            >
              <SwapInterface />
            </motion.div>

            {/* Info Cards */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12 max-w-3xl mx-auto"
            >
              <div className="bg-[#111]/60 border border-white/5 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-white">$12M+</p>
                <p className="text-sm text-white/50">Volume Swapped</p>
              </div>
              <div className="bg-[#111]/60 border border-white/5 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-white">0.3%</p>
                <p className="text-sm text-white/50">Swap Fee</p>
              </div>
              <div className="bg-[#111]/60 border border-white/5 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-white">4</p>
                <p className="text-sm text-white/50">Chains Supported</p>
              </div>
            </motion.div>
          </div>
        </main>

        <Footer />
      </div>

      {/* --- SCROLL TO TOP BUTTON --- */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-40 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white p-3 rounded-xl shadow-lg shadow-emerald-500/20 transition-all hover:-translate-y-1"
            aria-label="Scroll to top"
          >
            <ArrowUp size={24} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* --- COOKIE CONSENT MODAL --- */}
      <AnimatePresence>
        {showCookieConsent && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 flex justify-center"
          >
            <div className="bg-[#111]/95 backdrop-blur-xl border border-white/10 p-4 md:p-6 rounded-2xl shadow-2xl w-full max-w-4xl">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 rounded-xl hidden md:block">
                    <Cookie className="text-emerald-400" size={24} />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-lg">We use cookies</h4>
                    <p className="text-white/50 text-sm mt-1 max-w-xl">
                      We use cookies to improve your experience and analyze network traffic. 
                      <Link to="/cookie-policy" className="text-emerald-400 hover:underline ml-1">Learn more</Link>
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 w-full md:w-auto">
                  <button 
                    onClick={() => setShowCookieConsent(false)}
                    className="flex-1 md:flex-none py-2.5 px-6 rounded-xl font-bold text-white/50 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    Decline
                  </button>
                  <button 
                    onClick={acceptCookies}
                    className="flex-1 md:flex-none py-2.5 px-6 rounded-xl font-bold bg-gradient-to-r from-emerald-500 to-cyan-500 text-white hover:shadow-lg hover:shadow-emerald-500/20 transition-all"
                  >
                    Accept
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default SwapPage;