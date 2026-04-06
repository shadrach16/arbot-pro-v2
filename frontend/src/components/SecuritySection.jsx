import React from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Lock, Eye, Fingerprint, Server, FileCheck } from "lucide-react";

const securityFeatures = [
  {
    icon: ShieldCheck,
    title: "Non-Custodial",
    description: "Your keys, your crypto. We never hold your funds.",
    color: "#31D0AA"
  },
  {
    icon: Lock,
    title: "Secure Transactions",
    description: "End-to-end encrypted transactions with industry-standard protocols.",
    color: "#1fc7d4"
  },
  {
    icon: Eye,
    title: "Transparent",
    description: "All transactions are verifiable on-chain. No hidden fees.",
    color: "#7645D9"
  },
  {
    icon: Fingerprint,
    title: "Private",
    description: "No KYC required. Trade anonymously with full privacy.",
    color: "#ED4B9E"
  },
  {
    icon: Server,
    title: "Decentralized",
    description: "Direct wallet-to-wallet swaps without intermediaries.",
    color: "#F0B90B"
  },
  {
    icon: FileCheck,
    title: "Audited",
    description: "Smart contracts reviewed by leading security firms.",
    color: "#627EEA"
  }
];

const SecuritySection = () => {
  return (
    <div className="py-20 relative z-20 bg-gradient-to-b from-transparent via-[#1D1C21]/50 to-transparent">
      <div className="max-w-6xl mx-auto px-4">
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#31D0AA]/10 border border-[#31D0AA]/30 mb-4">
            <ShieldCheck size={16} className="text-[#31D0AA]" />
            <span className="text-[#31D0AA] text-sm font-bold">Security First</span>
          </div>
          <h2 className="text-[#f4eeff] text-3xl md:text-4xl font-black mb-4">
            Trade with <span className="text-[#31D0AA]">Confidence</span>
          </h2>
          <p className="text-[#b8add2] text-lg max-w-2xl mx-auto">
            Your security is our top priority. We use the latest technology to keep your assets safe.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {securityFeatures.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="bg-[#27262c] rounded-2xl p-6 border border-[#383241] hover:border-[#31D0AA]/30 transition-all group"
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div 
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${feature.color}15` }}
                >
                  <feature.icon size={24} style={{ color: feature.color }} />
                </div>
                
                {/* Content */}
                <div>
                  <h3 className="text-[#f4eeff] font-bold text-lg mb-1">{feature.title}</h3>
                  <p className="text-[#b8add2] text-sm leading-relaxed">{feature.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trust Badges */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-12 flex flex-wrap justify-center gap-6"
        >
          {[
            { label: "24/7 Monitoring", icon: "🔍" },
            { label: "99.9% Uptime", icon: "⚡" },
            { label: "Multi-Sig Protected", icon: "🔐" },
            { label: "Open Source", icon: "📖" }
          ].map((badge, index) => (
            <div 
              key={index}
              className="flex items-center gap-2 px-4 py-2 bg-[#1D1C21] rounded-full border border-[#383241]"
            >
              <span>{badge.icon}</span>
              <span className="text-[#b8add2] text-sm font-medium">{badge.label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default SecuritySection;
