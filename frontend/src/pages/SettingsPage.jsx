/**
 * Settings Page - Professional Redesign
 * 
 * User settings and account management with modern dark theme.
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSubscription } from '../hooks/useSubscription';
import { settingsApi, walletApi } from '../services/api';
import { formatAddress, formatDate } from '../utils/formatters';
import { PLAN_FEATURES, ROUTES } from '../utils/constants';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import TelegramConnect from '../components/services/TelegramConnect';
import AlertSettings from '../components/services/AlertSettings';
import toast from 'react-hot-toast';
import {
  User,
  Wallet,
  Crown,
  Bell,
  Shield,
  ChevronRight,
  Save,
  LogOut,
  Trash2,
  Star,
  Check,
  X,
  Copy,
  ExternalLink,
  Key,
  Smartphone,
  Mail,
  Star as StarIcon,
  Zap,
  TrendingUp,
  BarChart3,
  AlertTriangle
} from 'lucide-react';

// Tab configuration
const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'wallets', label: 'Wallets', icon: Wallet },
  { id: 'subscription', label: 'Subscription', icon: Crown },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
];

function SettingsPage() {
  const { user, refreshUser, logout } = useAuth();
  const { subscription } = useSubscription();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);

  // Check URL params for tab
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab && TABS.find(t => t.id === tab)) {
      setActiveTab(tab);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <div className="border-b border-white/5 bg-[#0a0a0a]/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Settings</h1>
              <p className="text-sm text-white/50">Manage your account and preferences</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 shrink-0">
            <nav className="bg-[#111]/80 border border-white/5 rounded-2xl p-2 lg:sticky lg:top-28">
              {TABS.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left
                      ${activeTab === tab.id
                        ? 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-white border border-emerald-500/30'
                        : 'text-white/60 hover:text-white hover:bg-white/5'
                      }
                    `}
                  >
                    <IconComponent className={`w-5 h-5 ${activeTab === tab.id ? 'text-emerald-400' : ''}`} />
                    <span className="font-medium">{tab.label}</span>
                    {activeTab === tab.id && (
                      <ChevronRight className="w-4 h-4 ml-auto text-emerald-400" />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-[#111]/80 border border-white/5 rounded-2xl p-6"
              >
                {activeTab === 'profile' && <ProfileTab user={user} refreshUser={refreshUser} />}
                {activeTab === 'wallets' && <WalletsTab user={user} refreshUser={refreshUser} />}
                {activeTab === 'subscription' && <SubscriptionTab subscription={subscription} />}
                {activeTab === 'notifications' && <NotificationsTab />}
                {activeTab === 'security' && <SecurityTab user={user} logout={logout} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileTab({ user, refreshUser }) {
  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await settingsApi.updateProfile({
        displayName: formData.displayName,
      });
      await refreshUser();
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to update profile');
    }
    
    setLoading(false);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
          <User className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Profile Information</h2>
          <p className="text-sm text-white/50">Update your personal details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar Section */}
        <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/10">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-2xl font-bold text-white">
            {formData.displayName?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <p className="text-white font-medium">{formData.displayName || 'User'}</p>
            <p className="text-sm text-white/50">{formData.email}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">Display Name</label>
            <input
              type="text"
              value={formData.displayName}
              onChange={(e) => setFormData(f => ({ ...f, displayName: e.target.value }))}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
              placeholder="Enter your name"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-white/70 mb-2">Email</label>
            <div className="relative">
              <input
                type="email"
                value={formData.email}
                disabled
                className="w-full px-4 py-3 bg-white/5 border border-white/5 rounded-xl text-white/40 cursor-not-allowed"
              />
              <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            </div>
            <p className="text-xs text-white/40 mt-1">Email cannot be changed</p>
          </div>
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/20 disabled:opacity-50 transition-all"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </button>
      </form>
    </div>
  );
}

function WalletsTab({ user, refreshUser }) {
  const wallets = user?.wallets || [];
  const [loading, setLoading] = useState(false);

  const handleUnlink = async (walletId) => {
    if (!confirm('Are you sure you want to unlink this wallet?')) return;
    
    setLoading(true);
    try {
      await walletApi.unlink(walletId);
      await refreshUser();
      toast.success('Wallet unlinked');
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to unlink wallet');
    }
    setLoading(false);
  };

  const handleSetPrimary = async (walletId) => {
    setLoading(true);
    try {
      await walletApi.setPrimary(walletId);
      await refreshUser();
      toast.success('Primary wallet updated');
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to set primary wallet');
    }
    setLoading(false);
  };

  const copyAddress = (address) => {
    navigator.clipboard.writeText(address);
    toast.success('Address copied!');
  };

  const chainIcons = {
    ethereum: '⟠',
    bnb: '◆',
    polygon: '⬡',
    solana: '◎'
  };

  const chainColors = {
    ethereum: 'from-blue-500 to-indigo-500',
    bnb: 'from-yellow-500 to-orange-500',
    polygon: 'from-purple-500 to-violet-500',
    solana: 'from-emerald-500 to-cyan-500'
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Connected Wallets</h2>
            <p className="text-sm text-white/50">{wallets.length} wallet{wallets.length !== 1 ? 's' : ''} connected</p>
          </div>
        </div>
      </div>
      
      {wallets.length === 0 ? (
        <div className="text-center py-12 bg-white/5 rounded-2xl border border-dashed border-white/10">
          <Wallet className="w-12 h-12 text-white/20 mx-auto mb-4" />
          <p className="text-white/50 mb-4">No wallets connected</p>
          <button className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-bold rounded-xl">
            Connect Wallet
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {wallets.map((wallet) => (
            <div 
              key={wallet.id} 
              className={`
                relative overflow-hidden rounded-xl border transition-all
                ${wallet.isPrimary 
                  ? 'bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border-emerald-500/30' 
                  : 'bg-white/5 border-white/10 hover:border-white/20'}
              `}
            >
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${chainColors[wallet.chain] || 'from-gray-500 to-gray-600'} flex items-center justify-center text-xl`}>
                    {chainIcons[wallet.chain] || '◯'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-white font-mono font-medium">{formatAddress(wallet.address)}</p>
                      <button 
                        onClick={() => copyAddress(wallet.address)}
                        className="p-1 hover:bg-white/10 rounded transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5 text-white/40" />
                      </button>
                    </div>
                    <p className="text-white/50 text-sm capitalize">{wallet.chain}</p>
                  </div>
                  {wallet.isPrimary && (
                    <span className="flex items-center gap-1 px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-lg">
                      <Star className="w-3 h-3" />
                      Primary
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!wallet.isPrimary && (
                    <button
                      onClick={() => handleSetPrimary(wallet.id)}
                      disabled={loading}
                      className="px-4 py-2 text-sm font-medium text-white/60 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-all"
                    >
                      Set Primary
                    </button>
                  )}
                  <button
                    onClick={() => handleUnlink(wallet.id)}
                    disabled={loading}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SubscriptionTab({ subscription }) {
  const plan = PLAN_FEATURES[subscription?.plan] || PLAN_FEATURES.free;
  const isPremium = subscription?.plan === 'premium';

  const features = [
    { label: 'Funding Rates', value: plan.fundingRatesLimit === Infinity ? 'Unlimited' : plan.fundingRatesLimit, enabled: true, icon: TrendingUp },
    { label: 'Arbitrage Signals', value: plan.arbitrageSignals ? 'Yes' : 'No', enabled: plan.arbitrageSignals, icon: Zap },
    { label: 'Backtesting', value: plan.backtesting ? 'Yes' : 'No', enabled: plan.backtesting, icon: BarChart3 },
    { label: 'Custom Alerts', value: plan.alerts ? 'Yes' : 'No', enabled: plan.alerts, icon: Bell },
    { label: 'Escrow Services', value: plan.escrow ? 'Yes' : 'No', enabled: plan.escrow, icon: Shield },
  ];

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${isPremium ? 'from-amber-500 to-orange-500' : 'from-gray-500 to-gray-600'} flex items-center justify-center`}>
          <Crown className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Subscription</h2>
          <p className="text-sm text-white/50">Manage your plan and billing</p>
        </div>
      </div>
      
      {/* Current Plan Card */}
      <div className={`
        relative overflow-hidden rounded-2xl border p-6 mb-6
        ${isPremium 
          ? 'bg-gradient-to-br from-amber-500/10 via-orange-500/10 to-red-500/10 border-amber-500/30' 
          : 'bg-white/5 border-white/10'}
      `}>
        {isPremium && (
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-b from-amber-500/20 to-transparent blur-3xl" />
        )}
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <p className="text-white/50 text-sm">Current Plan</p>
              {isPremium && (
                <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/20 text-amber-400 text-xs font-semibold rounded-full">
                  <Crown className="w-3 h-3" />
                  Premium
                </span>
              )}
            </div>
            <p className="text-3xl font-bold text-white">{plan.name}</p>
            {subscription?.expiresAt && (
              <p className="text-white/50 text-sm mt-1">
                Renews on {formatDate(subscription.expiresAt)}
              </p>
            )}
          </div>
          {plan.price > 0 && (
            <div className="text-right">
              <p className="text-4xl font-black text-white">${plan.price}</p>
              <p className="text-white/50 text-sm">/month</p>
            </div>
          )}
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
        {features.map((feature, index) => {
          const IconComponent = feature.icon;
          return (
            <div 
              key={index}
              className={`
                flex items-center gap-3 p-4 rounded-xl border
                ${feature.enabled 
                  ? 'bg-emerald-500/5 border-emerald-500/20' 
                  : 'bg-white/5 border-white/5'}
              `}
            >
              <div className={`
                w-10 h-10 rounded-lg flex items-center justify-center
                ${feature.enabled ? 'bg-emerald-500/20' : 'bg-white/5'}
              `}>
                <IconComponent className={`w-5 h-5 ${feature.enabled ? 'text-emerald-400' : 'text-white/30'}`} />
              </div>
              <div>
                <p className="text-white/70 text-sm">{feature.label}</p>
                <p className={`font-semibold ${feature.enabled ? 'text-white' : 'text-white/40'}`}>
                  {feature.value}
                </p>
              </div>
              {feature.enabled ? (
                <Check className="w-5 h-5 text-emerald-400 ml-auto" />
              ) : (
                <X className="w-5 h-5 text-white/20 ml-auto" />
              )}
            </div>
          );
        })}
      </div>

      {!isPremium && (
        <Link
          to={ROUTES.PRICING}
          className="flex items-center justify-center gap-2 w-full px-6 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-amber-500/20 transition-all"
        >
          <Crown className="w-5 h-5" />
          Upgrade to Premium
        </Link>
      )}
    </div>
  );
}

function NotificationsTab() {
  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
          <Bell className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Notifications</h2>
          <p className="text-sm text-white/50">Configure your alert preferences</p>
        </div>
      </div>
      
      <div className="space-y-6">
        <TelegramConnect />
        <AlertSettings />
      </div>
    </div>
  );
}

function SecurityTab({ user, logout }) {
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Security</h2>
          <p className="text-sm text-white/50">Protect your account</p>
        </div>
      </div>
      
      <div className="space-y-4">
        {/* Password */}
        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
              <Key className="w-5 h-5 text-white/50" />
            </div>
            <div>
              <p className="text-white font-medium">Password</p>
              <p className="text-white/40 text-sm">Last changed: Never</p>
            </div>
          </div>
          <button
            onClick={() => setShowPasswordForm(!showPasswordForm)}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-medium rounded-lg transition-all"
          >
            Change
          </button>
        </div>
        
        {/* 2FA */}
        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-white/50" />
            </div>
            <div>
              <p className="text-white font-medium">Two-Factor Authentication</p>
              <p className="text-white/40 text-sm">Add an extra layer of security</p>
            </div>
          </div>
          <button className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-medium rounded-lg transition-all">
            Enable
          </button>
        </div>

        {/* Active Sessions */}
        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
              <ExternalLink className="w-5 h-5 text-white/50" />
            </div>
            <div>
              <p className="text-white font-medium">Active Sessions</p>
              <p className="text-white/40 text-sm">Manage your logged in devices</p>
            </div>
          </div>
          <button className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-medium rounded-lg transition-all">
            View All
          </button>
        </div>
        
        {/* Danger Zone */}
        <div className="mt-8 pt-6 border-t border-white/10">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <p className="text-red-400 font-medium text-sm">Danger Zone</p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-6 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-bold rounded-xl border border-red-500/30 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
