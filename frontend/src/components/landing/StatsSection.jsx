import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, DollarSign, Globe, Clock, TrendingUp, Shield, Zap, BarChart3 } from "lucide-react";

// Animated Counter Component
const AnimatedCounter = ({ value, suffix = "", prefix = "", duration = 2000 }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    if (!isVisible) return;
    
    const numericValue = parseFloat(value.toString().replace(/[^0-9.]/g, ''));
    const steps = 60;
    const increment = numericValue / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= numericValue) {
        setCount(numericValue);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current * 10) / 10);
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [value, duration, isVisible]);
  
  return (
    <motion.span
      onViewportEnter={() => setIsVisible(true)}
      viewport={{ once: true }}
    >
      {prefix}{typeof count === 'number' ? count.toLocaleString() : count}{suffix}
    </motion.span>
  );
};

const stats = [
  {
    icon: Users,
    value: 1250,
    suffix: "+",
    label: "Active Traders",
    description: "Growing community",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
  },
  {
    icon: DollarSign,
    value: 420,
    suffix: "M+",
    prefix: "$",
    label: "Volume Tracked",
    description: "In the last 30 days",
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
  },
  {
    icon: Globe,
    value: 12,
    suffix: "",
    label: "Exchanges",
    description: "CEX & DEX integrated",
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
  },
  {
    icon: Clock,
    value: 99.8,
    suffix: "%",
    label: "Uptime",
    description: "Since 2024",
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
  },
];

const additionalStats = [
  { icon: TrendingUp, value: "500+", label: "Daily Signals" },
  { icon: Shield, value: "0", label: "Security Breaches" },
  { icon: Zap, value: "<100ms", label: "Data Latency" },
  { icon: BarChart3, value: "24/7", label: "Monitoring" },
];

const StatsSection = () => {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
      {/* Main Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mx-auto mb-8 sm:mb-12">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#111] border border-white/5 rounded-xl p-4 sm:p-6 text-center hover:border-white/10 transition-colors"
          >
            <div className={`w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
              <stat.icon size={20} className={`${stat.color} sm:w-[24px] sm:h-[24px]`} />
            </div>
            <div className={`text-2xl sm:text-3xl lg:text-4xl font-black ${stat.color} mb-1`}>
              <AnimatedCounter 
                value={stat.value} 
                suffix={stat.suffix} 
                prefix={stat.prefix || ""} 
              />
            </div>
            <div className="text-white font-semibold text-sm sm:text-base mb-0.5">{stat.label}</div>
            <div className="text-gray-500 text-[10px] sm:text-xs">{stat.description}</div>
          </motion.div>
        ))}
      </div>
      
      {/* Additional Stats Bar */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="max-w-4xl mx-auto bg-gradient-to-r from-emerald-500/5 via-cyan-500/5 to-purple-500/5 border border-white/5 rounded-xl p-4 sm:p-6"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8">
          {additionalStats.map((stat, i) => (
            <div key={stat.label} className="text-center">
              <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-1">
                <stat.icon size={14} className="text-gray-400 sm:w-[16px] sm:h-[16px]" />
                <span className="text-white font-bold text-sm sm:text-lg">{stat.value}</span>
              </div>
              <div className="text-gray-500 text-[10px] sm:text-xs">{stat.label}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
};

export default StatsSection;
