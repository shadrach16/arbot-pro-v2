/**
 * Alert Dispatcher Service
 */

const { getDatabase } = require('../config/database');
const { getSettings, shouldNotify } = require('./alertSettingsService');
const { getBotInstance } = require('./telegramBotService');
const { sendEmail } = require('./emailService');

function formatFundingAlert(alert) {
  return `🔔 High Funding Spread Alert!\n\n` +
    `Asset: ${alert.asset}\n` +
    `Long: ${alert.longExchange} (${alert.longRate})\n` +
    `Short: ${alert.shortExchange} (${alert.shortRate})\n` +
    `Spread: ${alert.spread}\n` +
    `Est. APY: ${alert.apy}\n\n` +
    `Next funding in: ${alert.nextFunding || 'N/A'}`;
}

function formatArbitrageAlert(alert) {
  return `🚨 Arbitrage Opportunity\n\n` +
    `Asset: ${alert.asset}\n` +
    `Spread: ${alert.spread}%\n` +
    `Profit: ${alert.minProfit || 'N/A'}\n` +
    `Network: ${alert.network || 'N/A'}`;
}

function formatPriceAlert(alert) {
  return `📈 Price Alert\n\n` +
    `Asset: ${alert.asset}\n` +
    `Change: ${alert.change}%\n` +
    `Price: ${alert.price || 'N/A'}`;
}

function getMessage(alertType, alert) {
  if (alertType === 'funding') return formatFundingAlert(alert);
  if (alertType === 'arbitrage') return formatArbitrageAlert(alert);
  if (alertType === 'price') return formatPriceAlert(alert);
  return 'New alert received.';
}

function checkRateLimits(userId) {
  const db = getDatabase();
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const recentCount = db.prepare(`
    SELECT COUNT(*) as count
    FROM alert_logs
    WHERE user_id = ? AND sent_at >= ?
  `).get(userId, hourAgo)?.count || 0;
  if (recentCount >= 30) {
    return { allowed: false, reason: 'Hourly rate limit exceeded' };
  }

  const thirtySecondsAgo = new Date(Date.now() - 30 * 1000).toISOString();
  const recentAny = db.prepare(`
    SELECT id FROM alert_logs
    WHERE user_id = ? AND sent_at >= ?
    ORDER BY sent_at DESC
    LIMIT 1
  `).get(userId, thirtySecondsAgo);
  if (recentAny) {
    return { allowed: false, reason: 'Cooldown active' };
  }

  return { allowed: true };
}

async function logAlert(userId, alertType, channel, payload, status = 'sent', errorMessage = null) {
  const db = getDatabase();
  db.prepare(`
    INSERT INTO alert_logs (user_id, alert_type, channel, payload_json, status, error_message)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(userId, alertType, channel, JSON.stringify(payload), status, errorMessage);
}

async function dispatchAlert({ userId, alertType, alertData }) {
  // Check rate limits first (Issue #6)
  const rate = checkRateLimits(userId);
  if (!rate.allowed) {
    return { sent: false, reason: rate.reason };
  }

  const settings = getSettings(userId);

  if (!shouldNotify(settings, alertType, alertData)) {
    return { sent: false, reason: 'Filtered by settings/quiet hours' };
  }

  const message = getMessage(alertType, alertData);
  
  // Track success per channel (Issue #7)
  const results = { telegram: null, email: null };

  if (settings.telegramEnabled && settings.telegramChatId) {
    try {
      const bot = getBotInstance();
      if (bot) {
        await bot.telegram.sendMessage(settings.telegramChatId, message);
        await logAlert(userId, alertType, 'telegram', alertData);
        results.telegram = { success: true };
      }
    } catch (error) {
      await logAlert(userId, alertType, 'telegram', alertData, 'failed', error.message);
      results.telegram = { success: false, error: error.message };
    }
  }

  if (settings.emailEnabled) {
    try {
      const db = getDatabase();
      const user = db.prepare('SELECT email FROM users WHERE id = ?').get(userId);
      if (!user?.email) {
        results.email = { success: false, error: 'User email not available' };
      } else {
        // Issue #11: Use appropriate template for each alert type
        const templateMap = {
          funding: 'funding-alert',
          arbitrage: 'arbitrage-alert',
          price: 'price-alert',
        };
        await sendEmail({
          to: user.email,
          subject: `Arbot Pro ${alertType.charAt(0).toUpperCase() + alertType.slice(1)} Alert`,
          template: templateMap[alertType] || 'funding-alert',
          variables: alertData,
        });
        await logAlert(userId, alertType, 'email', alertData);
        results.email = { success: true };
      }
    } catch (error) {
      await logAlert(userId, alertType, 'email', alertData, 'failed', error.message);
      results.email = { success: false, error: error.message };
    }
  }

  // Return summary of all channels
  const anySent = (results.telegram?.success || results.email?.success);
  return { sent: anySent, channels: results };

  return { sent: true };
}

module.exports = {
  dispatchAlert,
};
