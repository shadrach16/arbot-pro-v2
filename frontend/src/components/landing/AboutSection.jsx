import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { 
  Terminal, Shield, Zap, Globe, Clock, Users, 
  Award, CheckCircle, ArrowRight, ExternalLink,
  Github, Twitter, Send
} from "lucide-react";

const milestones = [
  { year: "2024", title: "Founded", description: "Launched funding rate scanner" },
  { year: "Q2 '24", title: "Beta Launch", description: "Public beta with 100+ early users" },
  { year: "Q4 '24", title: "DEX Tools", description: "Added DEX/CEX arbitrage features" },
  { year: "2025", title: "Terminal v4", description: "Released pro trading terminal" },
];

const values = [
  { icon: Shield, title: "Security First", description: "Enterprise-grade encryption" },
  { icon: Zap, title: "Speed", description: "Low-latency data feeds" },
  { icon: Users, title: "Community", description: "Active trader support" },
  { icon: Award, title: "Reliability", description: "99.8% uptime since launch" },
];

const AboutSection = () => {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          className="text-center mb-10 sm:mb-16"
        >
          <div className="w-14 h-14 sm:w-20 sm:h-20 mx-auto mb-4 sm:mb-6 rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 flex items-center justify-center">
            <Terminal size={28} className="text-emerald-400 sm:w-[40px] sm:h-[40px]" />
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white mb-3 sm:mb-4">
            About <span className="text-emerald-400">Arbbot Pro</span>
          </h2>
          <p className="text-gray-400 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto px-4">
            We're an analytical platform built by traders, for traders. Our mission is to democratize access to professional-grade arbitrage tools that were once only available to institutions.
          </p>
        </motion.div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-10 sm:mb-16">
          {/* Left: Our Story */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }} 
            whileInView={{ opacity: 1, x: 0 }} 
            viewport={{ once: true }} 
            className="bg-[#111] border border-white/5 rounded-xl p-5 sm:p-8"
          >
            <h3 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Clock size={18} className="text-emerald-400 sm:w-[20px] sm:h-[20px]" />
              Our Journey
            </h3>
            <p className="text-gray-400 text-sm sm:text-base leading-relaxed mb-6">
              Founded in 2024, Arbbot Pro started as a funding rate tracker for futures traders. Today, we're growing into a comprehensive platform serving over 1,200 traders with advanced arbitrage detection, real-time alerts, and professional trading tools.
            </p>
            
            {/* Timeline */}
            <div className="space-y-4">
              {milestones.map((milestone, i) => (
                <div key={milestone.year} className="flex items-start gap-3 sm:gap-4">
                  <div className="flex-shrink-0 w-12 sm:w-14 h-8 sm:h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                    <span className="text-emerald-400 font-bold text-xs sm:text-sm">{milestone.year}</span>
                  </div>
                  <div>
                    <h4 className="text-white font-semibold text-sm sm:text-base">{milestone.title}</h4>
                    <p className="text-gray-500 text-xs sm:text-sm">{milestone.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Our Values */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            whileInView={{ opacity: 1, x: 0 }} 
            viewport={{ once: true }} 
            className="bg-[#111] border border-white/5 rounded-xl p-5 sm:p-8"
          >
            <h3 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Award size={18} className="text-emerald-400 sm:w-[20px] sm:h-[20px]" />
              Our Values
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {values.map((value, i) => (
                <div key={value.title} className="bg-white/5 rounded-lg p-4">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center mb-3">
                    <value.icon size={16} className="text-emerald-400 sm:w-[20px] sm:h-[20px]" />
                  </div>
                  <h4 className="text-white font-semibold text-sm sm:text-base mb-1">{value.title}</h4>
                  <p className="text-gray-500 text-xs sm:text-sm">{value.description}</p>
                </div>
              ))}
            </div>
            
            {/* CTA */}
            <div className="mt-6 pt-6 border-t border-white/5">
              <Link 
                to="/about"
                className="flex items-center justify-center gap-2 w-full py-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-medium text-sm sm:text-base rounded-lg transition-colors"
              >
                Learn More About Us <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Footer Links */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          className="bg-gradient-to-br from-[#111] to-[#0d0d0d] border border-white/5 rounded-xl p-5 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6">
            {/* Logo & Copyright */}
            <div className="text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                <div className="w-8 h-8 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                  <Terminal size={16} className="text-emerald-400" />
                </div>
                <span className="text-white font-bold">Arbbot Pro</span>
              </div>
              <p className="text-gray-500 text-xs sm:text-sm">
                © 2024-2026 Arbbot Pro. All rights reserved.
              </p>
            </div>
            
            {/* Links */}
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm">
              <Link to="/terms" className="text-gray-400 hover:text-white transition-colors">Terms</Link>
              <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy</Link>
              <Link to="/cookies" className="text-gray-400 hover:text-white transition-colors">Cookies</Link>
              <a href="mailto:support@arbbot.pro" className="text-gray-400 hover:text-white transition-colors">Contact</a>
            </div>
            
            {/* Social Links */}
            <div className="flex items-center gap-3">
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 sm:w-10 sm:h-10 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors">
                <Twitter size={16} className="text-gray-400 sm:w-[18px] sm:h-[18px]" />
              </a>
              <a href="https://t.me" target="_blank" rel="noopener noreferrer" className="w-9 h-9 sm:w-10 sm:h-10 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors">
                <Send size={16} className="text-gray-400 sm:w-[18px] sm:h-[18px]" />
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="w-9 h-9 sm:w-10 sm:h-10 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors">
                <Github size={16} className="text-gray-400 sm:w-[18px] sm:h-[18px]" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
