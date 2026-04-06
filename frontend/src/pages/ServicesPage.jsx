/**
 * Services Page - Professional Redesign
 * 
 * Auxiliary services and notification tools for Arbot Pro platform.
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Shield, 
  Lock, 
  Bell, 
  MessageSquare, 
  Smartphone, 
  ArrowRight, 
  Zap,
  CheckCircle2,
  Clock,
  Layers,
  TrendingUp,
  Users,
  Globe
} from 'lucide-react';

// Service configuration with detailed features
const SERVICES = [
  {
    id: 'escrow',
    title: 'Escrow Service',
    description: 'Secure P2P trades with our trustless escrow system. Funds are held safely until both parties confirm.',
    status: 'available',
    link: '/services/escrow',
    icon: Shield,
    gradient: 'from-emerald-500 to-cyan-500',
    bgGlow: 'bg-emerald-500/20',
    features: ['Multi-chain support', 'Dispute resolution', '0.5% fee'],
    stats: { label: 'Protected', value: '$2.4M+' }
  },
  {
    id: '2fa',
    title: '2FA Manager',
    description: 'Generate and store time-based authentication codes for your exchange accounts securely.',
    status: 'available',
    link: '/services/2fa',
    icon: Lock,
    gradient: 'from-violet-500 to-purple-500',
    bgGlow: 'bg-violet-500/20',
    features: ['TOTP support', 'Encrypted storage', 'Auto-sync'],
    stats: { label: 'Accounts', value: '50+' }
  },
  {
    id: 'telegram',
    title: 'Telegram Alerts',
    description: 'Get instant notifications for arbitrage opportunities, funding rate changes, and portfolio updates.',
    status: 'available',
    link: '/settings?tab=notifications',
    icon: MessageSquare,
    gradient: 'from-blue-500 to-cyan-500',
    bgGlow: 'bg-blue-500/20',
    features: ['Real-time alerts', 'Custom triggers', 'Group support'],
    stats: { label: 'Messages/day', value: '10K+' }
  },
  {
    id: 'sms',
    title: 'SMS Forwarding',
    description: 'Receive critical alerts via SMS when you\'re away from your devices. Never miss an opportunity.',
    status: 'coming-soon',
    link: '/coming-soon',
    icon: Smartphone,
    gradient: 'from-orange-500 to-amber-500',
    bgGlow: 'bg-orange-500/20',
    features: ['Global coverage', 'Priority routing', 'Low latency'],
    stats: { label: 'Countries', value: '190+' }
  },
  {
    id: 'api',
    title: 'API Access',
    description: 'Programmatic access to arbitrage signals, funding rates, and portfolio data for automated trading.',
    status: 'coming-soon',
    link: '/coming-soon',
    icon: Zap,
    gradient: 'from-pink-500 to-rose-500',
    bgGlow: 'bg-pink-500/20',
    features: ['REST & WebSocket', 'Rate limits', 'Full docs'],
    stats: { label: 'Endpoints', value: '25+' }
  },
  {
    id: 'portfolio',
    title: 'Portfolio Tracking',
    description: 'Track your crypto assets across multiple wallets and exchanges in one unified dashboard.',
    status: 'available',
    link: '/portfolio',
    icon: TrendingUp,
    gradient: 'from-teal-500 to-emerald-500',
    bgGlow: 'bg-teal-500/20',
    features: ['Multi-chain', 'Real-time prices', 'P&L tracking'],
    stats: { label: 'Chains', value: '4' }
  }
];

// Platform stats
const PLATFORM_STATS = [
  { label: 'Active Users', value: '12K+', icon: Users },
  { label: 'Countries', value: '85+', icon: Globe },
  { label: 'Uptime', value: '99.9%', icon: Zap },
  { label: 'Alerts Sent', value: '1M+', icon: Bell }
];

// Service card component
const ServiceCard = ({ service, index }) => {
  const [isHovered, setIsHovered] = useState(false);
  const IconComponent = service.icon;
  const isAvailable = service.status === 'available';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative"
    >
      {/* Card */}
      <div className={`
        relative overflow-hidden rounded-2xl border transition-all duration-300
        ${isAvailable 
          ? 'bg-[#111]/80 border-white/10 hover:border-white/20' 
          : 'bg-[#111]/50 border-white/5'}
      `}>
        {/* Background glow effect */}
        <div className={`
          absolute -top-24 -right-24 w-48 h-48 rounded-full blur-3xl transition-opacity duration-500
          ${service.bgGlow} ${isHovered ? 'opacity-40' : 'opacity-0'}
        `} />

        <div className="relative p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className={`
              w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${service.gradient}
              shadow-lg shadow-${service.gradient.split('-')[1]}-500/20
            `}>
              <IconComponent className="w-6 h-6 text-white" />
            </div>
            <span className={`
              px-3 py-1 rounded-full text-xs font-semibold
              ${isAvailable 
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                : 'bg-white/5 text-white/50 border border-white/10'}
            `}>
              {isAvailable ? (
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Available
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Coming Soon
                </span>
              )}
            </span>
          </div>

          {/* Content */}
          <h3 className="text-lg font-bold text-white mb-2">{service.title}</h3>
          <p className="text-sm text-white/60 mb-4 line-clamp-2">{service.description}</p>

          {/* Features */}
          <div className="flex flex-wrap gap-2 mb-4">
            {service.features.map((feature, i) => (
              <span 
                key={i}
                className="px-2 py-1 bg-white/5 rounded-lg text-xs text-white/70"
              >
                {feature}
              </span>
            ))}
          </div>

          {/* Stats and CTA */}
          <div className="flex items-center justify-between pt-4 border-t border-white/5">
            <div>
              <p className="text-xs text-white/40">{service.stats.label}</p>
              <p className={`text-lg font-bold bg-gradient-to-r ${service.gradient} bg-clip-text text-transparent`}>
                {service.stats.value}
              </p>
            </div>
            <Link
              to={service.link}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all
                ${isAvailable 
                  ? `bg-gradient-to-r ${service.gradient} text-white hover:shadow-lg hover:-translate-y-0.5` 
                  : 'bg-white/5 text-white/40 cursor-not-allowed'}
              `}
              onClick={(e) => !isAvailable && e.preventDefault()}
            >
              {isAvailable ? 'Open' : 'Soon'}
              {isAvailable && <ArrowRight className="w-4 h-4" />}
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Hero Section */}
      <div className="relative overflow-hidden border-b border-white/5">
        {/* Background effects */}
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-emerald-500/10 to-transparent blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span className="text-sm text-emerald-400 font-medium">Platform Services</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-4">
              Powerful Tools for
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent"> Traders</span>
            </h1>
            <p className="text-lg text-white/60 max-w-2xl mx-auto">
              Comprehensive suite of services to enhance your trading experience. 
              From secure escrow to real-time alerts, we've got you covered.
            </p>
          </motion.div>

          {/* Platform Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12"
          >
            {PLATFORM_STATS.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div 
                  key={index}
                  className="bg-[#111]/80 border border-white/5 rounded-xl p-4 text-center"
                >
                  <IconComponent className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-white/50">{stat.label}</p>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service, index) => (
            <ServiceCard key={service.id} service={service} index={index} />
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-white/10 p-8 md:p-12"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-b from-emerald-500/20 to-transparent blur-3xl" />
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                Need a Custom Integration?
              </h2>
              <p className="text-white/60">
                Contact us for enterprise solutions and custom service development.
              </p>
            </div>
            <Link
              to="/settings?tab=notifications"
              className="flex items-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-white/90 transition-all"
            >
              Contact Support
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default ServicesPage;
