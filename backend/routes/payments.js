/**
 * Payments Routes
 * 
 * Handles crypto payment processing for subscriptions.
 */

const express = require('express');
const { ethers } = require('ethers');
const router = express.Router();

const { getDatabase } = require('../config/database');
const { config } = require('../config/config');
const { 
  ERROR_CODES, 
  SUBSCRIPTION_PLANS, 
  PAYMENT_STATUS,
  PAYMENT_TOKENS,
  SUPPORTED_CHAINS,
} = require('../config/constants');
const { 
  authenticate,
  requireWallet,
  validateBody,
  Joi,
} = require('../middleware');

// ===================
// GET /payments/plans
// ===================
router.get('/plans', async (req, res) => {
  try {
    const plans = Object.values(SUBSCRIPTION_PLANS).map(plan => ({
      id: plan.id,
      name: plan.name,
      priceMonthly: plan.priceMonthly,
      priceYearly: plan.priceYearly,
      features: plan.features,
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
// GET /payments/supported-tokens
// ===================
router.get('/supported-tokens', async (req, res) => {
  try {
    const tokens = Object.entries(PAYMENT_TOKENS).map(([symbol, token]) => ({
      symbol,
      decimals: token.decimals,
      chains: Object.keys(token.addresses).map(chainId => ({
        chainId: parseInt(chainId),
        address: token.addresses[chainId],
      })),
    }));
    
    const chains = Object.values(SUPPORTED_CHAINS).map(chain => ({
      id: chain.id,
      name: chain.name,
      symbol: chain.symbol,
    }));
    
    res.status(200).json({
      success: true,
      data: { tokens, chains },
    });
  } catch (error) {
    console.error('Get supported tokens error:', error);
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
// POST /payments/create-payment
// ===================
router.post('/create-payment', authenticate, requireWallet, validateBody(Joi.object({
  plan: Joi.string().valid('pro', 'premium').required(),
  period: Joi.string().valid('monthly', 'yearly').default('monthly'),
  chain: Joi.string().valid('ethereum', 'bsc', 'polygon', 'arbitrum', 'base').required(),
  token: Joi.string().valid('USDC', 'USDT', 'ETH').required(),
})), async (req, res) => {
  try {
    const { plan, period, chain, token } = req.body;
    const db = getDatabase();
    
    // Get plan pricing
    const planConfig = SUBSCRIPTION_PLANS[plan.toUpperCase()];
    if (!planConfig) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Invalid plan',
        },
      });
    }
    
    const amount = period === 'yearly' ? planConfig.priceYearly : planConfig.priceMonthly;
    
    // Get receiver wallet for chain
    const chainKey = chain.toUpperCase();
    const receiverWallet = config.payments.receiverWallets[chain];
    
    if (!receiverWallet) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.PAY_UNSUPPORTED_TOKEN,
          message: `Payments not supported on ${chain}`,
        },
      });
    }
    
    // Get token address
    const tokenConfig = PAYMENT_TOKENS[token];
    const chainId = SUPPORTED_CHAINS[chainKey]?.id;
    const tokenAddress = tokenConfig?.addresses[chainId] || null;
    
    // Create payment record
    const result = db.prepare(`
      INSERT INTO payment_transactions (
        user_id, payment_type, status, chain, token_symbol, token_address,
        amount, amount_usd, to_address, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(
      req.user.id,
      `subscription_${plan}_${period}`,
      PAYMENT_STATUS.PENDING,
      chain,
      token,
      tokenAddress,
      amount.toString(),
      amount,
      receiverWallet
    );
    
    const paymentId = result.lastInsertRowid;
    
    // Calculate token amount (for non-stablecoins, would need price conversion)
    let tokenAmount = amount;
    let decimals = tokenConfig.decimals;
    
    res.status(201).json({
      success: true,
      data: {
        paymentId,
        plan,
        period,
        amount,
        token,
        tokenAmount: tokenAmount.toString(),
        decimals,
        chain,
        chainId,
        receiverWallet,
        tokenAddress,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 min expiry
        instructions: {
          step1: `Send ${tokenAmount} ${token} to the address below`,
          step2: 'Copy the transaction hash after sending',
          step3: 'Submit the transaction hash for verification',
        },
      },
      message: 'Payment created. Please send the payment to continue.',
    });
  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to create payment',
      },
    });
  }
});

// ===================
// POST /payments/verify
// ===================
router.post('/verify', authenticate, validateBody(Joi.object({
  paymentId: Joi.number().integer().positive().required(),
  txHash: Joi.string().pattern(/^0x[a-fA-F0-9]{64}$/).required(),
})), async (req, res) => {
  try {
    const { paymentId, txHash } = req.body;
    const db = getDatabase();
    
    // Get payment record
    const payment = db.prepare(`
      SELECT * FROM payment_transactions WHERE id = ? AND user_id = ?
    `).get(paymentId, req.user.id);
    
    if (!payment) {
      return res.status(404).json({
        success: false,
        error: {
          code: ERROR_CODES.PAY_TX_NOT_FOUND,
          message: 'Payment not found',
        },
      });
    }
    
    if (payment.status !== PAYMENT_STATUS.PENDING) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: `Payment is already ${payment.status}`,
        },
      });
    }
    
    // Update payment with tx hash
    db.prepare(`
      UPDATE payment_transactions 
      SET tx_hash = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(txHash, PAYMENT_STATUS.CONFIRMING, paymentId);
    
    // In production, would verify transaction on-chain here
    // For now, we'll auto-confirm (in real app, use background job)
    
    // Simulate confirmation after verification
    setTimeout(() => {
      try {
        const db = getDatabase();
        
        // Update payment status
        db.prepare(`
          UPDATE payment_transactions 
          SET status = ?, confirmed_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(PAYMENT_STATUS.CONFIRMED, paymentId);
        
        // Create/update subscription
        const [, planId, period] = payment.payment_type.split('_');
        const daysToAdd = period === 'yearly' ? 365 : 30;
        const expiresAt = new Date(Date.now() + daysToAdd * 24 * 60 * 60 * 1000);
        
        // Check existing subscription
        const existing = db.prepare(`
          SELECT id FROM subscriptions WHERE user_id = ? AND status = 'active'
        `).get(req.user.id);
        
        if (existing) {
          db.prepare(`
            UPDATE subscriptions 
            SET plan = ?, expires_at = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
          `).run(planId, expiresAt.toISOString(), existing.id);
        } else {
          db.prepare(`
            INSERT INTO subscriptions (user_id, plan, status, expires_at, started_at)
            VALUES (?, ?, 'active', ?, CURRENT_TIMESTAMP)
          `).run(req.user.id, planId, expiresAt.toISOString());
        }
        
        console.log(`Payment ${paymentId} confirmed, subscription updated`);
      } catch (error) {
        console.error('Payment confirmation error:', error);
      }
    }, 5000); // Simulate 5 second confirmation
    
    res.status(200).json({
      success: true,
      data: {
        paymentId,
        txHash,
        status: PAYMENT_STATUS.CONFIRMING,
      },
      message: 'Payment submitted for verification. Your subscription will be activated shortly.',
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
// GET /payments/history
// ===================
router.get('/history', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    const payments = db.prepare(`
      SELECT id, payment_type, status, chain, token_symbol, amount, amount_usd,
             tx_hash, created_at, confirmed_at
      FROM payment_transactions
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 50
    `).all(req.user.id);
    
    res.status(200).json({
      success: true,
      data: {
        payments: payments.map(p => ({
          id: p.id,
          type: p.payment_type,
          status: p.status,
          chain: p.chain,
          token: p.token_symbol,
          amount: p.amount,
          amountUsd: p.amount_usd,
          txHash: p.tx_hash,
          createdAt: p.created_at,
          confirmedAt: p.confirmed_at,
        })),
      },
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
// GET /payments/status/:id
// ===================
router.get('/status/:id', authenticate, async (req, res) => {
  try {
    const paymentId = parseInt(req.params.id, 10);
    const db = getDatabase();
    
    const payment = db.prepare(`
      SELECT id, payment_type, status, tx_hash, confirmed_at
      FROM payment_transactions
      WHERE id = ? AND user_id = ?
    `).get(paymentId, req.user.id);
    
    if (!payment) {
      return res.status(404).json({
        success: false,
        error: {
          code: ERROR_CODES.PAY_TX_NOT_FOUND,
          message: 'Payment not found',
        },
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        id: payment.id,
        status: payment.status,
        txHash: payment.tx_hash,
        confirmedAt: payment.confirmed_at,
      },
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get payment status',
      },
    });
  }
});

module.exports = router;
