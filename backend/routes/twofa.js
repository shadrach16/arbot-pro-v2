/**
 * 2FA Code Manager Routes
 */

const express = require('express');
const router = express.Router();
const { authenticator } = require('otplib');

const { getDatabase } = require('../config/database');
const { ERROR_CODES } = require('../config/constants');
const { authenticate, validateBody, Joi } = require('../middleware');
const { encrypt, decrypt } = require('../utils/encryption');

router.get('/', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    const rows = db.prepare(`
      SELECT id, name, category, created_at
      FROM twofa_codes
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(req.user.id);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to load codes' },
    });
  }
});

// Base32 validation helper
function isValidBase32(str) {
  const base32Regex = /^[A-Z2-7]+=*$/i;
  const cleaned = str.replace(/\s/g, '').toUpperCase();
  return base32Regex.test(cleaned) && cleaned.length >= 16;
}

router.post('/', authenticate, validateBody(Joi.object({
  name: Joi.string().min(2).max(64).required(),
  category: Joi.string().valid('exchange', 'wallet', 'other').default('other'),
  secret: Joi.string().min(8).required(),
})), (req, res) => {
  try {
    const cleanSecret = req.body.secret.trim().replace(/\s/g, '').toUpperCase();
    if (!isValidBase32(cleanSecret)) {
      return res.status(400).json({
        success: false,
        error: { code: ERROR_CODES.VAL_INVALID_INPUT, message: 'Invalid secret format. Must be Base32 encoded (A-Z, 2-7).' },
      });
    }
    const db = getDatabase();
    const encrypted = encrypt(cleanSecret);

    const result = db.prepare(`
      INSERT INTO twofa_codes (user_id, name, category, secret_encrypted)
      VALUES (?, ?, ?, ?)
    `).run(req.user.id, req.body.name, req.body.category, encrypted);

    res.status(201).json({
      success: true,
      data: { id: result.lastInsertRowid, name: req.body.name, category: req.body.category },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to add code' },
    });
  }
});

router.get('/:id/current', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    const row = db.prepare(`
      SELECT id, name, category, secret_encrypted
      FROM twofa_codes
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.id);

    if (!row) {
      return res.status(404).json({
        success: false,
        error: { code: ERROR_CODES.SRV_NOT_FOUND, message: 'Code not found' },
      });
    }

    const secret = decrypt(row.secret_encrypted);
    const token = authenticator.generate(secret);
    const step = authenticator.options.step || 30;
    const epoch = Math.floor(Date.now() / 1000);
    const remaining = step - (epoch % step);

    res.status(200).json({
      success: true,
      data: { id: row.id, name: row.name, category: row.category, token, remaining },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to get code' },
    });
  }
});

router.delete('/:id', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    const result = db.prepare(`
      DELETE FROM twofa_codes WHERE id = ? AND user_id = ?
    `).run(req.params.id, req.user.id);

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        error: { code: ERROR_CODES.SRV_NOT_FOUND, message: 'Code not found' },
      });
    }

    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to delete code' },
    });
  }
});

module.exports = router;
