/**
 * Pricing Page - Arbot Pro
 * 
 * Professional pricing page with subscription tiers and crypto payment.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useAccount } from 'wagmi';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import { ROUTES } from '../utils/constants';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import CryptoCheckoutModal from '../components/CryptoCheckoutModal';
import EnhancedCheckoutFlow from '../components/EnhancedCheckoutFlow';
import ConnectWalletModal from '../components/ConnectWalletModal';
import { 
  Check, X, Zap, Shield, BarChart3, TrendingUp, Bell, 
  Terminal, ChevronDown, Star, Rocket, Crown, ArrowRight,
  Activity, Lock, Tag, HelpCircle, Users, Clock, Globe
} from 'lucide-react';

// Chain display info
const CHAIN_INFO = {
  ethereum: { name: 'Ethereum', icon: '⟠', color: 'bg-blue-500' },
  bsc: { name: 'BNB Chain', icon: '◆', color: 'bg-yellow-500' },
  polygon: { name: 'Polygon', icon: '⬡', color: 'bg-purple-500' },
  arbitrum: { name: 'Arbitrum', icon: '◈', color: 'bg-blue-400' },
  base: { name: 'Base', icon: '○', color: 'bg-blue-600' },
};

// Token display info  
const TOKEN_INFO = {
  USDC: { name: 'USD Coin', icon: '💵', color: 'text-blue-400' },
  USDT: { name: 'Tether', icon: '💲', color: 'text-green-400' },
  ETH: { name: 'Ethereum', icon: '⟠', color: 'text-blue-300' },
  BNB: { name: 'BNB', icon: '◆', color: 'text-yellow-400' },
  MATIC: { name: 'Polygon', icon: '⬡', color: 'text-purple-400' },
};

// Plan configurations
const PLAN_CONFIGS = {
  free: {
    icon: Rocket,
    color: 'from-gray-500 to-gray-600',
    borderColor: 'border-gray-700',
    badge: null,
  },
  standard: {
    icon: Zap,
    color: 'from-emerald-500 to-cyan-500',
    borderColor: 'border-emerald-500/50',
    badge: 'Most Popular',
    badgeColor: 'bg-emerald-500',
  },
  dexcex: {
    icon: TrendingUp,
    color: 'from-blue-500 to-purple-500',
    borderColor: 'border-blue-500/50',
    badge: 'Best Value',
    badgeColor: 'bg-blue-500',
  },
  ultimate: {
    icon: Crown,
    color: 'from-amber-500 to-orange-500',
    borderColor: 'border-amber-500/50',
    badge: 'All Access',
    badgeColor: 'bg-amber-500',
  },
};

// Default plans
const DEFAULT_PLANS = [
  {
    id: 'free',
    name: 'Free',
    description: 'Get started with basic features',
    priceMonthly: 0,
    priceYearly: 0,
    features: [
      { text: 'Basic funding rates (10 pairs)', included: true },
      { text: 'Manual data refresh', included: true },
      { text: 'Community Discord access', included: true },
      { text: 'Standard market data', included: true },
      { text: 'DEX/CEX arbitrage signals', included: false },
      { text: 'Real-time alerts', included: false },
      { text: 'API access', included: false },
      { text: 'Priority support', included: false },
    ],
  },
  {
    id: 'standard',
    name: 'Pro',
    description: 'For active traders who want an edge',
    priceMonthly: 99,
    priceYearly: 990,
    features: [
      { text: 'Extended funding rates (50+ pairs)', included: true },
      { text: 'Auto-refresh every 30 seconds', included: true },
      { text: 'Funding rate arbitrage scanner', included: true },
      { text: 'Telegram & email alerts', included: true },
      { text: 'Cross-exchange spread tracking', included: true },
      { text: 'Priority support (24hr response)', included: true },
      { text: 'Historical data (30 days)', included: true },
      { text: 'DEX/CEX arbitrage', included: false },
      { text: 'Full API access', included: false },
    ],
  },
  {
    id: 'dexcex',
    name: 'Premium',
    description: 'Complete arbitrage toolkit for serious traders',
    priceMonthly: 99.5,
    priceYearly: 995,
    features: [
      { text: 'Everything in Pro plan', included: true },
      { text: 'DEX/CEX arbitrage signals', included: true },
      { text: 'Multi-chain price monitoring', included: true },
      { text: 'Advanced backtesting tools', included: true },
      { text: '1-year historical data access', included: true },
      { text: 'Custom alert configurations', included: true },
      { text: 'Advanced analytics dashboard', included: true },
      { text: 'API access (coming soon)', included: false },
      { text: 'Dedicated account manager', included: false },
    ],
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    description: 'For professional traders and institutions',
    priceMonthly: 198.5,
    priceYearly: 1985,
    features: [
      { text: 'Everything in Premium plan', included: true },
      { text: 'Unlimited funding pairs', included: true },
      { text: 'Full API access with webhooks', included: true },
      { text: 'Escrow trading services', included: true },
      { text: 'Dedicated account manager', included: true },
      { text: 'Custom integrations support', included: true },
      { text: 'White-label options', included: true },
      { text: 'Priority feature requests', included: true },
      { text: 'Quarterly strategy calls', included: true },
    ],
  },
];

// FAQ data
const FAQ_DATA = [
  {
    question: 'How do crypto payments work?',
    answer: 'Select your preferred token and network, then send the exact amount to the provided wallet address. Once confirmed on the blockchain (usually within 5-15 minutes), your subscription activates instantly.',
  },
  {
    question: 'Which cryptocurrencies do you accept?',
    answer: 'We accept USDC, USDT, ETH, BNB, and MATIC on Ethereum, BNB Chain, Polygon, Arbitrum, and Base networks. More tokens coming soon!',
  },
  {
    question: 'Can I upgrade or downgrade my plan?',
    answer: 'Yes! Upgrades are instant - just pay for the new plan and the difference is prorated. Downgrades take effect at the end of your billing period.',
  },
  {
    question: 'What happens when my subscription expires?',
    answer: 'You\'ll receive email reminders 7 days and 1 day before expiry. If not renewed, your account reverts to the free plan but all your data and settings are preserved.',
  },
  {
    question: 'Is there a refund policy?',
    answer: 'Due to the nature of crypto payments, we cannot offer refunds. However, we offer a 7-day trial for new Pro subscribers - cancel anytime during the trial with no charge.',
  },
  {
    question: 'Do you offer team or enterprise plans?',
    answer: 'Yes! Contact us at enterprise@arbbotpro.com for custom pricing on team accounts, volume discounts, and dedicated support.',
  },
];

function PricingPage() {
  const { isConnected } = useAccount();
  const { isAuthenticated } = useAuth();
  const {
    subscription,
    plans: contextPlans,
    tokens,
    getPrice,
    refreshPlans,
  } = useSubscription();
  const navigate = useNavigate();
  
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [selectedToken, setSelectedToken] = useState('USDC');
  const [selectedChain, setSelectedChain] = useState('polygon');
  const [tokenPrices, setTokenPrices] = useState({});
  const [loadingPrices, setLoadingPrices] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  // Helper to normalize features array
  const normalizeFeatures = (features, defaultFeatures = []) => {
    // If features is undefined/null, use default
    if (!features) return defaultFeatures;
    
    // If features is not an array, wrap in array
    if (!Array.isArray(features)) return defaultFeatures;
    
    // If features is empty, use default
    if (features.length === 0) return defaultFeatures;
    
    // Check if features are already in object format {text, included}
    if (features[0] && typeof features[0] === 'object' && 'text' in features[0]) {
      return features;
    }
    
    // Convert string array to object format (all included by default)
    return features.map(f => ({
      text: typeof f === 'string' ? f : String(f),
      included: true
    }));
  };

  // Use context plans or fallback - ALWAYS prioritize DEFAULT_PLANS features
  const plans = useMemo(() => {
    // Always use DEFAULT_PLANS as the source of truth for features
    return DEFAULT_PLANS.map(defaultPlan => {
      const config = PLAN_CONFIGS[defaultPlan.id] || {};
      // Find matching context plan if exists (for prices from API)
      const contextPlan = contextPlans?.find(cp => cp.id === defaultPlan.id);
      
      return {
        ...defaultPlan,
        ...config,
        // Override prices from context if available, but keep default features
        priceMonthly: contextPlan?.priceMonthly ?? defaultPlan.priceMonthly,
        priceYearly: contextPlan?.priceYearly ?? defaultPlan.priceYearly,
        // Always use default features
        features: defaultPlan.features,
      };
    });
  }, [contextPlans]);

  // Get available chains for selected token
  // Handle both old format { chain: [tokens] } and new format { tokens: [], chains: [] }
  const availableChains = useMemo(() => {
    if (!tokens) {
      return Object.keys(CHAIN_INFO);
    }
    
    // New backend format: { tokens: [...], chains: [...] }
    if (tokens.chains && Array.isArray(tokens.chains)) {
      // Find the selected token in the tokens array
      const tokenData = tokens.tokens?.find(t => t.symbol === selectedToken);
      if (tokenData && tokenData.chains) {
        // Return chain names from the token's available chains
        return tokenData.chains.map(c => {
          const chainName = c.chainName?.toLowerCase() || '';
          // Map chain names to keys used in CHAIN_INFO
          if (chainName.includes('ethereum') || chainName.includes('mainnet')) return 'ethereum';
          if (chainName.includes('bnb') || chainName.includes('bsc')) return 'bsc';
          if (chainName.includes('polygon')) return 'polygon';
          if (chainName.includes('arbitrum')) return 'arbitrum';
          if (chainName.includes('base')) return 'base';
          return chainName;
        }).filter(c => c && CHAIN_INFO[c]);
      }
      // Fallback to all chains if token not found
      return tokens.chains.map(c => {
        const name = (c.name || '').toLowerCase();
        if (name.includes('ethereum')) return 'ethereum';
        if (name.includes('bnb') || name.includes('bsc')) return 'bsc';
        if (name.includes('polygon')) return 'polygon';
        if (name.includes('arbitrum')) return 'arbitrum';
        if (name.includes('base')) return 'base';
        return null;
      }).filter(c => c && CHAIN_INFO[c]);
    }
    
    // Old format: { chain: [tokens] }
    if (typeof tokens === 'object' && !Array.isArray(tokens)) {
      return Object.entries(tokens)
        .filter(([chain, chainTokens]) => Array.isArray(chainTokens) && chainTokens.includes(selectedToken))
        .map(([chain]) => chain);
    }
    
    return Object.keys(CHAIN_INFO);
  }, [tokens, selectedToken]);

  // Get all unique tokens
  // Handle both old format { chain: [tokens] } and new format { tokens: [], chains: [] }
  const allTokens = useMemo(() => {
    if (!tokens) {
      return Object.keys(TOKEN_INFO);
    }
    
    // New backend format: { tokens: [...], chains: [...] }
    if (tokens.tokens && Array.isArray(tokens.tokens)) {
      return tokens.tokens.map(t => t.symbol).filter(Boolean);
    }
    
    // Old format: { chain: [tokens] }
    if (typeof tokens === 'object' && !tokens.chains) {
      const tokenSet = new Set();
      Object.values(tokens).forEach(chainTokens => {
        if (Array.isArray(chainTokens)) {
          chainTokens.forEach(token => tokenSet.add(token));
        }
      });
      if (tokenSet.size > 0) {
        return Array.from(tokenSet);
      }
    }
    
    return Object.keys(TOKEN_INFO);
  }, [tokens]);

  // Load plans on mount
  useEffect(() => {
    if (isAuthenticated && refreshPlans) {
      refreshPlans();
    }
  }, [isAuthenticated, refreshPlans]);

  // Auto-select first chain when token changes
  useEffect(() => {
    if (availableChains.length > 0 && !availableChains.includes(selectedChain)) {
      setSelectedChain(availableChains[0]);
    }
  }, [availableChains, selectedChain]);

  // Fetch token prices
  useEffect(() => {
    const fetchPrices = async () => {
      if (!selectedToken || plans.length === 0 || !isAuthenticated || !getPrice) return;
      
      setLoadingPrices(true);
      const prices = {};
      
      for (const plan of plans) {
        if (plan.id === 'free') continue;
        try {
          const priceData = await getPrice(plan.id, selectedToken, selectedPeriod);
          prices[plan.id] = priceData;
        } catch (error) {
          console.error(`Error fetching price for ${plan.id}:`, error);
        }
      }
      
      setTokenPrices(prices);
      setLoadingPrices(false);
    };

    fetchPrices();
  }, [selectedToken, selectedPeriod, plans, getPrice, isAuthenticated]);

  const handleSelectPlan = (plan) => {
    if (!isAuthenticated) {
      navigate(ROUTES.SIGNUP || '/signup');
      return;
    }
    
    if (plan.id === 'free') return;
    if (subscription?.plan === plan.id) return;
    
    // If wallet not connected, prompt to connect first
    // Store plan details for redirect after connection
    if (!isConnected) {
      setSelectedPlan(plan);
      setShowConnectModal(true);
      return;
    }
    
    // Wallet connected - redirect to checkout page
    navigate(`/checkout?plan=${plan.id}&period=${selectedPeriod}`);
  };

  // Handle wallet connection completion - redirect to checkout page
  const handleWalletConnected = () => {
    setShowConnectModal(false);
    if (selectedPlan) {
      // Redirect to checkout page with plan details
      navigate(`/checkout?plan=${selectedPlan.id}&period=${selectedPeriod}`);
    }
  };

  const getDisplayPrice = (plan) => {
    if (plan.id === 'free') return 0;
    return selectedPeriod === 'yearly' 
      ? (plan.priceYearly || plan.priceMonthly * 10)
      : (plan.priceMonthly || plan.price);
  };

  const getSavingsPercent = (plan) => {
    if (plan.id === 'free' || selectedPeriod !== 'yearly') return 0;
    const monthly = plan.priceMonthly || plan.price || 0;
    const yearly = plan.priceYearly || monthly * 10;
    return Math.round((1 - yearly / (monthly * 12)) * 100);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Navbar */}
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative overflow-hidden pt-20">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl" />
        </div>
        
        <div className="relative z-10 container mx-auto px-4 pt-16 pb-12">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-sm font-medium mb-6">
              <Tag size={16} />
              Limited Time: 20% off yearly plans
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Choose Your{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                Trading Plan
              </span>
            </h1>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              Unlock powerful arbitrage analytics, real-time alerts, and professional trading tools. 
              Pay with crypto, cancel anytime.
            </p>
          </div>

          {/* Period Toggle */}
          <div className="flex justify-center mb-12">
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-1.5 border border-white/10 inline-flex">
              <button
                onClick={() => setSelectedPeriod('monthly')}
                className={`px-6 py-2.5 rounded-lg font-medium transition-all ${
                  selectedPeriod === 'monthly'
                    ? 'bg-white text-gray-900'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setSelectedPeriod('yearly')}
                className={`px-6 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2 ${
                  selectedPeriod === 'yearly'
                    ? 'bg-white text-gray-900'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Yearly
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500 text-white">
                  -20%
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="container mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {plans.map((plan) => {
            const displayPrice = getDisplayPrice(plan);
            const savings = getSavingsPercent(plan);
            const tokenPrice = tokenPrices[plan.id];
            const Icon = plan.icon || Zap;
            const isCurrentPlan = subscription?.plan === plan.id;
            const isPopular = plan.id === 'standard';
            
            return (
              <div
                key={plan.id}
                className={`relative bg-white/5 backdrop-blur-sm rounded-2xl border transition-all hover:scale-[1.02] ${
                  isPopular 
                    ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/10' 
                    : isCurrentPlan 
                    ? 'border-cyan-500/50' 
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                {/* Badge */}
                {plan.badge && !isCurrentPlan && (
                  <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 ${plan.badgeColor} text-white text-xs font-bold rounded-full shadow-lg`}>
                    {plan.badge}
                  </div>
                )}
                
                {isCurrentPlan && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-cyan-500 text-white text-xs font-bold rounded-full shadow-lg">
                    Current Plan
                  </div>
                )}

                <div className="p-6">
                  {/* Plan Icon & Name */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center shadow-lg`}>
                      <Icon size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                      <p className="text-xs text-gray-500">{plan.description}</p>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-6">
                    <div className="flex items-end gap-1">
                      <span className="text-4xl font-bold text-white">
                        {displayPrice === 0 ? 'Free' : `$${displayPrice}`}
                      </span>
                      {displayPrice > 0 && (
                        <span className="text-gray-500 mb-1">
                          /{selectedPeriod === 'yearly' ? 'year' : 'mo'}
                        </span>
                      )}
                    </div>
                    {savings > 0 && (
                      <p className="text-emerald-400 text-sm mt-1">Save {savings}% with yearly</p>
                    )}
                    {tokenPrice && (
                      <p className="text-gray-500 text-sm mt-1">
                        ≈ {tokenPrice.tokenAmount} {tokenPrice.token}
                      </p>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-6">
                    {(Array.isArray(plan.features) ? plan.features : []).map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        {feature.included !== false ? (
                          <Check size={18} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <X size={18} className="text-gray-600 flex-shrink-0 mt-0.5" />
                        )}
                        <span className={feature.included !== false ? 'text-gray-300 text-sm' : 'text-gray-600 text-sm'}>
                          {feature.text || (typeof feature === 'string' ? feature : '')}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <button
                    onClick={() => handleSelectPlan(plan)}
                    disabled={isCurrentPlan || loadingPrices}
                    className={`w-full py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                      isCurrentPlan
                        ? 'bg-cyan-500/20 text-cyan-400 cursor-not-allowed border border-cyan-500/30'
                        : plan.id === 'free'
                        ? 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                        : isPopular
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white shadow-lg shadow-emerald-500/25'
                        : 'bg-white/10 hover:bg-white/15 text-white border border-white/10'
                    }`}
                  >
                    {isCurrentPlan ? (
                      <>
                        <Check size={18} />
                        Active
                      </>
                    ) : plan.id === 'free' ? (
                      'Free Forever'
                    ) : loadingPrices ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        Get Started
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="container mx-auto px-4 pb-20">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-8 flex items-center justify-center gap-3">
            <HelpCircle size={24} className="text-emerald-400" />
            Frequently Asked Questions
          </h2>
          
          <div className="space-y-3">
            {FAQ_DATA.map((faq, index) => (
              <div 
                key={index}
                className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                  className="w-full flex items-center justify-between p-5 text-left"
                >
                  <span className="text-white font-medium pr-4">{faq.question}</span>
                  <ChevronDown 
                    size={20} 
                    className={`text-gray-400 flex-shrink-0 transition-transform ${
                      openFaqIndex === index ? 'rotate-180' : ''
                    }`} 
                  />
                </button>
                {openFaqIndex === index && (
                  <div className="px-5 pb-5 pt-0">
                    <p className="text-gray-400 leading-relaxed">{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 pb-20">
        <div className="max-w-4xl mx-auto text-center bg-gradient-to-r from-emerald-900/30 to-cyan-900/30 rounded-2xl border border-emerald-500/20 p-12">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
            Ready to Start Trading?
          </h2>
          <p className="text-gray-400 mb-8 max-w-xl mx-auto">
            Join 1,250+ professional traders using Arbot Pro to discover and execute profitable arbitrage opportunities.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to={ROUTES.SIGNUP || '/signup'}
              className="px-8 py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-semibold rounded-xl transition-all shadow-lg shadow-emerald-500/25 flex items-center gap-2"
            >
              Get Started Free
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/contact"
              className="px-8 py-3.5 bg-white/5 hover:bg-white/10 text-white font-medium rounded-xl border border-white/10 transition-all"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </div>
      
      {/* Trust Indicators */}
      <div className="container mx-auto px-4 pb-16">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center p-6 bg-white/5 rounded-xl border border-white/10">
              <Users size={32} className="text-emerald-400 mx-auto mb-3" />
              <div className="text-2xl font-bold text-white">1,250+</div>
              <div className="text-sm text-gray-500">Active Traders</div>
            </div>
            <div className="text-center p-6 bg-white/5 rounded-xl border border-white/10">
              <TrendingUp size={32} className="text-cyan-400 mx-auto mb-3" />
              <div className="text-2xl font-bold text-white">$2.5M+</div>
              <div className="text-sm text-gray-500">Volume Tracked</div>
            </div>
            <div className="text-center p-6 bg-white/5 rounded-xl border border-white/10">
              <Clock size={32} className="text-purple-400 mx-auto mb-3" />
              <div className="text-2xl font-bold text-white">99.9%</div>
              <div className="text-sm text-gray-500">Uptime</div>
            </div>
            <div className="text-center p-6 bg-white/5 rounded-xl border border-white/10">
              <Globe size={32} className="text-amber-400 mx-auto mb-3" />
              <div className="text-2xl font-bold text-white">50+</div>
              <div className="text-sm text-gray-500">DEX/CEX Pairs</div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <Footer />

      {/* Connect Wallet Modal */}
      <ConnectWalletModal
        isOpen={showConnectModal}
        onClose={() => {
          setShowConnectModal(false);
          // If wallet connected during this modal, redirect to checkout page
          if (isConnected && selectedPlan) {
            navigate(`/checkout?plan=${selectedPlan.id}&period=${selectedPeriod}`);
          }
        }}
      />

      {/* Checkout Modal - Legacy (keeping for backward compatibility) */}
      {showCheckoutModal && (
        <EnhancedCheckoutFlow
          isOpen={showCheckoutModal}
          onClose={() => {
            setShowCheckoutModal(false);
            setSelectedPlan(null);
          }}
          preselectedPlan={selectedPlan}
        />
      )}
    </div>
  );
}

export default PricingPage;
