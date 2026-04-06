import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Zap, Shield, Clock } from "lucide-react";

const benefits = [
  { icon: Zap, text: "Start in 30 seconds" },
  { icon: Shield, text: "No credit card required" },
  { icon: Clock, text: "Cancel anytime" },
];

const CTASection = () => {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        whileInView={{ opacity: 1, y: 0 }} 
        viewport={{ once: true }} 
        className="max-w-4xl mx-auto"
      >
        {/* Main CTA Card */}
        <div className="relative overflow-hidden bg-gradient-to-br from-emerald-500/10 via-cyan-500/10 to-blue-500/10 border border-emerald-500/20 rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-12">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none" />
          
          <div className="relative z-10 text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 mb-4 sm:mb-6">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              <span className="text-emerald-400 text-xs sm:text-sm font-medium">Limited Time Offer</span>
            </div>
            
            {/* Heading */}
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white mb-3 sm:mb-4">
              Ready to Start <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Trading Smarter?</span>
            </h2>
            
            {/* Description */}
            <p className="text-gray-400 text-sm sm:text-base lg:text-lg mb-6 sm:mb-8 max-w-xl mx-auto">
              Join thousands of traders using Arbbot Pro to find profitable arbitrage opportunities every single day.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
              <Link 
                to="/signup" 
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-500/20 text-sm sm:text-base"
              >
                Start For Free <ArrowRight size={18} />
              </Link>
              <Link 
                to="/login" 
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 bg-white/5 border border-white/10 text-white font-semibold rounded-xl hover:bg-white/10 transition-all text-sm sm:text-base"
              >
                Sign In
              </Link>
            </div>
            
            {/* Benefits */}
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              {benefits.map((benefit, i) => (
                <div key={i} className="flex items-center gap-1.5 sm:gap-2 text-gray-400 text-xs sm:text-sm">
                  <benefit.icon size={14} className="text-emerald-400 sm:w-[16px] sm:h-[16px]" />
                  <span>{benefit.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Trust Badges */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="mt-6 sm:mt-8 text-center"
        >
          <p className="text-gray-500 text-xs sm:text-sm mb-3">Trusted by traders worldwide</p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 opacity-50">
            {['Binance', 'Bybit', 'OKX', 'Bitget', 'MEXC'].map((exchange, i) => (
              <span key={i} className="text-gray-400 font-bold text-xs sm:text-sm">{exchange}</span>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default CTASection;
