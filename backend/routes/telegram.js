/**
 * Telegram Connection Routes
 */

const express = require('express');
const router = express.Router();

const { ERROR_CODES } = require('../config/constants');
const { getDatabase } = require('../config/database');
const { authenticate, validateBody, Joi } = require('../middleware');
const { updateSettings } = require('../services/alertSettingsService');
const { getBotInstance } = require('../services/telegramBotService');

router.get('/status', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    const connection = db.prepare(`
      SELECT chat_id, username, connected_at, is_active
      FROM telegram_connections
      WHERE user_id = ?
    `).get(req.user.id);

    res.status(200).json({
      success: true,
      data: connection ? {
        connected: !!connection.is_active,
        chatId: connection.chat_id,
        username: connection.username,
        connectedAt: connection.connected_at,
      } : { connected: false },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to load status' },
    });
  }
});

router.post('/connect/verify', authenticate, validateBody(Joi.object({
  code: Joi.string().length(6).required(),
})), (req, res) => {
  try {
    const db = getDatabase();
    const record = db.prepare(`
      SELECT id, code, chat_id, username, expires_at, used
      FROM telegram_link_codes
      WHERE code = ?
    `).get(req.body.code);

    if (!record || record.used || new Date(record.expires_at).getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        error: { code: ERROR_CODES.VAL_INVALID_INPUT, message: 'Invalid or expired code' },
      });
    }

    db.prepare('UPDATE telegram_link_codes SET used = 1 WHERE id = ?').run(record.id);

    const existing = db.prepare('SELECT id FROM telegram_connections WHERE user_id = ?').get(req.user.id);
    if (existing) {
      db.prepare(`
        UPDATE telegram_connections
        SET chat_id = ?, username = ?, is_active = 1, connected_at = CURRENT_TIMESTAMP
        WHERE user_id = ?
      `).run(String(record.chat_id), record.username || null, req.user.id);
    } else {
      db.prepare(`
        INSERT INTO telegram_connections (user_id, chat_id, username)
        VALUES (?, ?, ?)
      `).run(req.user.id, String(record.chat_id), record.username || null);
    }

    updateSettings(req.user.id, { telegramEnabled: true, telegramChatId: String(record.chat_id) });

    res.status(200).json({
      success: true,
      data: {
        connected: true,
        chatId: String(record.chat_id),
        username: record.username || null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to verify code' },
    });
  }
});

router.post('/disconnect', authenticate, (req, res) => {
  try {
    const db = getDatabase();
    db.prepare('UPDATE telegram_connections SET is_active = 0 WHERE user_id = ?').run(req.user.id);
    updateSettings(req.user.id, { telegramEnabled: false, telegramChatId: null });
    res.status(200).json({ success: true, data: { connected: false } });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to disconnect' },
    });
  }
});

router.post('/test', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    const connection = db.prepare(`
      SELECT chat_id FROM telegram_connections WHERE user_id = ? AND is_active = 1
    `).get(req.user.id);

    if (!connection) {
      return res.status(400).json({
        success: false,
        error: { code: ERROR_CODES.VAL_INVALID_INPUT, message: 'Telegram not connected' },
      });
    }

    const bot = getBotInstance();
    if (!bot) {
      return res.status(400).json({
        success: false,
        error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Telegram bot not running' },
      });
    }

    await bot.telegram.sendMessage(connection.chat_id, '✅ Arbot Pro test notification');
    res.status(200).json({ success: true, message: 'Test sent' });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to send test' },
    });
  }
});

module.exports = router;
