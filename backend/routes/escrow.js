/**
 * Escrow Routes (Simulated MVP)
 */

const express = require('express');
const router = express.Router();
const crypto = require('crypto');

const { getDatabase } = require('../config/database');
const { ERROR_CODES } = require('../config/constants');
const { authenticate, validateBody, Joi } = require('../middleware');

function generateEscrowId() {
  return `esc_${crypto.randomBytes(4).toString('hex')}`;
}

router.post('/', authenticate, validateBody(Joi.object({
  amount: Joi.number().positive().required(),
  currency: Joi.string().required(),
  buyerEmail: Joi.string().email().allow('', null),
  expiresInHours: Joi.number().min(1).max(168).default(72),
  notes: Joi.string().max(500).allow('', null),
})), (req, res) => {
  try {
    const db = getDatabase();
    const escrowId = generateEscrowId();
    const expiresAt = new Date(Date.now() + req.body.expiresInHours * 60 * 60 * 1000).toISOString();

    let buyerId = null;
    if (req.body.buyerEmail) {
      const buyer = db.prepare('SELECT id FROM users WHERE email = ?').get(req.body.buyerEmail);
      buyerId = buyer?.id || null;
    }

    db.prepare(`
      INSERT INTO escrow_transactions (
        escrow_id, seller_id, buyer_id, amount, currency,
        status, commission, escrow_address, notes, expires_at
      ) VALUES (?, ?, ?, ?, ?, 'pending', 0.05, ?, ?, ?)
    `).run(
      escrowId,
      req.user.id,
      buyerId,
      req.body.amount,
      req.body.currency.toUpperCase(),
      `0x${crypto.randomBytes(20).toString('hex')}`,
      req.body.notes || null,
      expiresAt
    );

    const record = db.prepare('SELECT * FROM escrow_transactions WHERE escrow_id = ?').get(escrowId);

    res.status(201).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to create escrow' },
    });
  }
});

router.get('/', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    const records = db.prepare(`
      SELECT * FROM escrow_transactions
      WHERE seller_id = ? OR buyer_id = ?
      ORDER BY created_at DESC
    `).all(req.user.id, req.user.id);

    res.status(200).json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to load escrows' },
    });
  }
});

router.get('/:escrowId', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    const record = db.prepare(`
      SELECT * FROM escrow_transactions WHERE escrow_id = ?
    `).get(req.params.escrowId);

    if (!record || (record.seller_id !== req.user.id && record.buyer_id !== req.user.id)) {
      return res.status(404).json({
        success: false,
        error: { code: ERROR_CODES.SRV_NOT_FOUND, message: 'Escrow not found' },
      });
    }

    res.status(200).json({ success: true, data: record });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to load escrow' },
    });
  }
});

router.post('/:escrowId/fund', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    const record = db.prepare('SELECT * FROM escrow_transactions WHERE escrow_id = ?').get(req.params.escrowId);
    if (!record || record.seller_id !== req.user.id) {
      return res.status(404).json({ success: false, error: { code: ERROR_CODES.SRV_NOT_FOUND, message: 'Escrow not found' } });
    }

    // Validate status transition (Issue #12)
    if (record.status !== 'pending') {
      return res.status(400).json({ success: false, error: { code: ERROR_CODES.VAL_INVALID_INPUT, message: `Cannot fund escrow with status '${record.status}'` } });
    }

    db.prepare(`
      UPDATE escrow_transactions
      SET status = 'funded', updated_at = CURRENT_TIMESTAMP
      WHERE escrow_id = ?
    `).run(req.params.escrowId);

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to fund escrow' } });
  }
});

router.post('/:escrowId/approve', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    const record = db.prepare('SELECT * FROM escrow_transactions WHERE escrow_id = ?').get(req.params.escrowId);
    if (!record) {
      return res.status(404).json({ success: false, error: { code: ERROR_CODES.SRV_NOT_FOUND, message: 'Escrow not found' } });
    }

    // Validate status transition (Issue #12)
    if (record.status !== 'funded') {
      return res.status(400).json({ success: false, error: { code: ERROR_CODES.VAL_INVALID_INPUT, message: `Cannot approve escrow with status '${record.status}'` } });
    }

    const updates = [];
    const values = [];
    if (record.seller_id === req.user.id) {
      updates.push('seller_approved = 1');
    }
    if (record.buyer_id === req.user.id) {
      updates.push('buyer_approved = 1');
    }
    if (!updates.length) {
      return res.status(403).json({ success: false, error: { code: ERROR_CODES.VAL_INVALID_INPUT, message: 'Not authorized' } });
    }

    db.prepare(`
      UPDATE escrow_transactions
      SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE escrow_id = ?
    `).run(req.params.escrowId);

    const refreshed = db.prepare('SELECT * FROM escrow_transactions WHERE escrow_id = ?').get(req.params.escrowId);
    if (refreshed.seller_approved && refreshed.buyer_approved && refreshed.status === 'funded') {
      db.prepare(`
        UPDATE escrow_transactions
        SET status = 'released', updated_at = CURRENT_TIMESTAMP
        WHERE escrow_id = ?
      `).run(req.params.escrowId);
    }

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to approve escrow' } });
  }
});

router.post('/:escrowId/dispute', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    const record = db.prepare('SELECT * FROM escrow_transactions WHERE escrow_id = ?').get(req.params.escrowId);
    if (!record || (record.seller_id !== req.user.id && record.buyer_id !== req.user.id)) {
      return res.status(404).json({ success: false, error: { code: ERROR_CODES.SRV_NOT_FOUND, message: 'Escrow not found' } });
    }

    // Validate status transition (Issue #12) - can only dispute funded escrows
    if (record.status !== 'funded') {
      return res.status(400).json({ success: false, error: { code: ERROR_CODES.VAL_INVALID_INPUT, message: `Cannot dispute escrow with status '${record.status}'` } });
    }

    db.prepare(`
      UPDATE escrow_transactions
      SET status = 'disputed', updated_at = CURRENT_TIMESTAMP
      WHERE escrow_id = ?
    `).run(req.params.escrowId);

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to dispute escrow' } });
  }
});

router.post('/:escrowId/cancel', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    const record = db.prepare('SELECT * FROM escrow_transactions WHERE escrow_id = ?').get(req.params.escrowId);
    if (!record || record.seller_id !== req.user.id) {
      return res.status(404).json({ success: false, error: { code: ERROR_CODES.SRV_NOT_FOUND, message: 'Escrow not found' } });
    }

    if (record.status !== 'pending') {
      return res.status(400).json({ success: false, error: { code: ERROR_CODES.VAL_INVALID_INPUT, message: 'Cannot cancel after funding' } });
    }

    db.prepare(`
      UPDATE escrow_transactions
      SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
      WHERE escrow_id = ?
    `).run(req.params.escrowId);

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to cancel escrow' } });
  }
});

module.exports = router;
