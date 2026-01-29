/**
 * Alerts Routes
 */

const express = require('express');
const router = express.Router();

const { ERROR_CODES } = require('../config/constants');
const { authenticate, validateBody, Joi } = require('../middleware');
const { getSettings, updateSettings } = require('../services/alertSettingsService');
const { dispatchAlert } = require('../services/alertDispatcher');

const settingsSchema = Joi.object({
  telegramEnabled: Joi.boolean(),
  telegramChatId: Joi.string().allow(null, ''),
  emailEnabled: Joi.boolean(),
  fundingAlerts: Joi.object({
    enabled: Joi.boolean(),
    spreadThreshold: Joi.number().min(0).max(10),
    notifyBeforeFunding: Joi.array().items(Joi.number().min(1).max(120)),
    exchanges: Joi.array().items(Joi.string()),
  }),
  arbitrageAlerts: Joi.object({
    enabled: Joi.boolean(),
    spreadThreshold: Joi.number().min(0).max(100),
    minProfit: Joi.number().min(0).max(100000),
    networks: Joi.array().items(Joi.string()),
  }),
  priceAlerts: Joi.object({
    enabled: Joi.boolean(),
    changeThreshold: Joi.number().min(0).max(100),
    assets: Joi.array().items(Joi.string()),
  }),
  quietHours: Joi.object({
    enabled: Joi.boolean(),
    start: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/),
    end: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/),
    timezone: Joi.string(),
  }),
});

router.get('/settings', authenticate, (req, res) => {
  try {
    const settings = getSettings(req.user.id);
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to load settings' },
    });
  }
});

router.put('/settings', authenticate, validateBody(settingsSchema), (req, res) => {
  try {
    const updated = updateSettings(req.user.id, req.body);
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to update settings' },
    });
  }
});

router.post('/test', authenticate, async (req, res) => {
  try {
    await dispatchAlert({
      userId: req.user.id,
      alertType: 'funding',
      alertData: {
        asset: 'BTC',
        longExchange: 'Binance',
        shortExchange: 'Bybit',
        longRate: '0.01%',
        shortRate: '0.08%',
        spread: '0.07%',
        apy: '255%',
        nextFunding: '2h 15m',
      },
    });
    res.status(200).json({ success: true, message: 'Test alert sent' });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { code: ERROR_CODES.SRV_INTERNAL_ERROR, message: 'Failed to send test alert' },
    });
  }
});

module.exports = router;
