import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, MessageCircle, Mail, ExternalLink } from "lucide-react";

const faqs = [
  {
    question: "What is FanTokenSwap?",
    answer: "FanTokenSwap is a multi-chain decentralized exchange that allows you to swap tokens across Ethereum, BNB Chain, Polygon, and Solana networks seamlessly. No registration or KYC required."
  },
  {
    question: "How do I connect my wallet?",
    answer: "Click the 'Connect Wallet' button in the top right corner. We support MetaMask, WalletConnect, Phantom, and many other popular wallets. Simply choose your preferred wallet and approve the connection."
  },
  {
    question: "What are the swap fees?",
    answer: "Our platform charges minimal fees for swaps. You'll only pay standard network gas fees plus a small platform fee of 0.3% per trade. All fees are displayed before you confirm any transaction."
  },
  {
    question: "Is FanTokenSwap safe to use?",
    answer: "Yes! FanTokenSwap is non-custodial, meaning we never hold your funds. All transactions are executed directly on the blockchain. Our smart contracts have been audited by leading security firms."
  },
  {
    question: "What is the BNT Airdrop?",
    answer: "The BANDIT (BNT) airdrop is a promotional event where early users can claim free BNT tokens. Visit the Airdrop page, connect your wallet, complete the required tasks, and claim your tokens!"
  },
  {
    question: "How long do swaps take?",
    answer: "Swap times depend on network congestion. On average, swaps complete within 15-30 seconds. You can track your transaction status in real-time using the provided blockchain explorer links."
  }
];

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="py-20 relative z-20">
      <div className="max-w-4xl mx-auto px-4">
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-[#f4eeff] text-3xl md:text-4xl font-black mb-4">
            Frequently Asked <span className="text-[#ED4B9E]">Questions</span>
          </h2>
          <p className="text-[#b8add2] text-lg">
            Got questions? We've got answers.
          </p>
        </motion.div>

        {/* FAQ Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="bg-[#27262c] rounded-2xl border border-[#383241] overflow-hidden"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-[#372f47]/30 transition-colors"
              >
                <span className="text-[#f4eeff] font-bold text-base md:text-lg pr-4">
                  {faq.question}
                </span>
                <motion.div
                  animate={{ rotate: openIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-shrink-0"
                >
                  <ChevronDown size={20} className="text-[#7645D9]" />
                </motion.div>
              </button>
              
              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-5 pb-5 text-[#b8add2] text-sm md:text-base leading-relaxed border-t border-[#383241] pt-4">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Support CTA */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-12 bg-gradient-to-r from-[#7645D9]/20 to-[#1fc7d4]/20 rounded-3xl p-8 border border-[#383241] text-center"
        >
          <h3 className="text-[#f4eeff] text-xl font-bold mb-2">Still have questions?</h3>
          <p className="text-[#b8add2] text-sm mb-6">
            Our support team is here to help you 24/7
          </p>
          
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="https://t.me/fantokenswap"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1fc7d4] text-[#191326] font-bold rounded-xl hover:bg-[#1fc7d4]/90 transition-colors"
            >
              <MessageCircle size={18} />
              Telegram Support
              <ExternalLink size={14} />
            </a>
            <a
              href="mailto:support@fantokenswap.com"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#27262c] text-[#f4eeff] font-bold rounded-xl border border-[#383241] hover:border-[#7645D9] transition-colors"
            >
              <Mail size={18} />
              Email Us
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default FAQSection;
