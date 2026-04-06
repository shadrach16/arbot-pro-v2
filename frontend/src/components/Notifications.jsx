import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, 
  X, 
  Check, 
  CheckCheck,
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Gift, 
  Zap,
  Settings,
  Trash2,
  ChevronRight,
  Clock,
  Circle
} from 'lucide-react';

// Mock notifications - in production, fetch from backend
const mockNotifications = [
  {
    id: 1,
    type: 'opportunity',
    title: 'High APR Funding Rate',
    message: 'BTCUSDT funding rate at 0.15% - potential arbitrage opportunity',
    time: new Date(Date.now() - 5 * 60000),
    read: false,
    icon: TrendingUp,
    color: 'emerald'
  },
  {
    id: 2,
    type: 'alert',
    title: 'Price Alert Triggered',
    message: 'ETH crossed above $3,500 threshold',
    time: new Date(Date.now() - 30 * 60000),
    read: false,
    icon: AlertTriangle,
    color: 'amber'
  },
  {
    id: 3,
    type: 'trade',
    title: 'Trade Executed',
    message: 'Arbitrage trade completed successfully. Profit: +$127.50',
    time: new Date(Date.now() - 2 * 3600000),
    read: true,
    icon: Zap,
    color: 'cyan'
  },
  {
    id: 4,
    type: 'promo',
    title: 'Upgrade to Pro',
    message: 'Get 20% off Pro plan - Limited time offer',
    time: new Date(Date.now() - 24 * 3600000),
    read: true,
    icon: Gift,
    color: 'purple'
  },
  {
    id: 5,
    type: 'system',
    title: 'System Update',
    message: 'New features added: Enhanced charts and real-time alerts',
    time: new Date(Date.now() - 48 * 3600000),
    read: true,
    icon: Settings,
    color: 'gray'
  }
];

const formatTimeAgo = (date) => {
  const seconds = Math.floor((new Date() - date) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const getColorClasses = (color) => {
  const colors = {
    emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
    cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
    amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
    purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/20' },
    gray: { bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/20' }
  };
  return colors[color] || colors.gray;
};

const NotificationItem = ({ notification, onMarkRead, onDelete }) => {
  const Icon = notification.icon;
  const colorClasses = getColorClasses(notification.color);
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`group relative p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors cursor-pointer ${
        !notification.read ? 'bg-emerald-500/[0.03]' : ''
      }`}
      onClick={() => onMarkRead(notification.id)}
    >
      {/* Unread indicator */}
      {!notification.read && (
        <div className="absolute left-2 top-1/2 -translate-y-1/2">
          <Circle className="w-2 h-2 fill-emerald-400 text-emerald-400" />
        </div>
      )}
      
      <div className="flex items-start gap-3 pl-2">
        {/* Icon */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-xl ${colorClasses.bg} ${colorClasses.border} border flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${colorClasses.text}`} />
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className={`text-sm font-medium truncate ${notification.read ? 'text-gray-300' : 'text-white'}`}>
              {notification.title}
            </h4>
            <span className="flex-shrink-0 text-xs text-gray-500 flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatTimeAgo(notification.time)}
            </span>
          </div>
          <p className="text-sm text-gray-400 mt-1 line-clamp-2">{notification.message}</p>
        </div>
        
        {/* Delete button (shows on hover) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(notification.id);
          }}
          className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 p-1.5 hover:bg-red-500/10 rounded-lg text-gray-500 hover:text-red-400"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

const NotificationDropdown = ({ isOpen, onClose }) => {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [filter, setFilter] = useState('all'); // all, unread
  const dropdownRef = useRef(null);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);
  
  const handleMarkRead = useCallback((id) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);
  
  const handleDelete = useCallback((id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);
  
  const handleMarkAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);
  
  const handleClearAll = useCallback(() => {
    setNotifications([]);
  }, []);
  
  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.read)
    : notifications;
  
  const unreadCount = notifications.filter(n => !n.read).length;
  
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dropdownRef}
          initial={{ opacity: 0, y: -10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.95 }}
          transition={{ duration: 0.15 }}
          className="absolute right-0 top-full mt-2 w-96 max-w-[calc(100vw-2rem)] bg-[#0f0f0f]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden z-50"
        >
          {/* Header */}
          <div className="p-4 border-b border-white/10">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-white">Notifications</h3>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Filter tabs */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                  filter === 'all' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilter('unread')}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${
                  filter === 'unread' 
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                Unread
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 text-xs bg-emerald-500 text-white rounded-full">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
          
          {/* Notifications list */}
          <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
            <AnimatePresence mode="popLayout">
              {filteredNotifications.length > 0 ? (
                filteredNotifications.map(notification => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onMarkRead={handleMarkRead}
                    onDelete={handleDelete}
                  />
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-8 text-center"
                >
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 flex items-center justify-center">
                    <Bell className="w-8 h-8 text-emerald-400" />
                  </div>
                  <p className="text-gray-400 text-sm">
                    {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Footer actions */}
          {notifications.length > 0 && (
            <div className="p-3 border-t border-white/10 flex items-center justify-between">
              <button
                onClick={handleMarkAllRead}
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-emerald-400 transition-colors"
              >
                <CheckCheck className="w-4 h-4" />
                Mark all read
              </button>
              <button
                onClick={handleClearAll}
                className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear all
              </button>
            </div>
          )}
          
          {/* View all link */}
          <div className="p-3 bg-gradient-to-r from-emerald-500/5 to-cyan-500/5 border-t border-white/5">
            <button className="w-full flex items-center justify-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition-colors">
              View all notifications
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications] = useState(mockNotifications);
  const unreadCount = notifications.filter(n => !n.read).length;
  
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-emerald-500/30 transition-all duration-200 group"
      >
        <Bell className="w-5 h-5 text-gray-400 group-hover:text-emerald-400 transition-colors" />
        
        {/* Notification badge */}
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
        
        {/* Ping animation for new notifications */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full animate-ping opacity-30" />
        )}
      </button>
      
      <NotificationDropdown isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
};

export default NotificationDropdown;
