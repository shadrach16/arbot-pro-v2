import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  Menu, X, ChevronDown, ChevronRight, LogOut, User, Settings,
  Activity, BarChart3, Calculator, LineChart, Layers, Wallet,
  TrendingUp, Shield, Bell, ExternalLink, Terminal, Crown, Loader2, AlertCircle
} from "lucide-react";
import { useAccount, useDisconnect } from 'wagmi';
import ConnectWalletModal from "./ConnectWalletModal";
import { useAuth } from "../hooks/useAuth";
import { useAutoConnect } from "../hooks/useAutoConnect";

// ===========================================
// ARBBOT PRO LOGO
// ===========================================
const ArbbotLogo = ({ size = 32 }) => (
  <div 
    className="flex items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500"
    style={{ width: size, height: size }}
  >
    <Terminal size={size * 0.6} className="text-white" />
  </div>
);

// ===========================================
// NAVIGATION LINKS CONFIG
// ===========================================
const mainNavLinks = [
  {
    label: "Futures",
    href: "/futures",
    icon: Activity,
    description: "Funding rate scanner",
  },
  {
    label: "Arbitrage",
    href: "/arbitrage",
    icon: TrendingUp,
    description: "DEX/CEX opportunities",
  },
  {
    label: "Calculators",
    href: "/calculator",
    icon: Calculator,
    description: "Trading calculators",
  },
  {
    label: "Charts",
    href: "/charts",
    icon: LineChart,
    description: "Market analysis",
  },
];

const moreNavLinks = [
  { label: "Services", href: "/services", icon: Layers },
  { label: "Portfolio", href: "/portfolio", icon: Wallet },
  { label: "Dashboard", href: "/dashboard", icon: BarChart3 },
];

// ===========================================
// MOBILE MENU COMPONENT
// ===========================================
const MobileMenu = ({ 
  isOpen, 
  onClose, 
  isConnected, 
  address, 
  onConnect, 
  onDisconnect,
  isAuthenticated 
}) => {
  const location = useLocation();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] lg:hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/90 backdrop-blur-md"
        onClick={onClose}
      />
      
      {/* Menu Panel - Full screen on mobile */}
      <div className="absolute inset-0 sm:right-0 sm:left-auto sm:w-[320px] bg-[#0a0a0a] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <ArbbotLogo size={36} />
            <div>
              <span className="font-bold text-white text-lg">Arbbot Pro</span>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-emerald-400 text-[10px] font-medium">LIVE</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2.5 text-gray-400 hover:text-white rounded-xl hover:bg-white/5 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* User Section */}
        <div className="p-4 border-b border-white/5">
          {isConnected ? (
            <div className="bg-white/5 rounded-xl p-4 border border-white/10">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                  <Wallet size={20} className="text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Connected</p>
                  <p className="text-white font-bold text-sm truncate">
                    {address?.slice(0, 8)}...{address?.slice(-6)}
                  </p>
                </div>
                <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
              </div>
              <button 
                onClick={() => { onDisconnect(); onClose(); }}
                className="w-full flex items-center justify-center gap-2 text-red-400 font-semibold py-2.5 rounded-lg border border-red-400/20 hover:bg-red-400/10 transition-colors text-sm"
              >
                <LogOut size={16} />
                Disconnect
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <button 
                onClick={() => { onConnect(); onClose(); }}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Wallet size={18} />
                Connect Wallet
              </button>
              
              {!isAuthenticated && (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={onClose}
                    className="text-center bg-white/5 hover:bg-white/10 text-white font-semibold py-3 rounded-xl border border-white/10 text-sm transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={onClose}
                    className="text-center bg-white/10 hover:bg-white/15 text-white font-semibold py-3 rounded-xl border border-white/10 text-sm transition-colors"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Main Navigation */}
        <nav className="p-4">
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-3 px-2">
            Trading Tools
          </p>
          <div className="space-y-1">
            {mainNavLinks.map((link) => {
              const isActive = location.pathname === link.href;
              const Icon = link.icon;
              
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all ${
                    isActive 
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" 
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={20} className={isActive ? "text-emerald-400" : ""} />
                  <div className="flex-1">
                    <span className="font-semibold block">{link.label}</span>
                    <span className="text-[11px] text-gray-500">{link.description}</span>
                  </div>
                  <ChevronRight size={16} className="text-gray-600" />
                </Link>
              );
            })}
          </div>
        </nav>

        {/* More Links */}
        <div className="px-4 pb-4">
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-3 px-2">
            More
          </p>
          <div className="space-y-1">
            {moreNavLinks.map((link) => {
              const isActive = location.pathname === link.href;
              const Icon = link.icon;
              
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive 
                      ? "bg-emerald-500/10 text-emerald-400" 
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  <span className="font-medium">{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Pricing CTA */}
        <div className="p-4 border-t border-white/5">
          <Link
            to="/pricing"
            onClick={onClose}
            className="flex items-center justify-between p-4 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 rounded-xl group hover:border-emerald-500/40 transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                <Crown size={20} className="text-emerald-400" />
              </div>
              <div>
                <span className="text-white font-bold block text-sm">Upgrade to Pro</span>
                <span className="text-gray-500 text-xs">Unlock all features</span>
              </div>
            </div>
            <ChevronRight size={18} className="text-gray-500 group-hover:text-emerald-400 transition-colors" />
          </Link>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/5 mt-auto">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>© 2024 Arbbot Pro</span>
            <div className="flex items-center gap-3">
              <Link to="/terms" onClick={onClose} className="hover:text-white">Terms</Link>
              <Link to="/privacy" onClick={onClose} className="hover:text-white">Privacy</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===========================================
// DESKTOP DROPDOWN COMPONENT
// ===========================================
const NavDropdown = ({ label, items }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
          isOpen ? 'text-white' : 'text-gray-400 hover:text-white'
        }`}
      >
        {label}
        <ChevronDown size={14} className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-56 bg-[#111] border border-white/10 rounded-xl shadow-xl py-2 z-50">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;
            
            return (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                  isActive 
                    ? 'text-emerald-400 bg-emerald-500/10' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-emerald-400' : ''} />
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ===========================================
// USER DROPDOWN COMPONENT
// ===========================================
const UserDropdown = ({ address, onDisconnect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative z-50" ref={containerRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white px-3 py-2 rounded-xl border border-white/10 transition-all"
      >
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
          <User size={12} className="text-white" />
        </div>
        <span className="text-sm font-medium hidden sm:inline">
          {address?.slice(0, 6)}...{address?.slice(-4)}
        </span>
        <ChevronDown size={14} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-[#111] border border-white/10 rounded-xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="p-4 bg-white/5 border-b border-white/5">
            <div className="flex items-center justify-between mb-1">
              <span className="text-gray-500 text-[10px] font-medium uppercase tracking-wider">Wallet</span>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-emerald-400 text-[10px]">Connected</span>
              </div>
            </div>
            <p className="text-white font-bold">{address?.slice(0, 8)}...{address?.slice(-6)}</p>
          </div>
          
          {/* Menu Items */}
          <div className="p-2">
            <Link
              to="/dashboard"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg text-sm transition-colors"
            >
              <BarChart3 size={16} />
              Dashboard
            </Link>
            <Link
              to="/settings"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg text-sm transition-colors"
            >
              <Settings size={16} />
              Settings
            </Link>
            <div className="my-2 border-t border-white/5" />
            <button 
              onClick={() => { onDisconnect(); setIsOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-red-400 hover:bg-red-400/10 rounded-lg text-sm transition-colors"
            >
              <LogOut size={16} />
              Disconnect
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ===========================================
// MAIN NAVBAR COMPONENT
// ===========================================
const Navbar = ({ onConnect }) => {
  const { isConnected, address } = useAccount();
  const { disconnect } = useDisconnect();
  const { status: autoConnectStatus, error: autoConnectError, doConnect: autoDoConnect } = useAutoConnect();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [showAutoConnectError, setShowAutoConnectError] = useState(false);
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  // Show error toast when auto-connect fails
  useEffect(() => {
    if (autoConnectStatus === 'failed') {
      setShowAutoConnectError(true);
      const timer = setTimeout(() => setShowAutoConnectError(false), 6000);
      return () => clearTimeout(timer);
    }
  }, [autoConnectStatus]);

  const handleConnect = () => {
    if (onConnect) {
      onConnect();
    } else {
      setShowConnectModal(true);
    }
  };

  const isAutoConnecting = autoConnectStatus === 'detecting' || autoConnectStatus === 'connecting';
  const isProviderReady = autoConnectStatus === 'provider-ready';

  return (
    <>
      <nav className="sticky top-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-white/5">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16">
            {/* Left: Logo & Nav */}
            <div className="flex items-center gap-6 lg:gap-10">
              {/* Logo */}
              <Link to="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity">
                <ArbbotLogo size={32} />
                <div className="hidden sm:block">
                  <span className="font-bold text-white text-lg tracking-tight">Arbbot</span>
                  <span className="font-bold text-emerald-400 text-lg tracking-tight ml-0.5">Pro</span>
                </div>
              </Link>
              
              {/* Desktop Navigation */}
              <div className="hidden lg:flex items-center gap-6">
                {mainNavLinks.map((link) => {
                  const isActive = location.pathname === link.href;
                  return (
                    <Link 
                      key={link.href}
                      to={link.href} 
                      className={`text-sm font-medium transition-colors ${
                        isActive ? 'text-emerald-400' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
                <NavDropdown 
                  label="Services" 
                  items={moreNavLinks} 
                />
              </div>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Theme Toggle - Hidden for now */}
              {/* <button className="hidden sm:flex p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors">
                <Sun size={18} />
              </button> */}

              {/* Auth Buttons (Desktop) */}
              {!isAuthenticated && !isConnected && (
                <div className="hidden md:flex items-center gap-2">
                  <Link
                    to="/login"
                    className="px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/signup"
                    className="px-4 py-2 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 rounded-lg border border-white/10 transition-colors"
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {/* Connect Wallet / User Dropdown */}
              {isConnected ? (
                <UserDropdown address={address} onDisconnect={disconnect} />
              ) : isAutoConnecting ? (
                <button 
                  disabled
                  className="bg-emerald-500/70 text-white font-semibold px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl text-sm flex items-center gap-2 cursor-wait"
                >
                  <Loader2 size={16} className="animate-spin" />
                  <span className="hidden sm:inline">Connecting…</span>
                  <span className="sm:hidden">Connecting…</span>
                </button>
              ) : isProviderReady ? (
                <button 
                  onClick={() => autoDoConnect()}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl transition-all text-sm flex items-center gap-2 animate-pulse"
                >
                  <Wallet size={16} />
                  <span>Tap to Connect</span>
                </button>
              ) : (
                <button 
                  onClick={handleConnect}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl transition-all text-sm flex items-center gap-2"
                >
                  <Wallet size={16} className="hidden sm:block" />
                  <span className="hidden sm:inline">Connect Wallet</span>
                  <span className="sm:hidden">Connect</span>
                </button>
              )}

              {/* Mobile Menu Button */}
              <button 
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
              >
                <Menu size={22} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Auto-connect error banner (mobile only) */}
      {showAutoConnectError && autoConnectError && (
        <div className="fixed top-0 left-0 right-0 z-[100] px-3 pt-1 pb-2 sm:hidden">
          <div className="bg-[#1a1a1a] border border-red-500/40 rounded-xl px-4 py-3 flex items-start gap-3 shadow-lg shadow-black/40">
            <AlertCircle size={18} className="text-red-400 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-red-300 text-xs font-medium">Auto-connect failed</p>
              <p className="text-red-400 text-[11px] mt-0.5 break-words">{autoConnectError}</p>
              <button
                onClick={() => { setShowAutoConnectError(false); handleConnect(); }}
                className="mt-2 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
              >
                Connect manually →
              </button>
            </div>
            <button onClick={() => setShowAutoConnectError(false)} className="text-red-400 hover:text-red-300">
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      <MobileMenu 
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        isConnected={isConnected}
        address={address}
        onConnect={handleConnect}
        onDisconnect={disconnect}
        isAuthenticated={isAuthenticated}
      />

      {/* Connect Wallet Modal */}
      <ConnectWalletModal 
        isOpen={showConnectModal}
        onClose={() => setShowConnectModal(false)}
      />
    </>
  );
};

export default Navbar;
