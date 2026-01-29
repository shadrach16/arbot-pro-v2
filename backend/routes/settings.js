/**
 * User Settings Routes
 * 
 * Handles user profile and settings management.
 */

const express = require('express');
const router = express.Router();

const { getDatabase } = require('../config/database');
const { ERROR_CODES } = require('../config/constants');
const { 
  authenticate,
  validateBody,
  Joi,
} = require('../middleware');

// ===================
// GET /user/settings
// ===================
router.get('/settings', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    const settings = db.prepare(`
      SELECT theme, language, timezone, notifications_email, notifications_telegram,
             telegram_chat_id, default_slippage, default_gas_preset,
             quiet_hours_enabled, quiet_hours_start, quiet_hours_end, quiet_hours_timezone,
             alert_sound_enabled, alert_browser_notifications,
             funding_rate_threshold, arbitrage_spread_threshold
      FROM user_settings
      WHERE user_id = ?
    `).get(req.user.id);
    
    if (!settings) {
      // Create default settings
      db.prepare(`
        INSERT INTO user_settings (user_id) VALUES (?)
      `).run(req.user.id);
      
      return res.status(200).json({
        success: true,
        data: {
          settings: {
            theme: 'dark',
            language: 'en',
            timezone: 'UTC',
            notificationsEmail: true,
            notificationsTelegram: false,
            telegramConnected: false,
            defaultSlippage: 0.5,
            defaultGasPreset: 'standard',
            quietHours: {
              enabled: false,
              start: '22:00',
              end: '08:00',
              timezone: 'UTC',
            },
            alerts: {
              soundEnabled: true,
              browserNotifications: true,
              fundingRateThreshold: 0.01,
              arbitrageSpreadThreshold: 0.5,
            },
          },
        },
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        settings: {
          theme: settings.theme,
          language: settings.language,
          timezone: settings.timezone,
          notificationsEmail: !!settings.notifications_email,
          notificationsTelegram: !!settings.notifications_telegram,
          telegramConnected: !!settings.telegram_chat_id,
          defaultSlippage: settings.default_slippage,
          defaultGasPreset: settings.default_gas_preset,
          quietHours: {
            enabled: !!settings.quiet_hours_enabled,
            start: settings.quiet_hours_start || '22:00',
            end: settings.quiet_hours_end || '08:00',
            timezone: settings.quiet_hours_timezone || 'UTC',
          },
          alerts: {
            soundEnabled: settings.alert_sound_enabled !== 0,
            browserNotifications: settings.alert_browser_notifications !== 0,
            fundingRateThreshold: settings.funding_rate_threshold || 0.01,
            arbitrageSpreadThreshold: settings.arbitrage_spread_threshold || 0.5,
          },
        },
      },
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get settings',
      },
    });
  }
});

// ===================
// PUT /user/settings
// ===================
router.put('/settings', authenticate, validateBody(Joi.object({
  theme: Joi.string().valid('dark', 'light', 'system'),
  language: Joi.string().valid('en', 'es', 'zh', 'ja', 'ko', 'ru'),
  timezone: Joi.string(),
  notificationsEmail: Joi.boolean(),
  notificationsTelegram: Joi.boolean(),
  defaultSlippage: Joi.number().min(0.1).max(50),
  defaultGasPreset: Joi.string().valid('slow', 'standard', 'fast', 'instant'),
  // Quiet hours settings
  quietHours: Joi.object({
    enabled: Joi.boolean(),
    start: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/),
    end: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/),
    timezone: Joi.string(),
  }),
  // Alert settings
  alerts: Joi.object({
    soundEnabled: Joi.boolean(),
    browserNotifications: Joi.boolean(),
    fundingRateThreshold: Joi.number().min(0.001).max(10),
    arbitrageSpreadThreshold: Joi.number().min(0.01).max(100),
  }),
})), async (req, res) => {
  try {
    const db = getDatabase();
    const updates = [];
    const values = [];
    
    const fieldMap = {
      theme: 'theme',
      language: 'language',
      timezone: 'timezone',
      notificationsEmail: 'notifications_email',
      notificationsTelegram: 'notifications_telegram',
      defaultSlippage: 'default_slippage',
      defaultGasPreset: 'default_gas_preset',
    };
    
    // Handle simple fields
    for (const [key, dbField] of Object.entries(fieldMap)) {
      if (req.body[key] !== undefined) {
        updates.push(`${dbField} = ?`);
        values.push(typeof req.body[key] === 'boolean' ? (req.body[key] ? 1 : 0) : req.body[key]);
      }
    }
    
    // Handle quiet hours (nested object)
    if (req.body.quietHours) {
      const qh = req.body.quietHours;
      if (qh.enabled !== undefined) {
        updates.push('quiet_hours_enabled = ?');
        values.push(qh.enabled ? 1 : 0);
      }
      if (qh.start !== undefined) {
        updates.push('quiet_hours_start = ?');
        values.push(qh.start);
      }
      if (qh.end !== undefined) {
        updates.push('quiet_hours_end = ?');
        values.push(qh.end);
      }
      if (qh.timezone !== undefined) {
        updates.push('quiet_hours_timezone = ?');
        values.push(qh.timezone);
      }
    }
    
    // Handle alert settings (nested object)
    if (req.body.alerts) {
      const alerts = req.body.alerts;
      if (alerts.soundEnabled !== undefined) {
        updates.push('alert_sound_enabled = ?');
        values.push(alerts.soundEnabled ? 1 : 0);
      }
      if (alerts.browserNotifications !== undefined) {
        updates.push('alert_browser_notifications = ?');
        values.push(alerts.browserNotifications ? 1 : 0);
      }
      if (alerts.fundingRateThreshold !== undefined) {
        updates.push('funding_rate_threshold = ?');
        values.push(alerts.fundingRateThreshold);
      }
      if (alerts.arbitrageSpreadThreshold !== undefined) {
        updates.push('arbitrage_spread_threshold = ?');
        values.push(alerts.arbitrageSpreadThreshold);
      }
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'No settings to update',
        },
      });
    }
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(req.user.id);
    
    db.prepare(`
      UPDATE user_settings
      SET ${updates.join(', ')}
      WHERE user_id = ?
    `).run(...values);
    
    res.status(200).json({
      success: true,
      message: 'Settings updated successfully',
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to update settings',
      },
    });
  }
});

// ===================
// PUT /user/profile
// ===================
router.put('/profile', authenticate, validateBody(Joi.object({
  displayName: Joi.string().min(2).max(50).trim(),
  avatarUrl: Joi.string().uri().max(500),
})), async (req, res) => {
  try {
    const { displayName, avatarUrl } = req.body;
    const db = getDatabase();
    
    const updates = [];
    const values = [];
    
    if (displayName !== undefined) {
      updates.push('display_name = ?');
      values.push(displayName);
    }
    
    if (avatarUrl !== undefined) {
      updates.push('avatar_url = ?');
      values.push(avatarUrl);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'No profile data to update',
        },
      });
    }
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(req.user.id);
    
    db.prepare(`
      UPDATE users
      SET ${updates.join(', ')}
      WHERE id = ?
    `).run(...values);
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to update profile',
      },
    });
  }
});

// ===================
// GET /user/subscription
// ===================
router.get('/subscription', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    const subscription = db.prepare(`
      SELECT plan, status, started_at, expires_at, cancelled_at
      FROM subscriptions
      WHERE user_id = ? AND status IN ('active', 'past_due')
      ORDER BY created_at DESC
      LIMIT 1
    `).get(req.user.id);
    
    if (!subscription) {
      return res.status(200).json({
        success: true,
        data: {
          subscription: {
            plan: 'free',
            status: 'active',
            features: {
              fundingRates: true,
              fundingRatesLimit: 10,
              arbitrageSignals: false,
              backtesting: false,
              alerts: false,
            },
          },
        },
      });
    }
    
    // Get plan features
    const { SUBSCRIPTION_PLANS } = require('../config/constants');
    const planConfig = SUBSCRIPTION_PLANS[subscription.plan.toUpperCase()] || SUBSCRIPTION_PLANS.FREE;
    
    res.status(200).json({
      success: true,
      data: {
        subscription: {
          plan: subscription.plan,
          status: subscription.status,
          startedAt: subscription.started_at,
          expiresAt: subscription.expires_at,
          cancelledAt: subscription.cancelled_at,
          features: planConfig.features,
        },
      },
    });
  } catch (error) {
    console.error('Get subscription error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get subscription',
      },
    });
  }
});

module.exports = router;
