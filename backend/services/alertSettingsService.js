/**
 * Alert Settings Service
 */

const { getDatabase } = require('../config/database');

const DEFAULT_SETTINGS = {
  telegramEnabled: false,
  telegramChatId: null,
  emailEnabled: false,
  fundingAlerts: {
    enabled: true,
    spreadThreshold: 0.05,
    notifyBeforeFunding: [5, 15],
    exchanges: ['binance', 'bybit'],
  },
  arbitrageAlerts: {
    enabled: true,
    spreadThreshold: 1.0,
    minProfit: 10,
    networks: ['ethereum', 'bsc'],
  },
  priceAlerts: {
    enabled: false,
    changeThreshold: 5,
    assets: [],
  },
  quietHours: {
    enabled: true,
    start: '22:00',
    end: '08:00',
    timezone: 'UTC',
  },
};

function parseJson(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function normalizeSettings(row) {
  if (!row) return { ...DEFAULT_SETTINGS };
  return {
    telegramEnabled: !!row.telegram_enabled,
    telegramChatId: row.telegram_chat_id || null,
    emailEnabled: !!row.email_enabled,
    fundingAlerts: {
      enabled: !!row.funding_enabled,
      spreadThreshold: row.funding_spread_threshold ?? DEFAULT_SETTINGS.fundingAlerts.spreadThreshold,
      notifyBeforeFunding: parseJson(row.funding_notify_before, DEFAULT_SETTINGS.fundingAlerts.notifyBeforeFunding),
      exchanges: parseJson(row.funding_exchanges, DEFAULT_SETTINGS.fundingAlerts.exchanges),
    },
    arbitrageAlerts: {
      enabled: !!row.arbitrage_enabled,
      spreadThreshold: row.arbitrage_spread_threshold ?? DEFAULT_SETTINGS.arbitrageAlerts.spreadThreshold,
      minProfit: row.arbitrage_min_profit ?? DEFAULT_SETTINGS.arbitrageAlerts.minProfit,
      networks: parseJson(row.arbitrage_networks, DEFAULT_SETTINGS.arbitrageAlerts.networks),
    },
    priceAlerts: {
      enabled: !!row.price_enabled,
      changeThreshold: row.price_change_threshold ?? DEFAULT_SETTINGS.priceAlerts.changeThreshold,
      assets: parseJson(row.price_assets, DEFAULT_SETTINGS.priceAlerts.assets),
    },
    quietHours: {
      enabled: !!row.quiet_hours_enabled,
      start: row.quiet_hours_start || DEFAULT_SETTINGS.quietHours.start,
      end: row.quiet_hours_end || DEFAULT_SETTINGS.quietHours.end,
      timezone: row.quiet_hours_timezone || DEFAULT_SETTINGS.quietHours.timezone,
    },
  };
}

function getSettings(userId) {
  const db = getDatabase();
  const row = db.prepare('SELECT * FROM alert_settings WHERE user_id = ?').get(userId);
  if (!row) {
    db.prepare(`
      INSERT INTO alert_settings (user_id)
      VALUES (?)
    `).run(userId);
    return { ...DEFAULT_SETTINGS };
  }
  return normalizeSettings(row);
}

function updateSettings(userId, data) {
  const current = getSettings(userId);
  const next = {
    ...current,
    ...data,
    fundingAlerts: { ...current.fundingAlerts, ...data.fundingAlerts },
    arbitrageAlerts: { ...current.arbitrageAlerts, ...data.arbitrageAlerts },
    priceAlerts: { ...current.priceAlerts, ...data.priceAlerts },
    quietHours: { ...current.quietHours, ...data.quietHours },
  };

  const db = getDatabase();
  db.prepare(`
    UPDATE alert_settings
    SET telegram_enabled = ?,
        telegram_chat_id = ?,
        email_enabled = ?,
        funding_enabled = ?,
        funding_spread_threshold = ?,
        funding_notify_before = ?,
        funding_exchanges = ?,
        arbitrage_enabled = ?,
        arbitrage_spread_threshold = ?,
        arbitrage_min_profit = ?,
        arbitrage_networks = ?,
        price_enabled = ?,
        price_change_threshold = ?,
        price_assets = ?,
        quiet_hours_enabled = ?,
        quiet_hours_start = ?,
        quiet_hours_end = ?,
        quiet_hours_timezone = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE user_id = ?
  `).run(
    next.telegramEnabled ? 1 : 0,
    next.telegramChatId,
    next.emailEnabled ? 1 : 0,
    next.fundingAlerts.enabled ? 1 : 0,
    next.fundingAlerts.spreadThreshold,
    JSON.stringify(next.fundingAlerts.notifyBeforeFunding),
    JSON.stringify(next.fundingAlerts.exchanges),
    next.arbitrageAlerts.enabled ? 1 : 0,
    next.arbitrageAlerts.spreadThreshold,
    next.arbitrageAlerts.minProfit,
    JSON.stringify(next.arbitrageAlerts.networks),
    next.priceAlerts.enabled ? 1 : 0,
    next.priceAlerts.changeThreshold,
    JSON.stringify(next.priceAlerts.assets),
    next.quietHours.enabled ? 1 : 0,
    next.quietHours.start,
    next.quietHours.end,
    next.quietHours.timezone,
    userId
  );

  return next;
}

function getMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return (h * 60) + m;
}

function isQuietHours(settings) {
  const quiet = settings.quietHours;
  if (!quiet?.enabled) return false;

  const now = new Date();
  let parts;
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: quiet.timezone || 'UTC',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    });
    parts = formatter.formatToParts(now);
  } catch (error) {
    // Invalid timezone, default to UTC
    console.warn(`Invalid timezone '${quiet.timezone}', defaulting to UTC`);
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
    });
    parts = formatter.formatToParts(now);
  }
  const hour = parseInt(parts.find(p => p.type === 'hour')?.value || '0', 10);
  const minute = parseInt(parts.find(p => p.type === 'minute')?.value || '0', 10);
  const currentMinutes = hour * 60 + minute;
  const start = getMinutes(quiet.start || '22:00');
  const end = getMinutes(quiet.end || '08:00');

  if (start < end) {
    return currentMinutes >= start && currentMinutes < end;
  }
  return currentMinutes >= start || currentMinutes < end;
}

function shouldNotify(settings, alertType, alertData) {
  if (isQuietHours(settings)) return false;

  if (alertType === 'funding') {
    if (!settings.fundingAlerts.enabled) return false;
    if (alertData.spread < settings.fundingAlerts.spreadThreshold) return false;
    if (settings.fundingAlerts.exchanges?.length) {
      const allowed = new Set(settings.fundingAlerts.exchanges.map(e => e.toLowerCase()));
      if (!allowed.has(alertData.longExchange?.toLowerCase()) || !allowed.has(alertData.shortExchange?.toLowerCase())) {
        return false;
      }
    }
  }

  if (alertType === 'arbitrage') {
    if (!settings.arbitrageAlerts.enabled) return false;
    if (alertData.spread < settings.arbitrageAlerts.spreadThreshold) return false;
    if (alertData.minProfit !== undefined && alertData.minProfit < settings.arbitrageAlerts.minProfit) return false;
    if (settings.arbitrageAlerts.networks?.length) {
      const allowed = new Set(settings.arbitrageAlerts.networks.map(n => n.toLowerCase()));
      if (!allowed.has(alertData.network?.toLowerCase())) return false;
    }
  }

  if (alertType === 'price') {
    if (!settings.priceAlerts.enabled) return false;
    if (Math.abs(alertData.change) < settings.priceAlerts.changeThreshold) return false;
    if (settings.priceAlerts.assets?.length) {
      const allowed = new Set(settings.priceAlerts.assets.map(a => a.toUpperCase()));
      if (!allowed.has(alertData.asset?.toUpperCase())) return false;
    }
  }

  return true;
}

module.exports = {
  DEFAULT_SETTINGS,
  getSettings,
  updateSettings,
  shouldNotify,
  isQuietHours,
};
