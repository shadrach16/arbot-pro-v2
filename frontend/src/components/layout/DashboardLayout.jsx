import React, { useState, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccount, useDisconnect } from 'wagmi';
import { 
  LayoutDashboard, 
  TrendingUp, 
  BarChart2, 
  Calculator, 
  LineChart,
  Settings, 
  CreditCard,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Terminal,
  Sun,
  Moon,
  Wallet,
  Copy,
  ExternalLink,
  Check,
  User,
  Shield,
  HelpCircle,
  Home,
  RefreshCw,
  ArrowLeftRight,
  Zap,
  Crown,
  Briefcase
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSubscription } from '../../hooks/useSubscription';
import { useTheme } from '../../context/ThemeContext';
import { NotificationBell } from '../Notifications';
import ConnectWalletModal from '../ConnectWalletModal';

// Navigation Items Configuration
const navItems = [
  { 
    id: 'dashboard', 
    label: 'Dashboard', 
    icon: LayoutDashboard, 
    path: '/dashboard',
    description: 'Overview & stats'
  },
  { 
    id: 'futures', 
    label: 'Funding Rates', 
    icon: TrendingUp, 
    path: '/futures',
    description: 'Real-time rates',
    badge: 'Live'
  },
  { 
    id: 'arbitrage', 
    label: 'Arbitrage', 
    icon: BarChart2, 
    path: '/arbitrage',
    description: 'Spot opportunities',
    isPro: true
  },
  { 
    id: 'calculator', 
    label: 'Calculator', 
    icon: Calculator, 
    path: '/calculator',
    description: 'APR calculator'
  },
  { 
    id: 'swap', 
    label: 'Token Swap', 
    icon: ArrowLeftRight, 
    path: '/swap',
    description: 'Cross-chain swap'
  },
  { 
    id: 'charts', 
    label: 'Charts', 
    icon: LineChart, 
    path: '/charts',
    description: 'Advanced charts'
  },
];

const bottomNavItems = [
  { id: 'services', label: 'Services', icon: Briefcase, path: '/services', description: 'Premium services' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings', description: 'Account settings' },
  { id: 'pricing', label: 'Pricing', icon: CreditCard, path: '/pricing', description: 'Plans & billing' },
];

// Mobile Bottom Nav Items
const mobileBottomItems = [
  { id: 'home', label: 'Home', icon: Home, path: '/dashboard' },
  { id: 'futures', label: 'Rates', icon: TrendingUp, path: '/futures' },
  { id: 'swap', label: 'Swap', icon: ArrowLeftRight, path: '/swap' },
  { id: 'arbitrage', label: 'Arb', icon: BarChart2, path: '/arbitrage' },
  { id: 'settings', label: 'More', icon: Menu, path: null, isMenu: true },
];

// Sidebar Logo Component
const SidebarLogo = ({ collapsed }) => (
  <Link to="/dashboard" className="flex items-center gap-3 px-2 group">
    <div className="relative flex-shrink-0">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-xl blur-md opacity-50 group-hover:opacity-70 transition-opacity" />
      <div className="relative w-10 h-10 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
        <Terminal className="w-5 h-5 text-white" />
      </div>
    </div>
    <AnimatePresence>
      {!collapsed && (
        <motion.div
          initial={{ opacity: 0, width: 0 }}
          animate={{ opacity: 1, width: 'auto' }}
          exit={{ opacity: 0, width: 0 }}
          className="overflow-hidden"
        >
          <span className="text-lg font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent whitespace-nowrap">
            Arbot Pro
          </span>
          <div className="text-[10px] text-gray-500 font-medium tracking-wider">
            ARBITRAGE AI
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </Link>
);

// Sidebar Nav Item Component
const NavItem = ({ item, isActive, collapsed, isPro, hasAccess }) => {
  const Icon = item.icon;
  const locked = item.isPro && !hasAccess;
  
  return (
    <Link
      to={item.path}
      className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
        isActive 
          ? 'bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 text-white' 
          : locked
            ? 'text-gray-600 cursor-not-allowed'
            : 'text-gray-400 hover:text-white hover:bg-white/5'
      }`}
      onClick={(e) => locked && e.preventDefault()}
    >
      {/* Active indicator */}
      {isActive && (
        <motion.div 
          layoutId="activeIndicator"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-gradient-to-b from-emerald-400 to-cyan-400 rounded-r-full"
        />
      )}
      
      {/* Icon */}
      <div className={`relative flex-shrink-0 w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
        isActive 
          ? 'bg-gradient-to-br from-emerald-500/20 to-cyan-500/20' 
          : 'group-hover:bg-white/5'
      }`}>
        <Icon className={`w-5 h-5 transition-colors ${
          isActive ? 'text-emerald-400' : locked ? 'text-gray-600' : 'text-gray-400 group-hover:text-white'
        }`} />
        
        {/* Lock badge for pro items */}
        {locked && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500/20 border border-amber-500/30 rounded-full flex items-center justify-center">
            <Crown className="w-2.5 h-2.5 text-amber-400" />
          </div>
        )}
      </div>
      
      {/* Label */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 'auto' }}
            exit={{ opacity: 0, width: 0 }}
            className="flex-1 overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <span className={`text-sm font-medium whitespace-nowrap ${
                locked ? 'text-gray-600' : ''
              }`}>
                {item.label}
              </span>
              {item.badge && (
                <span className="ml-2 px-1.5 py-0.5 text-[10px] font-medium bg-emerald-500/20 text-emerald-400 rounded-full">
                  {item.badge}
                </span>
              )}
              {locked && (
                <span className="ml-2 px-1.5 py-0.5 text-[10px] font-medium bg-amber-500/20 text-amber-400 rounded-full">
                  PRO
                </span>
              )}
            </div>
            <p className="text-[11px] text-gray-500 truncate">{item.description}</p>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Tooltip for collapsed state */}
      {collapsed && (
        <div className="absolute left-full ml-2 px-3 py-2 bg-[#1a1a1a] border border-white/10 rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
          <div className="text-sm font-medium text-white">{item.label}</div>
          <div className="text-[11px] text-gray-500">{item.description}</div>
        </div>
      )}
    </Link>
  );
};

// User Profile Section
const UserProfile = ({ collapsed, user, onLogout }) => {
  const [showMenu, setShowMenu] = useState(false);
  
  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:bg-white/5 ${
          collapsed ? 'justify-center' : ''
        }`}
      >
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
            <span className="text-sm font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0f0f0f]" />
        </div>
        
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="flex-1 text-left overflow-hidden"
            >
              <div className="text-sm font-medium text-white truncate">
                {user?.name || 'User'}
              </div>
              <div className="text-[11px] text-gray-500 truncate">
                {user?.email || 'user@email.com'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </button>
      
      {/* Dropdown Menu */}
      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className={`absolute ${collapsed ? 'left-full ml-2 bottom-0' : 'left-0 right-0 bottom-full mb-2'} bg-[#1a1a1a] border border-white/10 rounded-xl overflow-hidden shadow-xl z-50`}
          >
            <Link
              to="/settings"
              className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
              onClick={() => setShowMenu(false)}
            >
              <User className="w-4 h-4" />
              Profile
            </Link>
            <Link
              to="/settings"
              className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
              onClick={() => setShowMenu(false)}
            >
              <Shield className="w-4 h-4" />
              Security
            </Link>
            <div className="border-t border-white/10" />
            <button
              onClick={() => {
                setShowMenu(false);
                onLogout();
              }}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Wallet Status Component
const WalletStatus = ({ onConnectWallet }) => {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const [copied, setCopied] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  
  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };
  
  const formatAddress = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };
  
  if (!isConnected) {
    return (
      <button
        onClick={onConnectWallet}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-emerald-500/20 transition-all"
      >
        <Wallet className="w-4 h-4" />
        Connect
      </button>
    );
  }
  
  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-xl hover:border-emerald-500/30 transition-all"
      >
        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
        <span className="text-sm font-medium text-white">{formatAddress(address)}</span>
        <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${showMenu ? 'rotate-90' : ''}`} />
      </button>
      
      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute right-0 top-full mt-2 w-56 bg-[#1a1a1a] border border-white/10 rounded-xl overflow-hidden shadow-xl z-50"
          >
            <div className="p-3 border-b border-white/10">
              <div className="text-xs text-gray-500 mb-1">Connected Wallet</div>
              <div className="text-sm font-mono text-white">{formatAddress(address)}</div>
            </div>
            
            <button
              onClick={copyAddress}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Address'}
            </button>
            
            <a
              href={`https://etherscan.io/address/${address}`}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              View on Explorer
            </a>
            
            <div className="border-t border-white/10" />
            
            <button
              onClick={() => {
                disconnect();
                setShowMenu(false);
              }}
              className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Disconnect
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Mobile Navigation Overlay
const MobileNav = ({ isOpen, onClose, user, onLogout, subscription }) => {
  const location = useLocation();
  
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
          
          {/* Slide-in Panel */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-[#0f0f0f] border-r border-white/10 z-50 lg:hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <SidebarLogo collapsed={false} />
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            
            {/* User Info */}
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                  <span className="text-lg font-bold text-white">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-white truncate">{user?.name || 'User'}</div>
                  <div className="text-sm text-gray-500 truncate">{user?.email || 'user@email.com'}</div>
                </div>
                {subscription?.plan && (
                  <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${
                    subscription.plan === 'pro' 
                      ? 'bg-emerald-500/20 text-emerald-400' 
                      : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {subscription.plan.toUpperCase()}
                  </span>
                )}
              </div>
            </div>
            
            {/* Navigation */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-1">
                {navItems.map((item) => (
                  <NavItem
                    key={item.id}
                    item={item}
                    isActive={location.pathname === item.path}
                    collapsed={false}
                    hasAccess={subscription?.plan === 'pro'}
                  />
                ))}
              </div>
              
              <div className="my-4 border-t border-white/10" />
              
              <div className="space-y-1">
                {bottomNavItems.map((item) => (
                  <NavItem
                    key={item.id}
                    item={item}
                    isActive={location.pathname === item.path}
                    collapsed={false}
                    hasAccess={true}
                  />
                ))}
              </div>
            </div>
            
            {/* Logout */}
            <div className="p-4 border-t border-white/10">
              <button
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 text-red-400 font-medium rounded-xl hover:bg-red-500/20 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Logout
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Mobile Bottom Navigation
const BottomNav = ({ onOpenMenu }) => {
  const location = useLocation();
  
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#0f0f0f]/95 backdrop-blur-xl border-t border-white/10 z-40 lg:hidden safe-area-bottom">
      <div className="flex items-center justify-around h-16">
        {mobileBottomItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          if (item.isMenu) {
            return (
              <button
                key={item.id}
                onClick={onOpenMenu}
                className="flex flex-col items-center justify-center gap-1 px-4 py-2"
              >
                <Icon className="w-5 h-5 text-gray-400" />
                <span className="text-[10px] text-gray-500">{item.label}</span>
              </button>
            );
          }
          
          return (
            <Link
              key={item.id}
              to={item.path}
              className="flex flex-col items-center justify-center gap-1 px-4 py-2"
            >
              <div className={`relative p-1.5 rounded-lg transition-all ${
                isActive ? 'bg-emerald-500/20' : ''
              }`}>
                <Icon className={`w-5 h-5 transition-colors ${
                  isActive ? 'text-emerald-400' : 'text-gray-400'
                }`} />
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-emerald-400 rounded-full"
                  />
                )}
              </div>
              <span className={`text-[10px] transition-colors ${
                isActive ? 'text-emerald-400 font-medium' : 'text-gray-500'
              }`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

// Main Layout Component
const DashboardLayout = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  
  const { user, logout } = useAuth();
  const { subscription } = useSubscription();
  const { theme, toggleTheme } = useTheme() || {};
  const isDark = theme !== 'light';
  
  const handleLogout = useCallback(() => {
    logout();
    navigate('/login');
  }, [logout, navigate]);
  
  // Get current page title
  const getCurrentTitle = () => {
    const currentItem = [...navItems, ...bottomNavItems].find(
      item => item.path === location.pathname
    );
    return currentItem?.label || 'Dashboard';
  };
  
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex">
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: sidebarCollapsed ? 80 : 260 }}
        transition={{ duration: 0.2 }}
        className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 bg-[#0f0f0f] border-r border-white/10 z-30"
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-white/10">
          <SidebarLogo collapsed={sidebarCollapsed} />
        </div>
        
        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {navItems.map((item) => (
              <NavItem
                key={item.id}
                item={item}
                isActive={location.pathname === item.path}
                collapsed={sidebarCollapsed}
                hasAccess={subscription?.plan === 'pro'}
              />
            ))}
          </div>
          
          <div className="my-4 border-t border-white/10" />
          
          <div className="space-y-1">
            {bottomNavItems.map((item) => (
              <NavItem
                key={item.id}
                item={item}
                isActive={location.pathname === item.path}
                collapsed={sidebarCollapsed}
                hasAccess={true}
              />
            ))}
          </div>
        </div>
        
        {/* User Profile */}
        <div className="p-3 border-t border-white/10">
          <UserProfile
            collapsed={sidebarCollapsed}
            user={user}
            onLogout={handleLogout}
          />
        </div>
        
        {/* Collapse Toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-[#1a1a1a] border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronLeft className="w-4 h-4 text-gray-400" />
          )}
        </button>
      </motion.aside>
      
      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-h-screen ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-[260px]'} transition-all duration-200`}>
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-[#0a0a0a]/80 backdrop-blur-xl border-b border-white/10">
          <div className="flex items-center justify-between h-16 px-4 md:px-6">
            {/* Left: Mobile menu + Page title */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden p-2 rounded-xl hover:bg-white/10 transition-colors"
              >
                <Menu className="w-5 h-5 text-gray-400" />
              </button>
              
              <div className="lg:hidden">
                <SidebarLogo collapsed={true} />
              </div>
              
              <h1 className="hidden lg:block text-lg font-semibold text-white">
                {getCurrentTitle()}
              </h1>
            </div>
            
            {/* Right: Actions */}
            <div className="flex items-center gap-3">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-emerald-500/30 transition-all"
              >
                {isDark ? (
                  <Sun className="w-5 h-5 text-gray-400 hover:text-amber-400 transition-colors" />
                ) : (
                  <Moon className="w-5 h-5 text-gray-400 hover:text-blue-400 transition-colors" />
                )}
              </button>
              
              {/* Notifications */}
              <NotificationBell />
              
              {/* Wallet */}
              <WalletStatus onConnectWallet={() => setShowConnectModal(true)} />
            </div>
          </div>
        </header>
        
        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 pb-24 lg:pb-6">
          {children}
        </main>
      </div>
      
      {/* Mobile Navigation */}
      <MobileNav
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        user={user}
        onLogout={handleLogout}
        subscription={subscription}
      />
      
      {/* Mobile Bottom Nav */}
      <BottomNav onOpenMenu={() => setMobileNavOpen(true)} />
      
      {/* Connect Wallet Modal */}
      <ConnectWalletModal 
        isOpen={showConnectModal}
        onClose={() => setShowConnectModal(false)}
      />
    </div>
  );
};

export default DashboardLayout;
