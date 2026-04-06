import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaTwitter, 
  FaTelegramPlane, 
  FaDiscord, 
  FaGithub, 
  FaMedium,
  FaYoutube 
} from 'react-icons/fa';
import { 
  ChevronDown, 
  Moon, 
  Sun, 
  Globe, 
  Terminal, 
  ArrowRight, 
  TrendingUp, 
  Shield, 
  BarChart2,
  ExternalLink,
  Mail,
  MapPin,
  Cpu
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const footerLinks = {
  Products: [
    { label: 'Funding Rates', href: '/futures', isNew: true },
    { label: 'Arbitrage Scanner', href: '/arbitrage' },
    { label: 'APR Calculator', href: '/calculator' },
    { label: 'Token Swap', href: '/swap' },
    { label: 'Portfolio Tracker', href: '/portfolio', comingSoon: true },
  ],
  Resources: [
    { label: 'Documentation', href: '/docs' },
    { label: 'API Reference', href: '/api', external: true },
    { label: 'Trading Guides', href: '/guides' },
    { label: 'FAQ', href: '/#faq' },
    { label: 'Blog', href: '/blog', comingSoon: true },
  ],
  Company: [
    { label: 'About Us', href: '/about' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Changelog', href: '/changelog' },
    { label: 'Careers', href: '/careers', comingSoon: true },
    { label: 'Contact', href: '/contact' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Cookie Policy', href: '/cookies' },
    { label: 'Risk Disclosure', href: '/risk' },
  ],
};

const socialLinks = [
  { name: 'Twitter', icon: FaTwitter, href: 'https://twitter.com/arbotpro', color: 'hover:text-sky-400' },
  { name: 'Telegram', icon: FaTelegramPlane, href: 'https://t.me/arbotpro', color: 'hover:text-blue-400' },
  { name: 'Discord', icon: FaDiscord, href: 'https://discord.gg/arbotpro', color: 'hover:text-indigo-400' },
  { name: 'GitHub', icon: FaGithub, href: 'https://github.com/arbotpro', color: 'hover:text-gray-300' },
  { name: 'Medium', icon: FaMedium, href: 'https://medium.com/@arbotpro', color: 'hover:text-green-400' },
  { name: 'YouTube', icon: FaYoutube, href: 'https://youtube.com/@arbotpro', color: 'hover:text-red-400' },
];

// Mobile Accordion Component
const MobileAccordion = ({ title, links }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-white/10">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-4 px-2"
      >
        <h4 className="text-emerald-400 font-semibold text-sm">{title}</h4>
        <ChevronDown 
          size={18} 
          className={`text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="pb-4 px-2 space-y-3 overflow-hidden"
          >
            {links.map((link, idx) => (
              <li key={idx}>
                {link.comingSoon ? (
                  <span className="text-gray-500 text-sm cursor-not-allowed flex items-center gap-2">
                    {link.label}
                    <span className="text-[9px] bg-white/5 text-gray-400 px-1.5 py-0.5 rounded-full uppercase tracking-wider">Soon</span>
                  </span>
                ) : link.external ? (
                  <a 
                    href={link.href} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-gray-300 hover:text-emerald-400 transition-colors text-sm flex items-center gap-1.5"
                  >
                    {link.label}
                    <ExternalLink size={12} className="text-gray-500" />
                  </a>
                ) : (
                  <Link 
                    to={link.href}
                    className="text-gray-300 hover:text-emerald-400 transition-colors text-sm flex items-center gap-2"
                  >
                    {link.label}
                    {link.isNew && (
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full uppercase tracking-wider">New</span>
                    )}
                  </Link>
                )}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

// Logo Component
const ArbotLogo = ({ size = 32 }) => (
  <div className="relative" style={{ width: size, height: size }}>
    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg blur-sm opacity-60" />
    <div className="relative w-full h-full bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg flex items-center justify-center">
      <Terminal className="text-white" style={{ width: size * 0.6, height: size * 0.6 }} />
    </div>
  </div>
);

// Newsletter Section
const NewsletterSection = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <div className="bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-2xl p-6 border border-emerald-500/20">
      <h3 className="text-lg font-bold text-white mb-2">Stay Updated</h3>
      <p className="text-gray-400 text-sm mb-4">
        Get the latest arbitrage opportunities and platform updates.
      </p>
      
      {subscribed ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-emerald-400"
        >
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="text-sm font-medium">Thanks for subscribing!</span>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="flex-1 relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm placeholder:text-gray-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all"
              required
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center gap-1.5"
          >
            Subscribe
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}
    </div>
  );
};

// Stats Section
const StatsSection = () => {
  const stats = [
    { icon: TrendingUp, label: 'Opportunities Found', value: '50K+' },
    { icon: BarChart2, label: 'Daily Volume', value: '$2M+' },
    { icon: Shield, label: 'Uptime', value: '99.9%' },
  ];

  return (
    <div className="grid grid-cols-3 gap-4 py-8 border-y border-white/10">
      {stats.map((stat, idx) => (
        <div key={idx} className="text-center">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 mb-2">
            <stat.icon className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-xl md:text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            {stat.value}
          </div>
          <div className="text-xs text-gray-500">{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

const Footer = () => {
  const { theme, toggleTheme } = useTheme() || {};
  const isDark = theme !== 'light';

  return (
    <footer className="relative bg-[#0a0a0a] text-white pt-16 md:pt-24 pb-8 border-t border-white/10 overflow-hidden">
      {/* Background Gradient Effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        
        {/* Top Section - Newsletter & Stats */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <NewsletterSection />
          <div className="hidden md:block">
            <StatsSection />
          </div>
        </div>

        {/* Social Icons Row */}
        <div className="flex justify-center gap-4 md:gap-6 mb-12 md:mb-16">
          {socialLinks.map((social) => (
            <motion.a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className={`group flex flex-col items-center gap-2`}
            >
              <div className={`w-11 h-11 md:w-12 md:h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center transition-all duration-300 group-hover:border-emerald-500/30 group-hover:bg-white/10 ${social.color}`}>
                <social.icon className="w-5 h-5 text-gray-400 group-hover:text-current transition-colors" />
              </div>
              <span className="text-gray-500 text-[10px] md:text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity hidden md:block">
                {social.name}
              </span>
            </motion.a>
          ))}
        </div>

        {/* Mobile Stats */}
        <div className="md:hidden mb-8">
          <StatsSection />
        </div>

        {/* Mobile: Accordion Layout */}
        <div className="md:hidden mb-8">
          {Object.entries(footerLinks).map(([title, links]) => (
            <MobileAccordion key={title} title={title} links={links} />
          ))}
        </div>

        {/* Desktop: Grid Layout */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-5 gap-8 mb-16">
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-emerald-400 font-semibold mb-5 text-sm tracking-wider uppercase">
                {title}
              </h4>
              <ul className="space-y-3">
                {links.map((link, idx) => (
                  <li key={idx}>
                    {link.comingSoon ? (
                      <span className="text-gray-500 text-sm cursor-not-allowed flex items-center gap-2 group">
                        {link.label}
                        <span className="text-[9px] bg-white/5 text-gray-400 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                          Soon
                        </span>
                      </span>
                    ) : link.external ? (
                      <a 
                        href={link.href} 
                        target="_blank"
                        rel="noreferrer" 
                        className="text-gray-400 hover:text-emerald-400 transition-colors text-sm flex items-center gap-1.5 group"
                      >
                        {link.label}
                        <ExternalLink size={12} className="text-gray-600 group-hover:text-emerald-500 transition-colors" />
                      </a>
                    ) : (
                      <Link 
                        to={link.href}
                        className="text-gray-400 hover:text-emerald-400 transition-colors text-sm flex items-center gap-2 group"
                      >
                        {link.label}
                        {link.isNew && (
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                            New
                          </span>
                        )}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-1 flex flex-col items-start">
            <Link to="/" className="flex items-center gap-3 mb-4 group">
              <ArbotLogo size={36} />
              <div>
                <span className="text-lg font-bold tracking-wide bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                  Arbot Pro
                </span>
                <div className="text-[10px] text-gray-500 font-medium tracking-wider">
                  ARBITRAGE INTELLIGENCE
                </div>
              </div>
            </Link>
            <p className="text-gray-500 text-sm mb-4 leading-relaxed">
              Professional crypto arbitrage tools for maximizing funding rate opportunities across exchanges.
            </p>
            <div className="flex flex-col gap-2 text-sm text-gray-500">
              <a href="mailto:support@arbotpro.com" className="flex items-center gap-2 hover:text-emerald-400 transition-colors">
                <Mail className="w-4 h-4" />
                support@arbotpro.com
              </a>
            </div>
          </div>
        </div>

        {/* Mobile Brand Section */}
        <div className="md:hidden flex flex-col items-center text-center mb-8 pt-4">
          <Link to="/" className="flex items-center gap-3 mb-3">
            <ArbotLogo size={32} />
            <div>
              <span className="text-lg font-bold tracking-wide bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Arbot Pro
              </span>
            </div>
          </Link>
          <p className="text-gray-500 text-sm max-w-xs">
            Professional crypto arbitrage tools for maximizing opportunities.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center border-t border-white/10 pt-6 md:pt-8 gap-4 md:gap-6">
          {/* Theme & Language */}
          <div className="flex items-center gap-4 order-2 md:order-1">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="flex items-center bg-white/5 rounded-full p-1 border border-white/10"
            >
              <div className={`w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center transition-all ${
                isDark ? 'bg-emerald-500/20 text-emerald-400' : 'text-gray-500'
              }`}>
                <Moon size={14} />
              </div>
              <div className={`w-7 h-7 md:w-8 md:h-8 flex items-center justify-center transition-all ${
                !isDark ? 'bg-emerald-500/20 text-emerald-400' : 'text-gray-500'
              }`}>
                <Sun size={14} />
              </div>
            </button>
            
            {/* Language Selector */}
            <div className="flex items-center gap-1.5 text-gray-400 font-medium text-sm hover:text-emerald-400 transition-colors cursor-pointer">
              <Globe size={16} /> 
              <span>EN</span>
              <ChevronDown size={14} />
            </div>
          </div>

          {/* Copyright */}
          <div className="flex items-center gap-4 order-1 md:order-2">
            <span className="text-gray-500 text-xs md:text-sm text-center">
              © {new Date().getFullYear()} Arbot Pro. All rights reserved.
            </span>
          </div>
          
          {/* Powered by */}
          <div className="flex items-center gap-2 order-3 text-gray-500 text-xs">
            <span>Powered by</span>
            <div className="flex items-center gap-1 text-emerald-400 font-medium">
              <Cpu size={12} />
              AI
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
