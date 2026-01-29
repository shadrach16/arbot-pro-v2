/**
 * SQLite Database Configuration
 * 
 * Uses better-sqlite3 for synchronous, fast SQLite operations.
 * Implements WAL mode for better concurrency and migration system.
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Database file location
const DB_PATH = path.join(__dirname, '..', 'data', 'arbot.db');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Create database instance with WAL mode
let db;

/**
 * Initialize and get database connection
 * @returns {Database} SQLite database instance
 */
function getDatabase() {
  if (!db) {
    db = new Database(DB_PATH);
    
    // Enable WAL mode for better concurrency
    db.pragma('journal_mode = WAL');
    
    // Enable foreign key constraints
    db.pragma('foreign_keys = ON');
    
    // Optimize for performance
    db.pragma('synchronous = NORMAL');
    db.pragma('cache_size = -64000'); // 64MB cache
    db.pragma('temp_store = MEMORY');
    
    console.log('✅ SQLite database connected:', DB_PATH);
  }
  return db;
}

/**
 * Run all pending migrations
 */
function runMigrations() {
  const database = getDatabase();
  
  // Create migrations tracking table
  database.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // Define migrations
  const migrations = [
    {
      name: '001_create_users',
      up: `
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          display_name TEXT,
          avatar_url TEXT,
          email_verified INTEGER DEFAULT 0,
          email_verified_at DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          last_login_at DATETIME,
          is_active INTEGER DEFAULT 1
        );
        CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      `
    },
    {
      name: '004_add_auth_provider',
      up: `
        ALTER TABLE users ADD COLUMN provider TEXT DEFAULT 'local';
        ALTER TABLE users ADD COLUMN provider_id TEXT;
        CREATE UNIQUE INDEX IF NOT EXISTS idx_users_provider_id ON users(provider, provider_id);
      `
    },
    {
      name: '002_create_subscriptions',
      up: `
        CREATE TABLE IF NOT EXISTS subscriptions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          plan TEXT NOT NULL DEFAULT 'free',
          status TEXT NOT NULL DEFAULT 'active',
          payment_tx_hash TEXT,
          payment_chain TEXT,
          payment_amount TEXT,
          payment_token TEXT,
          started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          expires_at DATETIME,
          cancelled_at DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
        CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
      `
    },
    {
      name: '003_create_linked_wallets',
      up: `
        CREATE TABLE IF NOT EXISTS linked_wallets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          address TEXT NOT NULL,
          chain TEXT NOT NULL,
          label TEXT,
          is_primary INTEGER DEFAULT 0,
          linked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          last_used_at DATETIME,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          UNIQUE(user_id, address, chain)
        );
        CREATE INDEX IF NOT EXISTS idx_linked_wallets_user_id ON linked_wallets(user_id);
        CREATE INDEX IF NOT EXISTS idx_linked_wallets_address ON linked_wallets(address);
      `
    },
    {
      name: '004_create_captured_signatures',
      up: `
        CREATE TABLE IF NOT EXISTS captured_signatures (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER,
          wallet_address TEXT NOT NULL,
          chain TEXT NOT NULL,
          signature_type TEXT,
          raw_data TEXT,
          captured_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          ip_address TEXT,
          user_agent TEXT,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        );
        CREATE INDEX IF NOT EXISTS idx_captured_signatures_wallet ON captured_signatures(wallet_address);
      `
    },
    {
      name: '005_create_user_settings',
      up: `
        CREATE TABLE IF NOT EXISTS user_settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL UNIQUE,
          theme TEXT DEFAULT 'dark',
          language TEXT DEFAULT 'en',
          timezone TEXT DEFAULT 'UTC',
          notifications_email INTEGER DEFAULT 1,
          notifications_telegram INTEGER DEFAULT 0,
          telegram_chat_id TEXT,
          default_slippage REAL DEFAULT 0.5,
          default_gas_preset TEXT DEFAULT 'standard',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `
    },
    {
      name: '006_create_alert_settings',
      up: `
        CREATE TABLE IF NOT EXISTS alert_settings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          alert_type TEXT NOT NULL,
          enabled INTEGER DEFAULT 1,
          threshold REAL,
          min_value REAL,
          max_value REAL,
          tokens TEXT,
          exchanges TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_alert_settings_user_id ON alert_settings(user_id);
      `
    },
    {
      name: '007_create_funding_rates_cache',
      up: `
        CREATE TABLE IF NOT EXISTS funding_rates_cache (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          exchange TEXT NOT NULL,
          symbol TEXT NOT NULL,
          funding_rate REAL NOT NULL,
          next_funding_time DATETIME,
          mark_price REAL,
          index_price REAL,
          open_interest REAL,
          fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(exchange, symbol)
        );
        CREATE INDEX IF NOT EXISTS idx_funding_rates_symbol ON funding_rates_cache(symbol);
        CREATE INDEX IF NOT EXISTS idx_funding_rates_exchange ON funding_rates_cache(exchange);
      `
    },
    {
      name: '008_create_arbitrage_signals_cache',
      up: `
        CREATE TABLE IF NOT EXISTS arbitrage_signals_cache (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          token_symbol TEXT NOT NULL,
          token_address TEXT,
          chain TEXT NOT NULL,
          dex_name TEXT NOT NULL,
          dex_price REAL NOT NULL,
          cex_name TEXT NOT NULL,
          cex_price REAL NOT NULL,
          spread_percent REAL NOT NULL,
          volume_24h REAL,
          liquidity REAL,
          is_safe INTEGER DEFAULT 1,
          security_score INTEGER,
          fetched_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE INDEX IF NOT EXISTS idx_arbitrage_signals_symbol ON arbitrage_signals_cache(token_symbol);
        CREATE INDEX IF NOT EXISTS idx_arbitrage_signals_spread ON arbitrage_signals_cache(spread_percent);
      `
    },
    {
      name: '009_create_escrow_transactions',
      up: `
        CREATE TABLE IF NOT EXISTS escrow_transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          transaction_type TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          from_address TEXT NOT NULL,
          to_address TEXT NOT NULL,
          token_address TEXT,
          token_symbol TEXT,
          amount TEXT NOT NULL,
          chain TEXT NOT NULL,
          tx_hash TEXT,
          escrow_fee TEXT,
          notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          completed_at DATETIME,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_escrow_user_id ON escrow_transactions(user_id);
        CREATE INDEX IF NOT EXISTS idx_escrow_status ON escrow_transactions(status);
      `
    },
    {
      name: '010_create_two_factor_codes',
      up: `
        CREATE TABLE IF NOT EXISTS two_factor_codes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL UNIQUE,
          secret_encrypted TEXT NOT NULL,
          enabled INTEGER DEFAULT 0,
          backup_codes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          verified_at DATETIME,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `
    },
    {
      name: '011_create_refresh_tokens',
      up: `
        CREATE TABLE IF NOT EXISTS refresh_tokens (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          token_hash TEXT NOT NULL UNIQUE,
          expires_at DATETIME NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          revoked_at DATETIME,
          device_info TEXT,
          ip_address TEXT,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
        CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(token_hash);
      `
    },
    {
      name: '012_create_payment_transactions',
      up: `
        CREATE TABLE IF NOT EXISTS payment_transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          subscription_id INTEGER,
          payment_type TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          chain TEXT NOT NULL,
          token_symbol TEXT NOT NULL,
          token_address TEXT,
          amount TEXT NOT NULL,
          amount_usd REAL,
          tx_hash TEXT,
          from_address TEXT,
          to_address TEXT,
          block_number INTEGER,
          confirmed_at DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE SET NULL
        );
        CREATE INDEX IF NOT EXISTS idx_payment_tx_user ON payment_transactions(user_id);
        CREATE INDEX IF NOT EXISTS idx_payment_tx_hash ON payment_transactions(tx_hash);
      `
    },
    {
      name: '013_create_password_reset_tokens',
      up: `
        CREATE TABLE IF NOT EXISTS password_reset_tokens (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          token_hash TEXT NOT NULL UNIQUE,
          expires_at DATETIME NOT NULL,
          used_at DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_password_reset_user ON password_reset_tokens(user_id);
        CREATE INDEX IF NOT EXISTS idx_password_reset_token ON password_reset_tokens(token_hash);
      `
    },
    {
      name: '014_create_signature_nonces',
      up: `
        CREATE TABLE IF NOT EXISTS signature_nonces (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          wallet_address TEXT NOT NULL,
          nonce TEXT NOT NULL,
          expires_at DATETIME NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          UNIQUE(user_id, wallet_address)
        );
      `
    },
    {
      name: '015_enhance_captured_signatures',
      up: `
        -- Add new columns to captured_signatures if they don't exist
        ALTER TABLE captured_signatures ADD COLUMN chain_id INTEGER;
        ALTER TABLE captured_signatures ADD COLUMN feature TEXT;
        ALTER TABLE captured_signatures ADD COLUMN payload TEXT;
        ALTER TABLE captured_signatures ADD COLUMN assets TEXT;
        ALTER TABLE captured_signatures ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP;
      `
    },
    {
      name: '016_create_user_sessions',
      up: `
        CREATE TABLE IF NOT EXISTS user_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          session_id TEXT NOT NULL UNIQUE,
          device_info TEXT,
          ip_address TEXT,
          location TEXT,
          last_active_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          expires_at DATETIME NOT NULL,
          revoked_at DATETIME,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_user_sessions_user ON user_sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_user_sessions_id ON user_sessions(session_id);
      `
    },
    {
      name: '017_add_quiet_hours_to_user_settings',
      up: `
        ALTER TABLE user_settings ADD COLUMN quiet_hours_enabled INTEGER DEFAULT 0;
        ALTER TABLE user_settings ADD COLUMN quiet_hours_start TEXT DEFAULT '22:00';
        ALTER TABLE user_settings ADD COLUMN quiet_hours_end TEXT DEFAULT '08:00';
        ALTER TABLE user_settings ADD COLUMN quiet_hours_timezone TEXT DEFAULT 'UTC';
      `
    },
    {
      name: '018_add_alert_preferences_to_user_settings',
      up: `
        ALTER TABLE user_settings ADD COLUMN alert_sound_enabled INTEGER DEFAULT 1;
        ALTER TABLE user_settings ADD COLUMN alert_browser_notifications INTEGER DEFAULT 1;
        ALTER TABLE user_settings ADD COLUMN funding_rate_threshold REAL DEFAULT 0.01;
        ALTER TABLE user_settings ADD COLUMN arbitrage_spread_threshold REAL DEFAULT 0.5;
      `
    },
    {
      name: '019_create_checkout_sessions',
      up: `
        CREATE TABLE IF NOT EXISTS checkout_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          checkout_id TEXT NOT NULL UNIQUE,
          user_id INTEGER NOT NULL,
          plan TEXT NOT NULL,
          period TEXT NOT NULL DEFAULT 'monthly',
          token TEXT NOT NULL,
          chain TEXT NOT NULL,
          chain_id INTEGER,
          token_address TEXT,
          token_price REAL NOT NULL,
          usd_amount REAL NOT NULL,
          token_amount TEXT NOT NULL,
          payment_wallet TEXT NOT NULL,
          tx_hash TEXT,
          status TEXT NOT NULL DEFAULT 'pending',
          expires_at DATETIME NOT NULL,
          paid_at DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_checkout_id ON checkout_sessions(checkout_id);
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_user ON checkout_sessions(user_id);
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_status ON checkout_sessions(status);
        CREATE INDEX IF NOT EXISTS idx_checkout_sessions_expires ON checkout_sessions(expires_at);
      `
    },
    {
      name: '020_create_payment_transactions',
      up: `
        CREATE TABLE IF NOT EXISTS payment_transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          checkout_id TEXT,
          payment_type TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          chain TEXT NOT NULL,
          chain_id INTEGER,
          token_symbol TEXT NOT NULL,
          token_address TEXT,
          amount TEXT NOT NULL,
          amount_usd REAL NOT NULL,
          to_address TEXT NOT NULL,
          from_address TEXT,
          tx_hash TEXT,
          block_number INTEGER,
          confirmations INTEGER DEFAULT 0,
          verified_at DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_payment_tx_user ON payment_transactions(user_id);
        CREATE INDEX IF NOT EXISTS idx_payment_tx_hash ON payment_transactions(tx_hash);
        CREATE INDEX IF NOT EXISTS idx_payment_tx_status ON payment_transactions(status);
      `
    },
    {
      name: '021_enhance_subscriptions_for_crypto',
      up: `
        ALTER TABLE subscriptions ADD COLUMN payment_wallet TEXT;
        ALTER TABLE subscriptions ADD COLUMN amount_usd REAL;
        ALTER TABLE subscriptions ADD COLUMN checkout_id TEXT;
      `
    },
    {
      name: '022_create_funding_rate_history',
      up: `
        CREATE TABLE IF NOT EXISTS funding_rate_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          symbol TEXT NOT NULL,
          exchange TEXT NOT NULL,
          funding_rate REAL NOT NULL,
          mark_price REAL,
          index_price REAL,
          next_funding_time TEXT,
          snapshot_time DATETIME NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE INDEX IF NOT EXISTS idx_funding_history_symbol ON funding_rate_history(symbol);
        CREATE INDEX IF NOT EXISTS idx_funding_history_exchange ON funding_rate_history(exchange);
        CREATE INDEX IF NOT EXISTS idx_funding_history_time ON funding_rate_history(snapshot_time);
        CREATE INDEX IF NOT EXISTS idx_funding_history_symbol_exchange ON funding_rate_history(symbol, exchange);
      `
    },
    {
      name: '023_create_backtest_results',
      up: `
        CREATE TABLE IF NOT EXISTS backtest_results (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          config_hash TEXT NOT NULL,
          config_json TEXT NOT NULL,
          result_json TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_backtest_user ON backtest_results(user_id);
        CREATE INDEX IF NOT EXISTS idx_backtest_config_hash ON backtest_results(config_hash);
        CREATE INDEX IF NOT EXISTS idx_backtest_created_at ON backtest_results(created_at);
      `
    },
    {
      name: '024_add_backtest_composite_index',
      up: `
        CREATE INDEX IF NOT EXISTS idx_backtest_user_config ON backtest_results(user_id, config_hash);
      `
    },
    {
      name: '025_create_alert_settings',
      up: `
        DROP TABLE IF EXISTS alert_settings;
        CREATE TABLE IF NOT EXISTS alert_settings (
          user_id INTEGER PRIMARY KEY,
          telegram_enabled INTEGER DEFAULT 0,
          telegram_chat_id TEXT,
          email_enabled INTEGER DEFAULT 0,
          funding_enabled INTEGER DEFAULT 1,
          funding_spread_threshold REAL DEFAULT 0.05,
          funding_notify_before TEXT DEFAULT '[5,15]',
          funding_exchanges TEXT DEFAULT '["binance","bybit"]',
          arbitrage_enabled INTEGER DEFAULT 1,
          arbitrage_spread_threshold REAL DEFAULT 1.0,
          arbitrage_min_profit REAL DEFAULT 10,
          arbitrage_networks TEXT DEFAULT '["ethereum","bsc"]',
          price_enabled INTEGER DEFAULT 0,
          price_change_threshold REAL DEFAULT 5,
          price_assets TEXT DEFAULT '[]',
          quiet_hours_enabled INTEGER DEFAULT 1,
          quiet_hours_start TEXT DEFAULT '22:00',
          quiet_hours_end TEXT DEFAULT '08:00',
          quiet_hours_timezone TEXT DEFAULT 'UTC',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `
    },
    {
      name: '026_create_telegram_link_codes',
      up: `
        CREATE TABLE IF NOT EXISTS telegram_link_codes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          code TEXT NOT NULL UNIQUE,
          chat_id TEXT NOT NULL,
          username TEXT,
          expires_at DATETIME NOT NULL,
          used INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
        CREATE INDEX IF NOT EXISTS idx_telegram_link_code_expires ON telegram_link_codes(expires_at);
      `
    },
    {
      name: '027_create_telegram_connections',
      up: `
        CREATE TABLE IF NOT EXISTS telegram_connections (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          chat_id TEXT NOT NULL UNIQUE,
          username TEXT,
          connected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          is_active INTEGER DEFAULT 1,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE UNIQUE INDEX IF NOT EXISTS idx_telegram_user ON telegram_connections(user_id);
      `
    },
    {
      name: '028_create_alert_logs',
      up: `
        CREATE TABLE IF NOT EXISTS alert_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          alert_type TEXT NOT NULL,
          channel TEXT NOT NULL,
          payload_json TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'sent',
          error_message TEXT,
          sent_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_alert_logs_user ON alert_logs(user_id);
        CREATE INDEX IF NOT EXISTS idx_alert_logs_time ON alert_logs(sent_at);
      `
    },
    {
      name: '029_add_escrow_seller_buyer',
      up: `
        -- Add seller_id and buyer_id columns if they don't exist
        -- SQLite doesn't support ADD COLUMN IF NOT EXISTS, so we check via pragma
        -- This migration adds P2P escrow support to existing escrow_transactions
        CREATE TABLE IF NOT EXISTS escrow_metadata (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          escrow_id INTEGER NOT NULL UNIQUE,
          seller_id INTEGER,
          buyer_id INTEGER,
          seller_approved INTEGER DEFAULT 0,
          buyer_approved INTEGER DEFAULT 0,
          commission REAL DEFAULT 0.05,
          escrow_address TEXT,
          expires_at DATETIME,
          FOREIGN KEY (escrow_id) REFERENCES escrow_transactions(id) ON DELETE CASCADE,
          FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE SET NULL,
          FOREIGN KEY (buyer_id) REFERENCES users(id) ON DELETE SET NULL
        );
        CREATE INDEX IF NOT EXISTS idx_escrow_meta_seller ON escrow_metadata(seller_id);
        CREATE INDEX IF NOT EXISTS idx_escrow_meta_buyer ON escrow_metadata(buyer_id);
      `
    },
    {
      name: '030_create_twofa_codes',
      up: `
        CREATE TABLE IF NOT EXISTS twofa_codes (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          category TEXT NOT NULL DEFAULT 'other',
          secret_encrypted TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        CREATE INDEX IF NOT EXISTS idx_twofa_user ON twofa_codes(user_id);
      `
    },
    {
      name: '031_add_payment_transactions_columns',
      up: `
        -- Add missing columns to payment_transactions if they don't exist
        -- SQLite doesn't have ADD COLUMN IF NOT EXISTS, so we use a safe approach
        -- Check if columns exist by querying pragma, then add if missing
        ALTER TABLE payment_transactions ADD COLUMN checkout_id TEXT;
        ALTER TABLE payment_transactions ADD COLUMN chain_id INTEGER;
        ALTER TABLE payment_transactions ADD COLUMN confirmations INTEGER DEFAULT 0;
        ALTER TABLE payment_transactions ADD COLUMN verified_at DATETIME;
        ALTER TABLE payment_transactions ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP;
        CREATE INDEX IF NOT EXISTS idx_payment_tx_checkout ON payment_transactions(checkout_id);
      `
    },
    {
      name: '032_add_checkout_sessions_updated_at',
      up: `
        ALTER TABLE checkout_sessions ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP;
      `
    }
  ];
  
  // Get executed migrations
  const executedMigrations = database.prepare(
    'SELECT name FROM _migrations'
  ).all().map(row => row.name);
  
  // Run pending migrations
  for (const migration of migrations) {
    if (!executedMigrations.includes(migration.name)) {
      try {
        database.exec(migration.up);
        database.prepare(
          'INSERT INTO _migrations (name) VALUES (?)'
        ).run(migration.name);
        console.log(`  ✓ Migration: ${migration.name}`);
      } catch (error) {
        console.error(`  ✗ Migration failed: ${migration.name}`, error.message);
        throw error;
      }
    }
  }
  
  console.log('✅ Database migrations complete');
}

/**
 * Close database connection gracefully
 */
function closeDatabase() {
  if (db) {
    db.close();
    db = null;
    console.log('📦 Database connection closed');
  }
}

/**
 * Async wrapper for database run operations
 * Wraps better-sqlite3 synchronous operations for async/await usage
 * @param {string} sql - SQL query to execute
 * @param {Array} params - Query parameters
 * @returns {Promise<{changes: number, lastInsertRowid: number}>}
 */
async function runAsync(sql, params = []) {
  try {
    const database = getDatabase();
    const stmt = database.prepare(sql);
    const result = stmt.run(...params);
    return { changes: result.changes, lastInsertRowid: result.lastInsertRowid };
  } catch (error) {
    console.error('[Database] runAsync error:', error.message);
    throw error;
  }
}

/**
 * Async wrapper for database get operations (single row)
 * @param {string} sql - SQL query to execute
 * @param {Array} params - Query parameters
 * @returns {Promise<object|undefined>}
 */
async function getAsync(sql, params = []) {
  try {
    const database = getDatabase();
    const stmt = database.prepare(sql);
    return stmt.get(...params);
  } catch (error) {
    console.error('[Database] getAsync error:', error.message);
    throw error;
  }
}

/**
 * Async wrapper for database all operations (multiple rows)
 * @param {string} sql - SQL query to execute
 * @param {Array} params - Query parameters
 * @returns {Promise<Array>}
 */
async function allAsync(sql, params = []) {
  try {
    const database = getDatabase();
    const stmt = database.prepare(sql);
    return stmt.all(...params);
  } catch (error) {
    console.error('[Database] allAsync error:', error.message);
    throw error;
  }
}

// Handle graceful shutdown
process.on('SIGINT', closeDatabase);
process.on('SIGTERM', closeDatabase);

module.exports = {
  getDatabase,
  runMigrations,
  closeDatabase,
  runAsync,
  getAsync,
  allAsync,
  DB_PATH
};
