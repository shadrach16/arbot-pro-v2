/**
 * Cookie Policy Page - Professional Redesign
 * 
 * Legal page with consistent dark theme styling.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Cookie, 
  Shield, 
  Clock, 
  Settings, 
  Globe, 
  Info,
  CheckCircle,
  Database,
  Lock,
  RefreshCw,
  Trash2
} from 'lucide-react';

// Cookie data table
const COOKIE_DATA = [
  { 
    name: 'token_prices_cache', 
    purpose: 'Cache token prices for faster loading', 
    duration: '5 minutes',
    type: 'Performance',
    icon: RefreshCw
  },
  { 
    name: 'slippage_setting', 
    purpose: 'Store your preferred slippage tolerance', 
    duration: 'Persistent',
    type: 'Preference',
    icon: Settings
  },
  { 
    name: 'favorite_tokens', 
    purpose: 'Remember your starred tokens', 
    duration: 'Persistent',
    type: 'Preference',
    icon: Cookie
  },
  { 
    name: 'theme_preference', 
    purpose: 'Save dark/light mode choice', 
    duration: 'Persistent',
    type: 'Preference',
    icon: Settings
  },
  { 
    name: 'cookieConsent', 
    purpose: 'Remember your cookie consent choice', 
    duration: 'Persistent',
    type: 'Essential',
    icon: CheckCircle
  },
  { 
    name: 'wallet_connection', 
    purpose: 'Maintain wallet connection state', 
    duration: 'Session',
    type: 'Essential',
    icon: Lock
  }
];

// Section component for consistent styling
const Section = ({ title, children, icon: Icon }) => (
  <motion.section 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="mb-8"
  >
    <div className="flex items-center gap-3 mb-4">
      {Icon && (
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center">
          <Icon className="w-5 h-5 text-emerald-400" />
        </div>
      )}
      <h2 className="text-xl md:text-2xl font-bold text-white">{title}</h2>
    </div>
    <div className="text-white/70 leading-relaxed space-y-4 pl-0 md:pl-13">
      {children}
    </div>
  </motion.section>
);

const CookiePolicy = () => {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Background effects */}
      <div className="fixed inset-0 bg-gradient-to-b from-emerald-500/5 via-transparent to-transparent pointer-events-none" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-emerald-500/5 to-transparent blur-3xl pointer-events-none" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Link 
            to="/" 
            className="inline-flex items-center gap-2 text-white/60 hover:text-emerald-400 mb-8 transition-colors group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </Link>
        </motion.div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4">
            <Cookie className="w-4 h-4 text-emerald-400" />
            <span className="text-sm text-emerald-400 font-medium">Legal</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-3">Cookie Policy</h1>
          <p className="text-white/50">Last Updated: January 24, 2025</p>
        </motion.div>

        {/* Content */}
        <div className="space-y-8">
          <Section title="What Are Cookies" icon={Info}>
            <p>
              Cookies are small text files that are stored on your device when you visit a website. 
              They help the website remember your preferences and improve your browsing experience. 
              This policy explains how Arbot Pro uses cookies and similar technologies.
            </p>
          </Section>

          <Section title="How We Use Cookies" icon={Database}>
            <p className="mb-4">We use cookies and local storage for the following purposes:</p>
            <div className="grid gap-3">
              {[
                { 
                  title: 'Essential Cookies', 
                  desc: 'Required for the Platform to function properly, including wallet connection status and network preferences',
                  color: 'emerald'
                },
                { 
                  title: 'Preference Cookies', 
                  desc: 'Remember your settings such as slippage tolerance, favorite tokens, and theme preferences',
                  color: 'blue'
                },
                { 
                  title: 'Performance Cookies', 
                  desc: 'Help us understand how users interact with the Platform to improve functionality',
                  color: 'violet'
                },
                { 
                  title: 'Cache Storage', 
                  desc: 'Store price data locally to reduce API calls and improve loading speed',
                  color: 'amber'
                }
              ].map((item, index) => (
                <div 
                  key={index} 
                  className={`p-4 rounded-xl bg-${item.color}-500/5 border border-${item.color}-500/20`}
                >
                  <p className="text-white font-semibold mb-1">{item.title}</p>
                  <p className="text-white/60 text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Types of Data Stored" icon={Shield}>
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111]/80">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/5">
                      <th className="px-4 py-3 text-sm font-semibold text-emerald-400">Data Type</th>
                      <th className="px-4 py-3 text-sm font-semibold text-emerald-400">Purpose</th>
                      <th className="px-4 py-3 text-sm font-semibold text-emerald-400">Duration</th>
                      <th className="px-4 py-3 text-sm font-semibold text-emerald-400">Type</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {COOKIE_DATA.map((item, index) => {
                      const Icon = item.icon;
                      return (
                        <tr 
                          key={index} 
                          className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4 text-white/40" />
                              <code className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded text-xs">
                                {item.name}
                              </code>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-white/70">{item.purpose}</td>
                          <td className="px-4 py-3">
                            <span className={`
                              inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium
                              ${item.duration === 'Persistent' 
                                ? 'bg-blue-500/20 text-blue-400' 
                                : item.duration === 'Session'
                                ? 'bg-violet-500/20 text-violet-400'
                                : 'bg-amber-500/20 text-amber-400'}
                            `}>
                              <Clock className="w-3 h-3" />
                              {item.duration}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`
                              px-2 py-0.5 rounded-full text-xs font-medium
                              ${item.type === 'Essential' 
                                ? 'bg-emerald-500/20 text-emerald-400' 
                                : item.type === 'Preference'
                                ? 'bg-blue-500/20 text-blue-400'
                                : 'bg-violet-500/20 text-violet-400'}
                            `}>
                              {item.type}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </Section>

          <Section title="Third-Party Cookies" icon={Globe}>
            <p>
              Some third-party services we integrate may set their own cookies. These include wallet providers 
              (MetaMask, WalletConnect, Phantom) and analytics services. We do not control these cookies and 
              recommend reviewing the respective privacy policies of these services.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['MetaMask', 'WalletConnect', 'Phantom', 'Coinbase'].map((provider) => (
                <span 
                  key={provider}
                  className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white/70"
                >
                  {provider}
                </span>
              ))}
            </div>
          </Section>

          <Section title="Managing Cookies" icon={Settings}>
            <p className="mb-4">You can manage cookies through your browser settings:</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { browser: 'Chrome', path: 'Settings → Privacy and Security → Cookies' },
                { browser: 'Firefox', path: 'Settings → Privacy & Security → Cookies and Site Data' },
                { browser: 'Safari', path: 'Preferences → Privacy → Manage Website Data' },
                { browser: 'Edge', path: 'Settings → Cookies and Site Permissions' }
              ].map((item) => (
                <div 
                  key={item.browser}
                  className="p-3 rounded-xl bg-white/5 border border-white/10"
                >
                  <p className="text-white font-semibold text-sm mb-1">{item.browser}</p>
                  <p className="text-white/50 text-xs">{item.path}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <p className="text-amber-300 text-sm">
                <strong>Note:</strong> Disabling cookies may affect the functionality of the Platform, 
                including wallet connections and price caching.
              </p>
            </div>
          </Section>

          <Section title="Local Storage" icon={Database}>
            <p>
              In addition to cookies, we use browser local storage to persist data between sessions. 
              This includes cached price data and user preferences. You can clear local storage through 
              your browser's developer tools or by clearing browsing data.
            </p>
            <button className="mt-4 flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500/20 transition-colors text-sm font-medium">
              <Trash2 className="w-4 h-4" />
              Clear Local Storage
            </button>
          </Section>

          <Section title="Updates to This Policy" icon={RefreshCw}>
            <p>
              We may update this Cookie Policy as our technology and services evolve. Check the 
              "Last Updated" date at the top of this page for the most recent version.
            </p>
          </Section>

          <Section title="Contact Us" icon={Info}>
            <p>
              For questions about our use of cookies, please contact us through our official 
              community channels or email us at{' '}
              <a href="mailto:support@arbotpro.com" className="text-emerald-400 hover:underline">
                support@arbotpro.com
              </a>
            </p>
          </Section>
        </div>

        {/* Footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-16 pt-8 border-t border-white/10 text-center"
        >
          <p className="text-white/40 text-sm">
            © {new Date().getFullYear()} Arbot Pro. All rights reserved.
          </p>
          <div className="flex justify-center gap-4 mt-4">
            <Link to="/privacy-policy" className="text-white/50 hover:text-emerald-400 text-sm transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-of-service" className="text-white/50 hover:text-emerald-400 text-sm transition-colors">
              Terms of Service
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CookiePolicy;
