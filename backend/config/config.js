/**
 * Environment Configuration Module
 * 
 * Centralizes all environment variables with validation and defaults.
 * Fails fast on missing required variables in production.
 */

require('dotenv').config();

const config = {
  // ===================
  // Server Configuration
  // ===================
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV !== 'production',
  
  // ===================
  // JWT Authentication
  // ===================
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
  },
  
  // ===================
  // Password Hashing
  // ===================
  bcrypt: {
    rounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || 12,
  },
  
  // ===================
  // Crypto Payments
  // ===================
  payments: {
    // Wallet addresses to receive payments (per chain)
    receiverWallets: {
      ethereum: process.env.PAYMENT_WALLET_ETH || '',
      bsc: process.env.PAYMENT_WALLET_BSC || '',
      polygon: process.env.PAYMENT_WALLET_POLYGON || '',
      arbitrum: process.env.PAYMENT_WALLET_ARBITRUM || '',
    },
    // Supported payment tokens
    supportedTokens: ['USDC', 'USDT', 'ETH', 'BNB', 'MATIC'],
    // Minimum confirmations required
    confirmations: {
      ethereum: 12,
      bsc: 15,
      polygon: 128,
      arbitrum: 12,
    },
  },
  
  // ===================
  // Telegram Bot
  // ===================
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    enabled: !!process.env.TELEGRAM_BOT_TOKEN,
  },

  // ===================
  // Security
  // ===================
  security: {
    encryptionKey: process.env.ENCRYPTION_KEY || null,
    get encryptionEnabled() {
      return !!this.encryptionKey;
    },
  },
  
  // ===================
  // Email (SMTP)
  // ===================
  email: {
    host: process.env.EMAIL_HOST || '',
    port: parseInt(process.env.EMAIL_PORT, 10) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || '',
    from: process.env.EMAIL_FROM || 'noreply@arbotpro.com',
    enabled: !!(process.env.EMAIL_HOST && process.env.EMAIL_USER),
  },
  
  // ===================
  // External APIs
  // ===================
  apis: {
    coingecko: {
      baseUrl: 'https://api.coingecko.com/api/v3',
      apiKey: process.env.COINGECKO_API_KEY || '',
    },
    binance: {
      baseUrl: 'https://fapi.binance.com',
      spotUrl: 'https://api.binance.com',
    },
    bybit: {
      baseUrl: 'https://api.bybit.com',
    },
    dexscreener: {
      baseUrl: 'https://api.dexscreener.com/latest',
    },
    goplus: {
      baseUrl: 'https://api.gopluslabs.io/api/v1',
    },
  },
  
  // ===================
  // Rate Limiting
  // ===================
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60000,
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
    authMax: parseInt(process.env.RATE_LIMIT_AUTH_MAX, 10) || 10,
  },
  
  // ===================
  // Google OAuth
  // ===================
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
    enabled: !!process.env.GOOGLE_CLIENT_ID,
  },
  
  // ===================
  // Frontend URL
  // ===================
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  
  // ===================
  // Logging
  // ===================
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.NODE_ENV === 'production' ? 'json' : 'pretty',
  },
  
  // ===================
  // CORS
  // ===================
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  },
  
  // ===================
  // Existing Keys (from original .env)
  // ===================
  evmPrivateKey: process.env.EVM_PRIVATE_KEY || '',
  solanaPrivateKey: process.env.SOLANA_PRIVATE_KEY || '',
};

/**
 * Validate required configuration
 * @param {boolean} strict - If true, throw on missing required vars
 */
function validateConfig(strict = false) {
  const errors = [];
  const warnings = [];
  
  // Required in production
  const requiredProd = [
    { key: 'jwt.secret', value: config.jwt.secret, label: 'JWT_SECRET' },
  ];
  
  // Required always
  const requiredAlways = [];
  
  // Recommended
  const recommended = [
    { key: 'telegram.botToken', value: config.telegram.botToken, label: 'TELEGRAM_BOT_TOKEN' },
    { key: 'email.host', value: config.email.host, label: 'EMAIL_HOST' },
    { key: 'google.clientId', value: config.google.clientId, label: 'GOOGLE_CLIENT_ID' },
    { key: 'security.encryptionKey', value: config.security.encryptionKey, label: 'ENCRYPTION_KEY' },
  ];
  
  // Check required always
  for (const item of requiredAlways) {
    if (!item.value) {
      errors.push(`Missing required: ${item.label}`);
    }
  }
  
  // Check required in production
  if (config.isProduction) {
    for (const item of requiredProd) {
      if (!item.value) {
        errors.push(`Missing required (production): ${item.label}`);
      }
    }
  } else {
    for (const item of requiredProd) {
      if (!item.value) {
        warnings.push(`Missing (optional in dev): ${item.label}`);
      }
    }
  }
  
  // Check recommended
  for (const item of recommended) {
    if (!item.value) {
      warnings.push(`Missing recommended: ${item.label}`);
    }
  }
  
  // Log results
  if (warnings.length > 0) {
    console.warn('⚠️  Configuration warnings:');
    warnings.forEach(w => console.warn(`   - ${w}`));
  }
  
  if (errors.length > 0) {
    console.error('❌ Configuration errors:');
    errors.forEach(e => console.error(`   - ${e}`));
    
    if (strict || config.isProduction) {
      throw new Error(`Configuration validation failed: ${errors.join(', ')}`);
    }
  }
  
  // Log status (without secrets)
  console.log('📋 Configuration loaded:');
  console.log(`   Environment: ${config.env}`);
  console.log(`   Port: ${config.port}`);
  console.log(`   JWT: ${config.jwt.secret ? '✓ configured' : '✗ missing'}`);
  console.log(`   Telegram: ${config.telegram.enabled ? '✓ enabled' : '✗ disabled'}`);
  console.log(`   Email: ${config.email.enabled ? '✓ enabled' : '✗ disabled'}`);
  console.log(`   Rate Limit: ${config.rateLimit.max} req/${config.rateLimit.windowMs}ms`);
}

module.exports = {
  config,
  validateConfig,
};
