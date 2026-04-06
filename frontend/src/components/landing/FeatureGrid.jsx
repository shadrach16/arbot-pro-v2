import React from "react";
import { motion } from "framer-motion";
import { 
  Activity, Layers, BookOpen, BarChart3, Award, Cpu, 
  Bell, Shield, Zap, Globe 
} from "lucide-react";

const features = [
  {
    icon: Activity,
    title: "Funding Arbitrage",
    description: "Funding rate scanner for cryptocurrency arbitrage in futures markets. Monitor spreads across 15+ exchanges in real-time.",
    gradient: "from-emerald-500 to-cyan-500",
  },
  {
    icon: Layers,
    title: "DEX/CEX Arbitrage",
    description: "Arbitration between DEX and CEX exchanges with deposit/withdrawal checks and order book comparison.",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    icon: BookOpen,
    title: "Order Books",
    description: "Professional Order Book constructor to quickly analyze market depth and find arbitrage opportunities.",
    gradient: "from-orange-500 to-red-500",
  },
  {
    icon: BarChart3,
    title: "Market Spreads",
    description: "Real-time spread monitoring across exchanges with historical data analysis and alerts.",
    gradient: "from-blue-500 to-indigo-500",
  },
  {
    icon: Award,
    title: "Platform Ratings",
    description: "Unique rating of trading platforms with detailed data on fees, liquidity, and reliability.",
    gradient: "from-yellow-500 to-orange-500",
  },
  {
    icon: Cpu,
    title: "API Access",
    description: "Full API access for automated trading strategies, custom integrations, and algorithmic bots.",
    gradient: "from-pink-500 to-rose-500",
  },
];

const FeatureCard = ({ icon: Icon, title, description, gradient, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
    className="group bg-[#111] border border-white/5 rounded-xl p-4 sm:p-6 hover:border-emerald-500/30 transition-all duration-300"
  >
    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform`}>
      <Icon size={20} className="text-white sm:w-[24px] sm:h-[24px]" />
    </div>
    <h3 className="text-white font-bold text-base sm:text-lg mb-1.5 sm:mb-2">{title}</h3>
    <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">{description}</p>
  </motion.div>
);

const FeatureGrid = () => {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        whileInView={{ opacity: 1, y: 0 }} 
        viewport={{ once: true }} 
        className="text-center mb-8 sm:mb-12"
      >
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white mb-3 sm:mb-4">
          Powerful Tools for <span className="text-emerald-400">Every Trader</span>
        </h2>
        <p className="text-gray-500 text-sm sm:text-base max-w-xl mx-auto px-4">
          Discover our comprehensive suite of arbitrage tools designed to maximize your trading profits.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-6xl mx-auto">
        {features.map((feature, index) => (
          <FeatureCard key={feature.title} {...feature} index={index} />
        ))}
      </div>
    </section>
  );
};

export default FeatureGrid;
