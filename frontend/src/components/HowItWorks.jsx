import React from "react";
import { motion } from "framer-motion";
import { Wallet, ArrowRightLeft, Zap, CheckCircle2 } from "lucide-react";

const steps = [
  {
    icon: Wallet,
    title: "Connect Wallet",
    description: "Connect your preferred wallet - MetaMask, WalletConnect, Phantom, or any Web3 wallet.",
    color: "#1fc7d4",
    step: "01"
  },
  {
    icon: ArrowRightLeft,
    title: "Select Tokens",
    description: "Choose the tokens you want to swap from our wide range of supported assets.",
    color: "#7645D9",
    step: "02"
  },
  {
    icon: Zap,
    title: "Confirm Swap",
    description: "Review the transaction details, gas fees, and confirm your swap.",
    color: "#ED4B9E",
    step: "03"
  },
  {
    icon: CheckCircle2,
    title: "Done!",
    description: "Your tokens are swapped instantly. Track your transaction in real-time.",
    color: "#31D0AA",
    step: "04"
  }
];

const HowItWorks = () => {
  return (
    <div className="py-20 relative z-20">
      <div className="max-w-6xl mx-auto px-4">
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-[#f4eeff] text-3xl md:text-4xl font-black mb-4">
            How It <span className="text-[#1fc7d4]">Works</span>
          </h2>
          <p className="text-[#b8add2] text-lg max-w-2xl mx-auto">
            Swap tokens across multiple chains in just a few simple steps
          </p>
        </motion.div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative group"
            >
              {/* Connector Line (hidden on last item and mobile) */}
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-[60%] w-full h-[2px] bg-gradient-to-r from-[#383241] to-transparent z-0" />
              )}
              
              <div className="relative bg-[#27262c] rounded-[24px] p-6 border border-[#383241] hover:border-[#7645D9]/50 transition-all duration-300 group-hover:transform group-hover:-translate-y-1 z-10">
                {/* Step Number */}
                <div 
                  className="absolute -top-3 -right-3 w-8 h-8 rounded-full flex items-center justify-center text-xs font-black"
                  style={{ backgroundColor: step.color, color: '#191326' }}
                >
                  {step.step}
                </div>
                
                {/* Icon */}
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${step.color}20` }}
                >
                  <step.icon size={28} style={{ color: step.color }} />
                </div>
                
                {/* Content */}
                <h3 className="text-[#f4eeff] font-bold text-lg mb-2">{step.title}</h3>
                <p className="text-[#b8add2] text-sm leading-relaxed">{step.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;
