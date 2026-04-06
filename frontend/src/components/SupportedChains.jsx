import React from "react";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";

const chains = [
  {
    name: "Ethereum",
    symbol: "ETH",
    color: "#627EEA",
    logo: "https://cryptologos.cc/logos/ethereum-eth-logo.png",
    status: "Live"
  },
  {
    name: "BNB Chain",
    symbol: "BNB",
    color: "#F0B90B",
    logo: "https://cryptologos.cc/logos/bnb-bnb-logo.png",
    status: "Live"
  },
  {
    name: "Polygon",
    symbol: "MATIC",
    color: "#8247E5",
    logo: "https://cryptologos.cc/logos/polygon-matic-logo.png",
    status: "Live"
  },
  {
    name: "Solana",
    symbol: "SOL",
    color: "#00FFA3",
    logo: "https://cryptologos.cc/logos/solana-sol-logo.png",
    status: "Live"
  },
  {
    name: "Arbitrum",
    symbol: "ARB",
    color: "#28A0F0",
    logo: "https://cryptologos.cc/logos/arbitrum-arb-logo.png",
    status: "Soon"
  },
  {
    name: "Base",
    symbol: "BASE",
    color: "#0052FF",
    logo: "https://avatars.githubusercontent.com/u/108554348",
    status: "Soon"
  }
];

const partners = [
  { name: "CoinGecko", logo: "🦎", url: "https://coingecko.com" },
  { name: "1inch", logo: "🦄", url: "https://1inch.io" },
  { name: "Jupiter", logo: "🪐", url: "https://jup.ag" },
  { name: "WalletConnect", logo: "🔗", url: "https://walletconnect.com" },
];

const SupportedChains = () => {
  return (
    <div className="py-20 relative z-20">
      <div className="max-w-6xl mx-auto px-4">
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-[#f4eeff] text-3xl md:text-4xl font-black mb-4">
            Supported <span className="text-[#7645D9]">Networks</span>
          </h2>
          <p className="text-[#b8add2] text-lg max-w-2xl mx-auto">
            Trade across multiple blockchains with seamless cross-chain swaps
          </p>
        </motion.div>

        {/* Chains Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-16">
          {chains.map((chain, index) => (
            <motion.div
              key={chain.symbol}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              whileHover={{ scale: 1.05 }}
              className="relative bg-[#27262c] rounded-2xl p-5 border border-[#383241] hover:border-[#7645D9]/50 transition-all cursor-pointer group"
            >
              {/* Status Badge */}
              <div 
                className={`absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  chain.status === 'Live' 
                    ? 'bg-[#31D0AA] text-[#191326]' 
                    : 'bg-[#ED4B9E] text-white'
                }`}
              >
                {chain.status}
              </div>
              
              {/* Chain Logo */}
              <div className="flex flex-col items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center overflow-hidden"
                  style={{ backgroundColor: `${chain.color}20` }}
                >
                  <img 
                    src={chain.logo} 
                    alt={chain.name}
                    className="w-8 h-8 object-contain"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <span 
                    className="text-xl font-bold hidden items-center justify-center"
                    style={{ color: chain.color }}
                  >
                    {chain.symbol[0]}
                  </span>
                </div>
                <div className="text-center">
                  <p className="text-[#f4eeff] font-bold text-sm">{chain.name}</p>
                  <p className="text-[#6b617b] text-xs">{chain.symbol}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Partners Section */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <p className="text-[#6b617b] text-sm font-bold uppercase tracking-wider mb-6">
            Powered By Industry Leaders
          </p>
          <div className="flex flex-wrap justify-center gap-6 md:gap-10">
            {partners.map((partner, index) => (
              <motion.a
                key={partner.name}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.1 }}
                className="flex items-center gap-2 px-4 py-2 bg-[#1D1C21] rounded-xl border border-[#383241] hover:border-[#1fc7d4]/50 transition-all group"
              >
                <span className="text-2xl">{partner.logo}</span>
                <span className="text-[#b8add2] font-bold text-sm group-hover:text-[#f4eeff] transition-colors">
                  {partner.name}
                </span>
                <ExternalLink size={12} className="text-[#6b617b] group-hover:text-[#1fc7d4] transition-colors" />
              </motion.a>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SupportedChains;
