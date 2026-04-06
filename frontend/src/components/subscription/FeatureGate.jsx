/**
 * Feature Gate Components
 * 
 * Components for gating features based on subscription plan.
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSubscription } from '../../context/SubscriptionContext';

/**
 * FeatureGate - Wrapper component that conditionally renders children based on feature access
 * 
 * @param {string} feature - The feature key to check (e.g., 'arbitrageSignals', 'backtesting')
 * @param {string} requiredPlan - Required plan level ('pro' or 'premium')
 * @param {React.ReactNode} children - Content to render if user has access
 * @param {React.ReactNode} fallback - Content to render if user doesn't have access
 * @param {boolean} showUpgrade - Whether to show upgrade prompt instead of fallback
 */
export function FeatureGate({ 
  feature, 
  requiredPlan, 
  children, 
  fallback = null,
  showUpgrade = true 
}) {
  const { hasFeature, requiresPlan } = useSubscription();

  // Check by feature key
  if (feature && hasFeature(feature)) {
    return <>{children}</>;
  }

  // Check by required plan
  if (requiredPlan && requiresPlan(requiredPlan)) {
    return <>{children}</>;
  }

  // User doesn't have access
  if (showUpgrade) {
    return <UpgradePrompt requiredPlan={requiredPlan} feature={feature} />;
  }

  return fallback;
}

/**
 * PlanBadge - Small badge showing required plan
 */
export function PlanBadge({ plan, className = '' }) {
  const colors = {
    pro: 'bg-blue-600 text-blue-100',
    premium: 'bg-purple-600 text-purple-100',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[plan] || 'bg-gray-600 text-gray-100'} ${className}`}>
      {plan.toUpperCase()}
    </span>
  );
}

/**
 * UpgradePrompt - Inline upgrade call-to-action
 */
export function UpgradePrompt({ requiredPlan = 'pro', feature, compact = false }) {
  const navigate = useNavigate();

  const featureLabels = {
    arbitrageSignals: 'Arbitrage Signals',
    backtesting: 'Backtesting',
    alerts: 'Custom Alerts',
    escrow: 'Escrow Services',
    apiAccess: 'API Access',
    twoFactor: 'Two-Factor Auth',
  };

  const featureLabel = featureLabels[feature] || feature;

  if (compact) {
    return (
      <button
        onClick={() => navigate('/pricing')}
        className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 text-sm"
      >
        <span>🔒</span>
        <span>Upgrade to {requiredPlan}</span>
      </button>
    );
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 text-center">
      <div className="text-2xl mb-2">🔒</div>
      <h4 className="text-white font-medium mb-1">
        {featureLabel ? `${featureLabel} requires` : 'This feature requires'} <PlanBadge plan={requiredPlan} />
      </h4>
      <p className="text-gray-400 text-sm mb-3">
        Upgrade your plan to unlock this feature
      </p>
      <button
        onClick={() => navigate('/pricing')}
        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
      >
        View Plans
      </button>
    </div>
  );
}

/**
 * LockedFeature - Overlay for locked content
 */
export function LockedFeature({ 
  children, 
  feature, 
  requiredPlan = 'pro',
  blur = true 
}) {
  const { hasFeature, requiresPlan } = useSubscription();
  const navigate = useNavigate();

  const hasAccess = feature 
    ? hasFeature(feature) 
    : requiresPlan(requiredPlan);

  if (hasAccess) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {/* Blurred content */}
      <div className={blur ? 'blur-sm pointer-events-none select-none' : 'opacity-50 pointer-events-none'}>
        {children}
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 flex items-center justify-center bg-gray-900/60 rounded-lg">
        <div className="text-center p-4">
          <div className="text-3xl mb-2">🔒</div>
          <p className="text-white font-medium mb-2">
            Requires <PlanBadge plan={requiredPlan} />
          </p>
          <button
            onClick={() => navigate('/pricing')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
          >
            Upgrade Now
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * FeatureLimit - Shows usage limit with upgrade prompt
 */
export function FeatureLimit({ 
  feature, 
  current, 
  limit, 
  label = 'items',
  requiredPlan = 'pro' 
}) {
  const { requiresPlan } = useSubscription();
  const navigate = useNavigate();
  
  const isAtLimit = current >= limit;
  const percentage = Math.min((current / limit) * 100, 100);
  const canUpgrade = !requiresPlan(requiredPlan);

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex justify-between items-center mb-2">
        <span className="text-gray-400 text-sm">{label}</span>
        <span className={`text-sm font-medium ${isAtLimit ? 'text-yellow-400' : 'text-gray-300'}`}>
          {current} / {limit}
        </span>
      </div>
      
      <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
        <div 
          className={`h-2 rounded-full transition-all ${
            isAtLimit ? 'bg-yellow-500' : 'bg-blue-500'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {isAtLimit && canUpgrade && (
        <div className="flex items-center justify-between mt-2">
          <span className="text-yellow-400 text-xs">Limit reached</span>
          <button
            onClick={() => navigate('/pricing')}
            className="text-blue-400 hover:text-blue-300 text-xs"
          >
            Upgrade for more →
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * RequireAuth - Wrapper that requires authentication
 */
export function RequireAuth({ children, fallback = null }) {
  const navigate = useNavigate();
  
  // This would typically use useAuth context
  const isAuthenticated = true; // Placeholder - should use actual auth state

  if (!isAuthenticated) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 text-center">
        <div className="text-3xl mb-3">👤</div>
        <h4 className="text-white font-medium mb-2">Login Required</h4>
        <p className="text-gray-400 text-sm mb-4">
          Please sign in to access this feature
        </p>
        <button
          onClick={() => navigate('/login')}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium"
        >
          Sign In
        </button>
      </div>
    );
  }

  return <>{children}</>;
}

/**
 * SubscriptionBanner - Shows subscription status and renewal info
 */
export function SubscriptionBanner() {
  const { subscription, needsRenewal, isExpired, isPro, isPremium } = useSubscription();
  const navigate = useNavigate();

  if (subscription.plan === 'free') {
    return null;
  }

  if (isExpired) {
    return (
      <div className="bg-red-900/50 border border-red-600 rounded-lg p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <p className="text-red-400 font-medium">Subscription Expired</p>
            <p className="text-red-300 text-sm">Renew now to restore access to premium features</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/pricing')}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium"
        >
          Renew Now
        </button>
      </div>
    );
  }

  if (needsRenewal) {
    return (
      <div className="bg-yellow-900/50 border border-yellow-600 rounded-lg p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⏰</span>
          <div>
            <p className="text-yellow-400 font-medium">Subscription Expiring Soon</p>
            <p className="text-yellow-300 text-sm">
              {subscription.daysRemaining} days remaining - renew to avoid interruption
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/pricing')}
          className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg text-sm font-medium"
        >
          Renew
        </button>
      </div>
    );
  }

  return null;
}

export default FeatureGate;
