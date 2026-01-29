/**
 * Subscription Routes
 * 
 * Handles subscription management, checkout, and payment verification.
 */

const express = require('express');
const router = express.Router();

const { getDatabase } = require('../config/database');
const { 
  ERROR_CODES, 
  SUBSCRIPTION_PLANS,
  SUBSCRIPTION_STATUS,
  PAYMENT_STATUS,
  SUPPORTED_CHAINS,
  PAYMENT_TOKENS,
} = require('../config/constants');
const { 
  authenticate,
  requireWallet,
  validateBody,
  Joi,
} = require('../middleware');
const {
  lockPrice,
  validateCheckoutSession,
  getCheckoutSession,
  getPlanPriceInToken,
  getTokenPrice,
  getPendingCheckouts,
} = require('../services/priceService');
const {
  verifyPaymentAndActivate,
} = require('../services/paymentVerification');

// ===================
// GET /subscriptions/plans
// ===================
router.get('/plans', async (req, res) => {
  try {
    const plans = Object.values(SUBSCRIPTION_PLANS).map(plan => ({
      id: plan.id,
      name: plan.name,
      priceMonthly: plan.priceMonthly,
      priceYearly: plan.priceYearly,
      features: plan.features,
      popular: plan.id === 'pro',
    }));
    
    res.status(200).json({
      success: true,
      data: { plans },
    });
  } catch (error) {
    console.error('Get plans error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get plans',
      },
    });
  }
});

// ===================
// GET /subscriptions/tokens
// ===================
router.get('/tokens', async (req, res) => {
  try {
    const tokens = Object.entries(PAYMENT_TOKENS).map(([symbol, token]) => ({
      symbol,
      decimals: token.decimals,
      chains: Object.entries(token.addresses).map(([chainId, address]) => ({
        chainId: parseInt(chainId),
        address,
        chainName: Object.values(SUPPORTED_CHAINS).find(c => c.id === parseInt(chainId))?.name || 'Unknown',
      })),
    }));
    
    const chains = Object.values(SUPPORTED_CHAINS).map(chain => ({
      id: chain.id,
      name: chain.name,
      symbol: chain.symbol,
      explorer: chain.explorer,
    }));
    
    res.status(200).json({
      success: true,
      data: { tokens, chains },
    });
  } catch (error) {
    console.error('Get tokens error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get supported tokens',
      },
    });
  }
});

// ===================
// GET /subscriptions/price
// ===================
router.get('/price', async (req, res) => {
  try {
    const { plan, token, period = 'monthly' } = req.query;
    
    if (!plan || !token) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Plan and token are required',
        },
      });
    }
    
    const priceData = await getPlanPriceInToken(plan, token, period);
    
    res.status(200).json({
      success: true,
      data: priceData,
    });
  } catch (error) {
    console.error('Get price error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: error.message || 'Failed to get price',
      },
    });
  }
});

// ===================
// GET /subscriptions/current
// ===================
router.get('/current', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    // Get active subscription
    const subscription = db.prepare(`
      SELECT * FROM subscriptions
      WHERE user_id = ? AND status IN ('active', 'past_due')
      ORDER BY created_at DESC
      LIMIT 1
    `).get(req.user.id);
    
    if (!subscription) {
      // Return free plan
      return res.status(200).json({
        success: true,
        data: {
          subscription: {
            plan: 'free',
            planName: 'Free',
            status: 'active',
            features: SUBSCRIPTION_PLANS.FREE.features,
            expiryDate: null,
            daysRemaining: null,
          },
        },
      });
    }
    
    // Calculate days remaining
    const expiryDate = new Date(subscription.expires_at);
    const now = new Date();
    const daysRemaining = Math.max(0, Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24)));
    
    // Get plan features
    const planConfig = SUBSCRIPTION_PLANS[subscription.plan.toUpperCase()] || SUBSCRIPTION_PLANS.FREE;
    
    res.status(200).json({
      success: true,
      data: {
        subscription: {
          id: subscription.id,
          plan: subscription.plan,
          planName: planConfig.name,
          status: subscription.status,
          features: planConfig.features,
          expiryDate: subscription.expires_at,
          startDate: subscription.started_at,
          daysRemaining,
          isExpiringSoon: daysRemaining <= 7 && daysRemaining > 0,
          paymentDetails: subscription.payment_tx_hash ? {
            token: subscription.payment_token,
            chain: subscription.payment_chain,
            amount: subscription.payment_amount,
            txHash: subscription.payment_tx_hash,
            usdAmount: subscription.amount_usd,
          } : null,
        },
      },
    });
  } catch (error) {
    console.error('Get current subscription error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get subscription',
      },
    });
  }
});

// ===================
// GET /subscriptions/history
// ===================
router.get('/history', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    const payments = db.prepare(`
      SELECT * FROM payment_transactions
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 50
    `).all(req.user.id);
    
    // Get chain explorers
    const chainExplorers = {};
    Object.values(SUPPORTED_CHAINS).forEach(chain => {
      chainExplorers[chain.name.toLowerCase()] = chain.explorer;
    });
    
    const history = payments.map(p => ({
      id: p.id,
      type: p.payment_type,
      status: p.status,
      chain: p.chain,
      token: p.token_symbol,
      amount: p.amount,
      amountUsd: p.amount_usd,
      txHash: p.tx_hash,
      explorerUrl: p.tx_hash && chainExplorers[p.chain] 
        ? `${chainExplorers[p.chain]}/tx/${p.tx_hash}` 
        : null,
      createdAt: p.created_at,
      verifiedAt: p.verified_at,
    }));
    
    res.status(200).json({
      success: true,
      data: { history },
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get payment history',
      },
    });
  }
});

// ===================
// POST /subscriptions/checkout
// ===================
router.post('/checkout', authenticate, requireWallet, validateBody(Joi.object({
  planId: Joi.string().valid('pro', 'premium').required(),
  paymentToken: Joi.string().valid('USDC', 'USDT', 'ETH').required(),
  paymentNetwork: Joi.string().valid('ethereum', 'bsc', 'polygon', 'arbitrum', 'base').required(),
  period: Joi.string().valid('monthly', 'yearly').default('monthly'),
})), async (req, res) => {
  try {
    const { planId, paymentToken, paymentNetwork, period } = req.body;
    const db = getDatabase();
    
    // Check for active subscription
    const existingSub = db.prepare(`
      SELECT * FROM subscriptions
      WHERE user_id = ? AND status = 'active' AND expires_at > CURRENT_TIMESTAMP
    `).get(req.user.id);
    
    if (existingSub && existingSub.plan === planId) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'You already have an active subscription to this plan',
        },
      });
    }
    
    // Validate token/network combination
    const tokenConfig = PAYMENT_TOKENS[paymentToken];
    const chainConfig = SUPPORTED_CHAINS[paymentNetwork.toUpperCase()];
    
    if (!chainConfig) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.PAY_UNSUPPORTED_TOKEN,
          message: `Network ${paymentNetwork} is not supported`,
        },
      });
    }
    
    const tokenAddress = tokenConfig?.addresses?.[chainConfig.id];
    if (!tokenAddress && paymentToken !== 'ETH') {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.PAY_UNSUPPORTED_TOKEN,
          message: `${paymentToken} is not supported on ${paymentNetwork}`,
        },
      });
    }
    
    // Lock price and create checkout session
    const checkoutData = await lockPrice(
      req.user.id,
      planId,
      paymentToken,
      paymentNetwork,
      period
    );
    
    res.status(201).json({
      success: true,
      data: {
        checkoutId: checkoutData.checkoutId,
        plan: checkoutData.planId,
        planName: checkoutData.planName,
        period: checkoutData.period,
        paymentAddress: checkoutData.paymentWallet,
        tokenAmount: checkoutData.tokenAmount,
        tokenSymbol: paymentToken,
        tokenAddress: checkoutData.tokenAddress,
        tokenPrice: checkoutData.tokenPrice,
        network: paymentNetwork,
        chainId: checkoutData.chainId,
        usdAmount: checkoutData.usdAmount,
        expiresAt: checkoutData.expiresAt,
        explorer: chainConfig.explorer,
      },
      message: 'Checkout session created. Send payment within 10 minutes.',
    });
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to create checkout session',
      },
    });
  }
});

// ===================
// POST /subscriptions/verify
// ===================
router.post('/verify', authenticate, validateBody(Joi.object({
  checkoutId: Joi.string().pattern(/^chk_[a-f0-9]{24}$/).required(),
  txHash: Joi.string().pattern(/^0x[a-fA-F0-9]{64}$/).required(),
})), async (req, res) => {
  try {
    const { checkoutId, txHash } = req.body;
    
    // Validate checkout session
    const validation = validateCheckoutSession(checkoutId, req.user.id);
    
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: validation.error,
        },
      });
    }
    
    // Verify payment and activate subscription
    const result = await verifyPaymentAndActivate(checkoutId, txHash, req.user.id);
    
    if (!result.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.PAY_TX_NOT_FOUND,
          message: result.error,
          status: result.status,
        },
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        subscription: result.subscription,
        payment: result.payment,
      },
      message: 'Payment verified! Your subscription is now active.',
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to verify payment',
      },
    });
  }
});

// ===================
// GET /subscriptions/checkout/:id
// ===================
router.get('/checkout/:id', authenticate, async (req, res) => {
  try {
    const session = getCheckoutSession(req.params.id);
    
    if (!session) {
      return res.status(404).json({
        success: false,
        error: {
          code: ERROR_CODES.PAY_TX_NOT_FOUND,
          message: 'Checkout session not found',
        },
      });
    }
    
    if (session.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'Unauthorized',
        },
      });
    }
    
    const chainConfig = SUPPORTED_CHAINS[session.chain.toUpperCase()];
    
    res.status(200).json({
      success: true,
      data: {
        checkoutId: session.checkout_id,
        plan: session.plan,
        period: session.period,
        status: session.status,
        paymentAddress: session.payment_wallet,
        tokenAmount: session.token_amount,
        tokenSymbol: session.token,
        tokenAddress: session.token_address,
        network: session.chain,
        chainId: session.chain_id,
        usdAmount: session.usd_amount,
        expiresAt: session.expires_at,
        txHash: session.tx_hash,
        explorer: chainConfig?.explorer,
      },
    });
  } catch (error) {
    console.error('Get checkout session error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get checkout session',
      },
    });
  }
});

// ===================
// POST /subscriptions/renew
// ===================
router.post('/renew', authenticate, requireWallet, validateBody(Joi.object({
  paymentToken: Joi.string().valid('USDC', 'USDT', 'ETH').required(),
  paymentNetwork: Joi.string().valid('ethereum', 'bsc', 'polygon', 'arbitrum', 'base').required(),
})), async (req, res) => {
  try {
    const { paymentToken, paymentNetwork } = req.body;
    const db = getDatabase();
    
    // Get current subscription
    const subscription = db.prepare(`
      SELECT * FROM subscriptions
      WHERE user_id = ? AND status IN ('active', 'expired')
      ORDER BY created_at DESC
      LIMIT 1
    `).get(req.user.id);
    
    if (!subscription) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'No subscription found to renew',
        },
      });
    }
    
    // Create checkout for renewal with same plan
    const checkoutData = await lockPrice(
      req.user.id,
      subscription.plan,
      paymentToken,
      paymentNetwork,
      'monthly' // Renewals are monthly
    );
    
    const chainConfig = SUPPORTED_CHAINS[paymentNetwork.toUpperCase()];
    
    res.status(201).json({
      success: true,
      data: {
        checkoutId: checkoutData.checkoutId,
        plan: checkoutData.planId,
        planName: checkoutData.planName,
        isRenewal: true,
        paymentAddress: checkoutData.paymentWallet,
        tokenAmount: checkoutData.tokenAmount,
        tokenSymbol: paymentToken,
        tokenAddress: checkoutData.tokenAddress,
        network: paymentNetwork,
        chainId: checkoutData.chainId,
        usdAmount: checkoutData.usdAmount,
        expiresAt: checkoutData.expiresAt,
        explorer: chainConfig?.explorer,
      },
      message: 'Renewal checkout created.',
    });
  } catch (error) {
    console.error('Renew subscription error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to initiate renewal',
      },
    });
  }
});

// ===================
// GET /subscriptions/pending-checkouts
// ===================
router.get('/pending-checkouts', authenticate, async (req, res) => {
  try {
    const checkouts = getPendingCheckouts(req.user.id);
    
    res.status(200).json({
      success: true,
      data: { checkouts },
    });
  } catch (error) {
    console.error('Get pending checkouts error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get pending checkouts',
      },
    });
  }
});

module.exports = router;
