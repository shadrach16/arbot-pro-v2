/**
 * Telegram Bot Service
 */

const { Telegraf } = require('telegraf');
const crypto = require('crypto');
const { config } = require('../config/config');
const { getDatabase } = require('../config/database');
const { getSettings, updateSettings } = require('./alertSettingsService');

let botInstance = null;

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function storeConnectCode(chatId, username) {
  const db = getDatabase();
  const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  for (let i = 0; i < 5; i += 1) {
    const code = generateCode();
    try {
      db.prepare(`
        INSERT INTO telegram_link_codes (code, chat_id, username, expires_at)
        VALUES (?, ?, ?, ?)
      `).run(code, String(chatId), username || null, expires);
      return code;
    } catch (error) {
      if (!String(error.message).includes('UNIQUE')) {
        throw error;
      }
    }
  }
  throw new Error('Failed to generate connection code');
}

function findConnectionByChat(chatId) {
  const db = getDatabase();
  return db.prepare(`
    SELECT user_id, chat_id, username, is_active
    FROM telegram_connections
    WHERE chat_id = ?
  `).get(String(chatId));
}

function getUserByChat(chatId) {
  const db = getDatabase();
  return db.prepare(`
    SELECT u.id, u.email, u.display_name
    FROM telegram_connections tc
    JOIN users u ON u.id = tc.user_id
    WHERE tc.chat_id = ?
  `).get(String(chatId));
}

async function startBot() {
  if (!config.telegram.enabled || !config.telegram.botToken) {
    console.warn('⚠️ Telegram bot token missing. Bot not started.');
    return null;
  }

  if (botInstance) return botInstance;

  const bot = new Telegraf(config.telegram.botToken);

  bot.start(async (ctx) => {
    const name = ctx.from?.first_name || 'there';
    await ctx.reply(
      `Welcome ${name}!\nUse /connect to link your Arbot Pro account.`
    );
  });

  bot.command('connect', async (ctx) => {
    const existing = findConnectionByChat(ctx.chat.id);
    if (existing?.is_active) {
      await ctx.reply('Your Telegram is already connected. Use /status for details.');
      return;
    }

    const code = storeConnectCode(ctx.chat.id, ctx.from?.username);
    await ctx.reply(
      `Your connection code is: ${code}\nEnter this code in Arbot Pro to link your account.\nThis code expires in 10 minutes.`
    );
  });

  bot.command('status', async (ctx) => {
    const user = getUserByChat(ctx.chat.id);
    if (!user) {
      await ctx.reply('No account linked. Use /connect to link your account.');
      return;
    }
    await ctx.reply(`Connected as ${user.display_name || user.email}.`);
  });

  bot.command('alerts', async (ctx) => {
    const user = getUserByChat(ctx.chat.id);
    if (!user) {
      await ctx.reply('No account linked. Use /connect to link your account.');
      return;
    }
    const settings = getSettings(user.id);
    await ctx.reply(
      `Alert Settings:\nFunding: ${settings.fundingAlerts.enabled ? 'On' : 'Off'}\nArbitrage: ${settings.arbitrageAlerts.enabled ? 'On' : 'Off'}\nPrice: ${settings.priceAlerts.enabled ? 'On' : 'Off'}\nQuiet Hours: ${settings.quietHours.enabled ? 'On' : 'Off'}`
    );
  });

  bot.command('pause', async (ctx) => {
    const user = getUserByChat(ctx.chat.id);
    if (!user) {
      await ctx.reply('No account linked. Use /connect to link your account.');
      return;
    }
    updateSettings(user.id, { telegramEnabled: false });
    await ctx.reply('Telegram alerts paused.');
  });

  bot.command('resume', async (ctx) => {
    const user = getUserByChat(ctx.chat.id);
    if (!user) {
      await ctx.reply('No account linked. Use /connect to link your account.');
      return;
    }
    updateSettings(user.id, { telegramEnabled: true });
    await ctx.reply('Telegram alerts resumed.');
  });

  bot.on('text', async (ctx) => {
    if (ctx.message?.text?.startsWith('/')) return;
    await ctx.reply('Use /connect to link or /status for your connection status.');
  });

  // Global error handler (Issue #10)
  bot.catch((err, ctx) => {
    console.error(`Telegram bot error for ${ctx.updateType}:`, err.message);
  });

  try {
    await bot.launch();
    botInstance = bot;
    console.log('✅ Telegram bot started');
  } catch (error) {
    const message = String(error?.message || error);
    if (message.includes('409') || message.includes('terminated by other getUpdates request')) {
      console.warn('⚠️ Telegram bot launch skipped: another polling instance is already running.');
      return null;
    }
    throw error;
  }

  // Graceful shutdown (Issue #3)
  const shutdown = (signal) => {
    console.log(`\n${signal} received. Stopping Telegram bot...`);
    bot.stop(signal);
  };
  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));

  return bot;
}

function getBotInstance() {
  return botInstance;
}

module.exports = {
  startBot,
  getBotInstance,
};
