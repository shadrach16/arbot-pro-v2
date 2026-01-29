/**
 * Subscription Verification Middleware
 * 
 * Checks user subscription status and plan features.
 */

const { getDatabase } = require('../config/database');
const { ERROR_CODES, SUBSCRIPTION_PLANS, SUBSCRIPTION_STATUS } = require('../config/constants');

/**
 * Get user's current subscription
 * @param {number} userId 
 * @returns {object|null}
 */
function getUserSubscription(userId) {
  const db = getDatabase();
  
  const subscription = db.prepare(`
    SELECT id, plan, status, started_at, expires_at, cancelled_at
    FROM subscriptions
    WHERE user_id = ? AND status IN ('active', 'past_due')
    ORDER BY created_at DESC
    LIMIT 1
  `).get(userId);
  
  if (!subscription) {
    // Return free plan by default
    return {
      plan: 'free',
      status: SUBSCRIPTION_STATUS.ACTIVE,
      features: SUBSCRIPTION_PLANS.FREE.features,
    };
  }
  
  // Check if expired
  if (subscription.expires_at && new Date(subscription.expires_at) < new Date()) {
    // Update status to expired
    db.prepare(`
      UPDATE subscriptions SET status = 'expired', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(subscription.id);
    
    return {
      plan: 'free',
      status: SUBSCRIPTION_STATUS.EXPIRED,
      features: SUBSCRIPTION_PLANS.FREE.features,
      expiredAt: subscription.expires_at,
    };
  }
  
  const planConfig = SUBSCRIPTION_PLANS[subscription.plan.toUpperCase()] || SUBSCRIPTION_PLANS.FREE;
  
  return {
    id: subscription.id,
    plan: subscription.plan,
    status: subscription.status,
    startsAt: subscription.started_at,
    expiresAt: subscription.expires_at,
    features: planConfig.features,
  };
}

/**
 * Require minimum subscription plan
 * @param {string} minPlan - Minimum required plan ('pro' or 'premium')
 */
function requirePlan(minPlan) {
  const planHierarchy = ['free', 'pro', 'premium'];
  const minPlanIndex = planHierarchy.indexOf(minPlan.toLowerCase());
  
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: {
            code: ERROR_CODES.AUTH_TOKEN_INVALID,
            message: 'Authentication required',
          },
        });
      }
      
      const subscription = getUserSubscription(req.user.id);
      const userPlanIndex = planHierarchy.indexOf(subscription.plan.toLowerCase());
      
      req.subscription = subscription;
      
      if (userPlanIndex < minPlanIndex) {
        return res.status(403).json({
          success: false,
          error: {
            code: ERROR_CODES.SUB_PLAN_REQUIRED,
            message: `This feature requires ${minPlan} plan or higher`,
            currentPlan: subscription.plan,
            requiredPlan: minPlan,
            upgradeRequired: true,
          },
        });
      }
      
      next();
    } catch (error) {
      console.error('Subscription middleware error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: ERROR_CODES.SRV_INTERNAL_ERROR,
          message: 'Error checking subscription status',
        },
      });
    }
  };
}

/**
 * Require specific feature
 * @param {string} feature - Feature key from plan features
 */
function requireFeature(feature) {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: {
            code: ERROR_CODES.AUTH_TOKEN_INVALID,
            message: 'Authentication required',
          },
        });
      }
      
      const subscription = req.subscription || getUserSubscription(req.user.id);
      req.subscription = subscription;
      
      if (!subscription.features[feature]) {
        // Find which plan has this feature
        let requiredPlan = 'premium';
        if (SUBSCRIPTION_PLANS.PRO.features[feature]) {
          requiredPlan = 'pro';
        }
        
        return res.status(403).json({
          success: false,
          error: {
            code: ERROR_CODES.SUB_FEATURE_LOCKED,
            message: `This feature requires ${requiredPlan} plan`,
            feature,
            currentPlan: subscription.plan,
            requiredPlan,
            upgradeRequired: true,
          },
        });
      }
      
      next();
    } catch (error) {
      console.error('Feature middleware error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: ERROR_CODES.SRV_INTERNAL_ERROR,
          message: 'Error checking feature access',
        },
      });
    }
  };
}

/**
 * Load subscription without blocking
 */
function loadSubscription(req, res, next) {
  try {
    if (req.user) {
      req.subscription = getUserSubscription(req.user.id);
    } else {
      req.subscription = {
        plan: 'free',
        status: SUBSCRIPTION_STATUS.ACTIVE,
        features: SUBSCRIPTION_PLANS.FREE.features,
      };
    }
    next();
  } catch (error) {
    console.error('Load subscription error:', error);
    req.subscription = {
      plan: 'free',
      status: SUBSCRIPTION_STATUS.ACTIVE,
      features: SUBSCRIPTION_PLANS.FREE.features,
    };
    next();
  }
}

module.exports = {
  getUserSubscription,
  requirePlan,
  requireFeature,
  loadSubscription,
};
