import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { CheckCircle, Star, Clock } from "lucide-react";

// Countdown Timer Component
const CountdownTimer = () => {
  const [time, setTime] = useState({ hours: 23, mins: 59, secs: 59 });
  
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(prev => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        if (prev.mins > 0) return { ...prev, mins: prev.mins - 1, secs: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, mins: 59, secs: 59 };
        return { hours: 23, mins: 59, secs: 59 }; // Reset
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  
  return (
    <div className="flex items-center gap-1.5 text-red-400 font-mono text-xs sm:text-sm">
      <Clock size={14} className="sm:w-[16px] sm:h-[16px]" />
      <span>
        {String(time.hours).padStart(2, '0')}:{String(time.mins).padStart(2, '0')}:{String(time.secs).padStart(2, '0')} left!
      </span>
    </div>
  );
};

const plans = [
  {
    name: "Free",
    price: "0",
    period: "forever",
    description: "Simple and free tools to get started",
    features: [
      "Markets & currencies data",
      "Basic price tracking",
      "Simple calculators",
      "Community access",
    ],
    cta: "Start Free",
    ctaStyle: "outline",
  },
  {
    name: "Standard",
    price: "99",
    period: "month",
    description: "For market analytics and arbitrage",
    features: [
      "Advanced statistics",
      "Order book constructor",
      "Taker signals",
      "Email alerts",
      "Priority support",
    ],
    cta: "Get Started",
    ctaStyle: "primary",
  },
  {
    name: "DEX/CEX + Funding",
    price: "99.5",
    originalPrice: "199",
    period: "month",
    sale: true,
    saleText: "-50%",
    popular: true,
    description: "Complete CEX, DEX and Funding tools",
    features: [
      "Funding arbitrage scanner",
      "USD Stables Arbitrage",
      "Telegram notifications",
      "DEX and CEX signals",
      "Real-time alerts",
      "API access",
    ],
    cta: "Get Started",
    ctaStyle: "primary",
  },
  {
    name: "Ultimate",
    price: "198.5",
    originalPrice: "297",
    period: "month",
    sale: true,
    saleText: "-33%",
    description: "VIP access to all instruments",
    features: [
      "All Funding tools",
      "All DEX tools",
      "All CEX tools",
      "All Market tools",
      "Sniper bot access",
      "Dedicated support",
    ],
    cta: "Go Ultimate",
    ctaStyle: "gold",
  },
];

const PricingCard = ({ plan, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay: index * 0.1 }}
    className={`relative bg-[#111] border rounded-xl p-4 sm:p-6 ${
      plan.popular ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/10' : 'border-white/5'
    }`}
  >
    {plan.sale && (
      <div className="absolute -top-2.5 -right-2 px-2.5 py-0.5 bg-red-500 rounded-full text-[10px] sm:text-xs font-bold text-white">
        {plan.saleText}
      </div>
    )}
    {plan.popular && (
      <div className="absolute -top-2.5 left-4 px-2.5 py-0.5 bg-emerald-500 rounded-full text-[10px] sm:text-xs font-bold text-white flex items-center gap-1">
        <Star size={10} /> POPULAR
      </div>
    )}
    
    <h3 className="text-white font-bold text-lg sm:text-xl mb-1">{plan.name}</h3>
    <div className="flex items-baseline gap-2 mb-2">
      {plan.originalPrice && (
        <span className="text-gray-500 line-through text-base sm:text-lg">${plan.originalPrice}</span>
      )}
      <span className="text-3xl sm:text-4xl font-black text-white">${plan.price}</span>
      <span className="text-gray-500 text-sm">/{plan.period}</span>
    </div>
    <p className="text-gray-500 text-xs sm:text-sm mb-4">{plan.description}</p>
    
    <ul className="space-y-2 sm:space-y-2.5 mb-4 sm:mb-6">
      {plan.features.map((feature, i) => (
        <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-gray-300">
          <CheckCircle size={14} className="text-emerald-400 flex-shrink-0 mt-0.5 sm:w-[16px] sm:h-[16px]" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
    
    <Link 
      to="/signup" 
      className={`block w-full py-2.5 sm:py-3 rounded-lg font-bold text-center text-sm sm:text-base transition-all ${
        plan.ctaStyle === 'primary' 
          ? 'bg-emerald-500 hover:bg-emerald-600 text-white' 
          : plan.ctaStyle === 'gold'
          ? 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:opacity-90 text-white'
          : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'
      }`}
    >
      {plan.cta}
    </Link>
  </motion.div>
);

const PricingSection = () => {
  return (
    <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-20 bg-gradient-to-b from-transparent via-emerald-500/5 to-transparent">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        whileInView={{ opacity: 1, y: 0 }} 
        viewport={{ once: true }} 
        className="text-center mb-8 sm:mb-12"
      >
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white mb-3 sm:mb-4">
          Simple, Transparent <span className="text-emerald-400">Pricing</span>
        </h2>
        <p className="text-gray-500 text-sm sm:text-base mb-4">Choose the plan that fits your trading style</p>
        <div className="flex justify-center">
          <CountdownTimer />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-7xl mx-auto">
        {plans.map((plan, index) => (
          <PricingCard key={plan.name} plan={plan} index={index} />
        ))}
      </div>
    </section>
  );
};

export default PricingSection;
