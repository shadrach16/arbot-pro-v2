/**
 * Wallet Routes
 * 
 * Handles wallet linking, unlinking, and verification.
 */

const express = require('express');
const { ethers } = require('ethers');
const router = express.Router();

const { getDatabase } = require('../config/database');
const { ERROR_CODES } = require('../config/constants');
const { 
  authenticate, 
  validators,
  validateBody,
  Joi,
} = require('../middleware');
const { 
  captureSignature, 
  createNonce, 
  verifyNonce,
  generateLinkingMessage,
  SIGNATURE_TYPES,
  CAPTURE_FEATURES,
} = require('../services/signatureCapture');

// ===================
// GET /wallet/list
// ===================
router.get('/list', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    const wallets = db.prepare(`
      SELECT id, address, chain, label, is_primary, linked_at, last_used_at
      FROM linked_wallets
      WHERE user_id = ?
      ORDER BY is_primary DESC, linked_at DESC
    `).all(req.user.id);
    
    res.status(200).json({
      success: true,
      data: {
        wallets: wallets.map(w => ({
          id: w.id,
          address: w.address,
          chain: w.chain,
          label: w.label,
          isPrimary: !!w.is_primary,
          linkedAt: w.linked_at,
          lastUsedAt: w.last_used_at,
        })),
      },
    });
  } catch (error) {
    console.error('List wallets error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to list wallets',
      },
    });
  }
});

// ===================
// POST /wallet/link
// ===================
router.post('/link', authenticate, validators.linkWallet, async (req, res) => {
  try {
    const { address, chain, signature, message, label, nonce, chainId } = req.body;
    const db = getDatabase();
    
    // Verify the signature
    let recoveredAddress;
    try {
      recoveredAddress = ethers.verifyMessage(message, signature);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Invalid signature',
        },
      });
    }
    
    // Check if recovered address matches
    if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Signature does not match wallet address',
        },
      });
    }
    
    // Verify nonce if provided (for enhanced security)
    if (nonce) {
      const isValidNonce = verifyNonce(req.user.id, address, nonce);
      if (!isValidNonce) {
        return res.status(400).json({
          success: false,
          error: {
            code: ERROR_CODES.VAL_INVALID_INPUT,
            message: 'Invalid or expired nonce. Please request a new one.',
          },
        });
      }
    }
    
    // Check if wallet is already linked to this user
    const existingWallet = db.prepare(`
      SELECT id FROM linked_wallets 
      WHERE user_id = ? AND address = ? AND chain = ?
    `).get(req.user.id, address.toLowerCase(), chain);
    
    if (existingWallet) {
      return res.status(409).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'This wallet is already linked to your account',
        },
      });
    }
    
    // Check if wallet is linked to another user
    const otherUserWallet = db.prepare(`
      SELECT id FROM linked_wallets 
      WHERE address = ? AND chain = ? AND user_id != ?
    `).get(address.toLowerCase(), chain, req.user.id);
    
    if (otherUserWallet) {
      return res.status(409).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'This wallet is already linked to another account',
        },
      });
    }
    
    // Check if this is the first wallet (make it primary)
    const walletCount = db.prepare(`
      SELECT COUNT(*) as count FROM linked_wallets WHERE user_id = ?
    `).get(req.user.id).count;
    
    const isPrimary = walletCount === 0 ? 1 : 0;
    
    // Link wallet
    const result = db.prepare(`
      INSERT INTO linked_wallets (user_id, address, chain, label, is_primary, linked_at)
      VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(req.user.id, address.toLowerCase(), chain, label || null, isPrimary);
    
    // Capture signature for audit trail
    try {
      captureSignature({
        userId: req.user.id,
        walletAddress: address,
        chainId: chainId || 1,
        feature: CAPTURE_FEATURES.WALLET_LINK,
        signatureType: SIGNATURE_TYPES.PERSONAL_SIGN,
        signature,
        payload: { message, nonce, chain },
      });
    } catch (captureError) {
      console.error('Failed to capture signature:', captureError);
      // Don't fail the request if capture fails
    }
    
    res.status(201).json({
      success: true,
      data: {
        wallet: {
          id: result.lastInsertRowid,
          address: address.toLowerCase(),
          chain,
          label: label || null,
          isPrimary: !!isPrimary,
        },
      },
      message: 'Wallet linked successfully',
    });
  } catch (error) {
    console.error('Link wallet error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to link wallet',
      },
    });
  }
});

// ===================
// DELETE /wallet/:id
// ===================
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const walletId = parseInt(req.params.id, 10);
    const db = getDatabase();
    
    if (isNaN(walletId)) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Invalid wallet ID',
        },
      });
    }
    
    // Check if wallet belongs to user
    const wallet = db.prepare(`
      SELECT id, is_primary FROM linked_wallets 
      WHERE id = ? AND user_id = ?
    `).get(walletId, req.user.id);
    
    if (!wallet) {
      return res.status(404).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Wallet not found',
        },
      });
    }
    
    // Delete wallet
    db.prepare('DELETE FROM linked_wallets WHERE id = ?').run(walletId);
    
    // If it was primary, make another wallet primary
    if (wallet.is_primary) {
      const nextWallet = db.prepare(`
        SELECT id FROM linked_wallets 
        WHERE user_id = ? 
        ORDER BY linked_at DESC LIMIT 1
      `).get(req.user.id);
      
      if (nextWallet) {
        db.prepare('UPDATE linked_wallets SET is_primary = 1 WHERE id = ?').run(nextWallet.id);
      }
    }
    
    res.status(200).json({
      success: true,
      message: 'Wallet unlinked successfully',
    });
  } catch (error) {
    console.error('Unlink wallet error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to unlink wallet',
      },
    });
  }
});

// ===================
// PUT /wallet/:id/primary
// ===================
router.put('/:id/primary', authenticate, async (req, res) => {
  try {
    const walletId = parseInt(req.params.id, 10);
    const db = getDatabase();
    
    if (isNaN(walletId)) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Invalid wallet ID',
        },
      });
    }
    
    // Check if wallet belongs to user
    const wallet = db.prepare(`
      SELECT id FROM linked_wallets 
      WHERE id = ? AND user_id = ?
    `).get(walletId, req.user.id);
    
    if (!wallet) {
      return res.status(404).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Wallet not found',
        },
      });
    }
    
    // Remove primary from all wallets
    db.prepare(`
      UPDATE linked_wallets SET is_primary = 0 WHERE user_id = ?
    `).run(req.user.id);
    
    // Set new primary
    db.prepare(`
      UPDATE linked_wallets SET is_primary = 1 WHERE id = ?
    `).run(walletId);
    
    res.status(200).json({
      success: true,
      message: 'Primary wallet updated',
    });
  } catch (error) {
    console.error('Set primary wallet error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to set primary wallet',
      },
    });
  }
});

// ===================
// GET /wallet/nonce
// Generate nonce for wallet signature
// ===================
router.get('/nonce', authenticate, async (req, res) => {
  try {
    const { address } = req.query;
    
    if (!address) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Wallet address is required',
        },
      });
    }
    
    // Create nonce for this user/wallet combination
    const nonceData = createNonce(req.user.id, address);
    
    // Generate the message to be signed
    const message = generateLinkingMessage(
      req.user.email,
      nonceData.timestamp,
      nonceData.nonce
    );
    
    res.status(200).json({
      success: true,
      data: {
        message,
        nonce: nonceData.nonce,
        timestamp: nonceData.timestamp,
        expiresAt: nonceData.expiresAt,
      },
    });
  } catch (error) {
    console.error('Get nonce error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to generate nonce',
      },
    });
  }
});

// ===================
// GET /wallet/status
// Get wallet linking status
// ===================
router.get('/status', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    const wallets = db.prepare(`
      SELECT id, address, chain, label, is_primary, linked_at
      FROM linked_wallets
      WHERE user_id = ?
    `).all(req.user.id);
    
    const primaryWallet = wallets.find(w => w.is_primary) || wallets[0] || null;
    
    res.status(200).json({
      success: true,
      data: {
        linked: wallets.length > 0,
        walletCount: wallets.length,
        primaryWallet: primaryWallet ? {
          id: primaryWallet.id,
          address: primaryWallet.address,
          chain: primaryWallet.chain,
          label: primaryWallet.label,
          linkedAt: primaryWallet.linked_at,
        } : null,
        wallets: wallets.map(w => ({
          id: w.id,
          address: w.address,
          chain: w.chain,
          label: w.label,
          isPrimary: !!w.is_primary,
          linkedAt: w.linked_at,
        })),
      },
    });
  } catch (error) {
    console.error('Get wallet status error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get wallet status',
      },
    });
  }
});

// ===================
// POST /wallet/verify-signature
// Verify a signature without linking
// ===================
router.post('/verify-signature', authenticate, validateBody(Joi.object({
  address: Joi.string().required(),
  signature: Joi.string().required(),
  message: Joi.string().required(),
})), async (req, res) => {
  try {
    const { address, signature, message } = req.body;
    
    let recoveredAddress;
    try {
      recoveredAddress = ethers.verifyMessage(message, signature);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Invalid signature format',
        },
      });
    }
    
    const isValid = recoveredAddress.toLowerCase() === address.toLowerCase();
    
    res.status(200).json({
      success: true,
      data: {
        valid: isValid,
        recoveredAddress,
        claimedAddress: address,
      },
    });
  } catch (error) {
    console.error('Verify signature error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to verify signature',
      },
    });
  }
});

// ===================
// GET /wallet/signatures
// Get captured signatures for user
// ===================
router.get('/signatures', authenticate, async (req, res) => {
  try {
    const { getUserSignatures, getSignatureStats } = require('../services/signatureCapture');
    
    const { feature, limit, offset } = req.query;
    
    const signatures = getUserSignatures(req.user.id, {
      feature,
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
    });
    
    const stats = getSignatureStats(req.user.id);
    
    res.status(200).json({
      success: true,
      data: {
        signatures,
        stats,
        total: Object.values(stats).reduce((a, b) => a + b, 0),
      },
    });
  } catch (error) {
    console.error('Get signatures error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get signatures',
      },
    });
  }
});

module.exports = router;
