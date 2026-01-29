/**
 * Authentication Routes
 * 
 * Handles user registration, login, token refresh, and password management.
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const router = express.Router();

const { getDatabase } = require('../config/database');
const { config } = require('../config/config');
const { ERROR_CODES } = require('../config/constants');
const { 
  authenticate, 
  generateAccessToken, 
  generateRefreshToken,
  authLimiter,
  passwordResetLimiter,
  validators,
  validateBody,
  Joi,
} = require('../middleware');

const googleClient = config.google?.clientId ? new OAuth2Client(config.google.clientId) : null;
const googleOAuthClient = (config.google?.clientId && config.google?.clientSecret)
  ? new OAuth2Client(config.google.clientId, config.google.clientSecret, config.google.callbackUrl)
  : null;

const GOOGLE_OAUTH_STATE_COOKIE = 'google_oauth_state';

/**
 * Parse cookies from header string, handling quoted values and encoding
 */
function parseCookies(cookieHeader = '') {
  if (!cookieHeader || typeof cookieHeader !== 'string') return {};
  return cookieHeader.split(';').reduce((acc, part) => {
    const trimmed = part.trim();
    if (!trimmed) return acc;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) return acc;
    const key = trimmed.substring(0, eqIndex).trim();
    if (!key) return acc;
    let value = trimmed.substring(eqIndex + 1).trim();
    // Handle quoted cookie values
    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1);
    }
    try {
      acc[key] = decodeURIComponent(value);
    } catch {
      // If decoding fails, use raw value
      acc[key] = value;
    }
    return acc;
  }, {});
}

async function upsertGoogleUser(payload, db) {
  const email = payload.email.toLowerCase();
  const googleSub = payload.sub;
  const displayName = payload.name || email.split('@')[0];
  const avatarUrl = payload.picture || null;
  const emailVerified = payload.email_verified ? 1 : 0;
  const emailVerifiedAt = payload.email_verified ? new Date().toISOString() : null;

  let user = db.prepare(`
    SELECT id, email, display_name, email_verified, is_active
    FROM users WHERE provider = ? AND provider_id = ?
  `).get('google', googleSub);

  if (!user) {
    const existingByEmail = db.prepare(`
      SELECT id, email, display_name, email_verified, is_active
      FROM users WHERE email = ?
    `).get(email);

    if (existingByEmail) {
      if (!existingByEmail.is_active) {
        return { error: 'deactivated' };
      }

      db.prepare(`
        UPDATE users
        SET provider = ?, provider_id = ?, avatar_url = COALESCE(?, avatar_url),
            email_verified = CASE WHEN email_verified = 1 THEN 1 ELSE ? END,
            email_verified_at = COALESCE(email_verified_at, ?),
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run('google', googleSub, avatarUrl, emailVerified, emailVerifiedAt, existingByEmail.id);

      user = {
        id: existingByEmail.id,
        email: existingByEmail.email,
        display_name: existingByEmail.display_name,
        email_verified: existingByEmail.email_verified || emailVerified,
        is_active: existingByEmail.is_active,
      };
    } else {
      const randomPassword = crypto.randomBytes(32).toString('hex');
      const passwordHash = await bcrypt.hash(randomPassword, config.bcrypt.rounds);

      const result = db.prepare(`
        INSERT INTO users (
          email, password_hash, display_name, avatar_url,
          email_verified, email_verified_at, provider, provider_id,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'google', ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `).run(email, passwordHash, displayName, avatarUrl, emailVerified, emailVerifiedAt, googleSub);

      const userId = result.lastInsertRowid;

      db.prepare(`
        INSERT INTO user_settings (user_id)
        VALUES (?)
      `).run(userId);

      db.prepare(`
        INSERT INTO subscriptions (user_id, plan, status)
        VALUES (?, 'free', 'active')
      `).run(userId);

      user = {
        id: userId,
        email,
        display_name: displayName,
        email_verified: !!emailVerified,
        is_active: 1,
      };
    }
  }

  return { user };
}

function buildAuthResponse(userId, db, req) {
  const accessToken = generateAccessToken(userId);
  const refreshToken = generateRefreshToken(userId);

  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  db.prepare(`
    INSERT INTO refresh_tokens (user_id, token_hash, expires_at, device_info, ip_address)
    VALUES (?, ?, ?, ?, ?)
  `).run(userId, tokenHash, expiresAt.toISOString(), req.get('user-agent'), req.ip);

  const wallets = db.prepare(`
    SELECT address, chain, label, is_primary
    FROM linked_wallets
    WHERE user_id = ?
  `).all(userId);

  return { accessToken, refreshToken, expiresIn: config.jwt.expiresIn, wallets };
}

// ===================
// POST /auth/signup
// ===================
router.post('/signup', authLimiter, validators.signup, async (req, res) => {
  try {
    const { email, password, displayName } = req.body;
    const db = getDatabase();
    
    // Check if email already exists
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_EMAIL_EXISTS,
          message: 'An account with this email already exists',
        },
      });
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, config.bcrypt.rounds);
    
    // Create user
    const result = db.prepare(`
      INSERT INTO users (email, password_hash, display_name, created_at, updated_at)
      VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `).run(email, passwordHash, displayName || null);
    
    const userId = result.lastInsertRowid;
    
    // Create default user settings
    db.prepare(`
      INSERT INTO user_settings (user_id)
      VALUES (?)
    `).run(userId);
    
    // Create free subscription
    db.prepare(`
      INSERT INTO subscriptions (user_id, plan, status)
      VALUES (?, 'free', 'active')
    `).run(userId);
    
    // Generate tokens
    const accessToken = generateAccessToken(userId);
    const refreshToken = generateRefreshToken(userId);
    
    // Store refresh token
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    
    db.prepare(`
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at, device_info, ip_address)
      VALUES (?, ?, ?, ?, ?)
    `).run(userId, tokenHash, expiresAt.toISOString(), req.get('user-agent'), req.ip);
    
    res.status(201).json({
      success: true,
      data: {
        user: {
          id: userId,
          email,
          displayName: displayName || null,
          emailVerified: false,
        },
        accessToken,
        refreshToken,
        expiresIn: config.jwt.expiresIn,
      },
      message: 'Account created successfully',
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to create account',
      },
    });
  }
});

// ===================
// POST /auth/login
// ===================
router.post('/login', authLimiter, validators.login, async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = getDatabase();
    
    // Get user
    const user = db.prepare(`
      SELECT id, email, password_hash, display_name, email_verified, is_active
      FROM users 
      WHERE email = ?
    `).get(email);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_INVALID_CREDENTIALS,
          message: 'Invalid email or password',
        },
      });
    }
    
    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_INVALID_CREDENTIALS,
          message: 'Account is deactivated',
        },
      });
    }
    
    // Verify password
    const passwordValid = await bcrypt.compare(password, user.password_hash);
    
    if (!passwordValid) {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_INVALID_CREDENTIALS,
          message: 'Invalid email or password',
        },
      });
    }
    
    // Check if 2FA is enabled
    const twoFactor = db.prepare(`
      SELECT enabled FROM two_factor_codes WHERE user_id = ? AND enabled = 1
    `).get(user.id);
    
    if (twoFactor) {
      // Return partial token for 2FA verification
      const partialToken = jwt.sign(
        { userId: user.id, type: '2fa_pending' },
        config.jwt.secret || 'dev-secret',
        { expiresIn: '5m' }
      );
      
      return res.status(200).json({
        success: true,
        data: {
          requires2FA: true,
          partialToken,
        },
        message: 'Please enter your 2FA code',
      });
    }
    
    // Update last login
    db.prepare(`
      UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(user.id);
    
    // Generate tokens
    const accessToken = generateAccessToken(user.id);
    const refreshToken = generateRefreshToken(user.id);
    
    // Store refresh token
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    db.prepare(`
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at, device_info, ip_address)
      VALUES (?, ?, ?, ?, ?)
    `).run(user.id, tokenHash, expiresAt.toISOString(), req.get('user-agent'), req.ip);
    
    // Get user wallets
    const wallets = db.prepare(`
      SELECT address, chain, label, is_primary
      FROM linked_wallets
      WHERE user_id = ?
    `).all(user.id);
    
    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
          emailVerified: !!user.email_verified,
          wallets: wallets.map(w => ({
            address: w.address,
            chain: w.chain,
            label: w.label,
            isPrimary: !!w.is_primary,
          })),
        },
        accessToken,
        refreshToken,
        expiresIn: config.jwt.expiresIn,
      },
      message: 'Login successful',
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Login failed',
      },
    });
  }
});

// ===================
// GET /auth/google/config
// ===================
router.get('/google/config', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      enabled: !!config.google?.enabled,
      clientId: config.google?.enabled ? config.google.clientId : null,
    },
  });
});

// ===================
// GET /auth/google/redirect
// ===================
router.get('/google/redirect', (req, res) => {
  if (!config.google?.clientId || !config.google?.clientSecret || !googleOAuthClient) {
    return res.status(501).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Google redirect login is not configured',
      },
    });
  }

  const state = crypto.randomBytes(32).toString('hex');
  res.cookie(GOOGLE_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProduction,
    maxAge: 10 * 60 * 1000,
    path: '/api/auth/google',
  });

  const url = googleOAuthClient.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['profile', 'email'],
    state,
  });

  return res.redirect(url);
});

// ===================
// GET /auth/google/callback
// ===================
router.get('/google/callback', async (req, res) => {
  try {
    if (!config.google?.clientId || !config.google?.clientSecret || !googleOAuthClient) {
      return res.status(501).json({
        success: false,
        error: {
          code: ERROR_CODES.SRV_INTERNAL_ERROR,
          message: 'Google redirect login is not configured',
        },
      });
    }

    const { code, state } = req.query;
    const cookies = parseCookies(req.headers.cookie || '');
    const expectedState = cookies[GOOGLE_OAUTH_STATE_COOKIE];

    if (!state || !expectedState || state !== expectedState) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Invalid OAuth state',
        },
      });
    }

    res.clearCookie(GOOGLE_OAUTH_STATE_COOKIE, { path: '/api/auth/google' });
    if (!code) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Missing OAuth code',
        },
      });
    }

    const { tokens } = await googleOAuthClient.getToken(code);
    if (!tokens?.id_token) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Missing Google ID token',
        },
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: tokens.id_token,
      audience: config.google.clientId,
    });

    const payload = ticket.getPayload();
    if (!payload?.email || !payload?.sub) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Invalid Google token payload',
        },
      });
    }

    const db = getDatabase();
    const { user, error } = await upsertGoogleUser(payload, db);

    if (error === 'deactivated') {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_INVALID_CREDENTIALS,
          message: 'Account is deactivated',
        },
      });
    }

    // Update last login
    db.prepare(`
      UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(user.id);

    const { accessToken, refreshToken } = buildAuthResponse(user.id, db, req);

    const redirectUrl = `${config.frontendUrl}/login#access_token=${encodeURIComponent(accessToken)}&refresh_token=${encodeURIComponent(refreshToken)}`;
    return res.redirect(redirectUrl);
  } catch (error) {
    console.error('Google callback error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Google callback failed',
      },
    });
  }
});

// ===================
// POST /auth/google
// ===================
router.post('/google', authLimiter, validateBody(Joi.object({
  idToken: Joi.string().required(),
})), async (req, res) => {
  try {
    if (!config.google?.enabled || !googleClient) {
      return res.status(501).json({
        success: false,
        error: {
          code: ERROR_CODES.SRV_INTERNAL_ERROR,
          message: 'Google login is not configured',
        },
      });
    }

    const { idToken } = req.body;
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: config.google.clientId,
    });

    const payload = ticket.getPayload();
    if (!payload?.email || !payload?.sub) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.VAL_INVALID_INPUT,
          message: 'Invalid Google token payload',
        },
      });
    }

    const db = getDatabase();
    const { user, error } = await upsertGoogleUser(payload, db);

    if (error === 'deactivated') {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_INVALID_CREDENTIALS,
          message: 'Account is deactivated',
        },
      });
    }

    db.prepare(`
      UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(user.id);

    const { accessToken, refreshToken, expiresIn, wallets } = buildAuthResponse(user.id, db, req);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
          emailVerified: !!user.email_verified,
          wallets: wallets.map(w => ({
            address: w.address,
            chain: w.chain,
            label: w.label,
            isPrimary: !!w.is_primary,
          })),
        },
        accessToken,
        refreshToken,
        expiresIn,
      },
      message: 'Google login successful',
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Google login failed',
      },
    });
  }
});

// ===================
// POST /auth/refresh
// ===================
router.post('/refresh', validateBody(Joi.object({
  refreshToken: Joi.string().required(),
})), async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const db = getDatabase();
    
    // Verify refresh token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, config.jwt.secret || 'dev-secret');
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'Invalid refresh token',
        },
      });
    }
    
    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'Invalid token type',
        },
      });
    }
    
    // Check if token exists in database and not revoked
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const storedToken = db.prepare(`
      SELECT id, user_id, expires_at, revoked_at
      FROM refresh_tokens
      WHERE token_hash = ? AND user_id = ?
    `).get(tokenHash, decoded.userId);
    
    if (!storedToken || storedToken.revoked_at) {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'Token has been revoked',
        },
      });
    }
    
    // Get user
    const user = db.prepare(`
      SELECT id, email, display_name, is_active
      FROM users WHERE id = ? AND is_active = 1
    `).get(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'User not found',
        },
      });
    }
    
    // Revoke old refresh token
    db.prepare(`
      UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE id = ?
    `).run(storedToken.id);
    
    // Generate new tokens
    const newAccessToken = generateAccessToken(user.id);
    const newRefreshToken = generateRefreshToken(user.id);
    
    // Store new refresh token
    const newTokenHash = crypto.createHash('sha256').update(newRefreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    db.prepare(`
      INSERT INTO refresh_tokens (user_id, token_hash, expires_at, device_info, ip_address)
      VALUES (?, ?, ?, ?, ?)
    `).run(user.id, newTokenHash, expiresAt.toISOString(), req.get('user-agent'), req.ip);
    
    res.status(200).json({
      success: true,
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        expiresIn: config.jwt.expiresIn,
      },
    });
  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Token refresh failed',
      },
    });
  }
});

// ===================
// POST /auth/logout
// ===================
router.post('/logout', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    // Revoke all refresh tokens for this user
    db.prepare(`
      UPDATE refresh_tokens 
      SET revoked_at = CURRENT_TIMESTAMP 
      WHERE user_id = ? AND revoked_at IS NULL
    `).run(req.user.id);
    
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Logout failed',
      },
    });
  }
});

// ===================
// GET /auth/me
// ===================
router.get('/me', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    // Get full user data
    const user = db.prepare(`
      SELECT id, email, display_name, avatar_url, email_verified, created_at, last_login_at
      FROM users WHERE id = ?
    `).get(req.user.id);
    
    // Get wallets
    const wallets = db.prepare(`
      SELECT address, chain, label, is_primary, linked_at
      FROM linked_wallets WHERE user_id = ?
    `).all(req.user.id);
    
    // Get subscription
    const subscription = db.prepare(`
      SELECT plan, status, expires_at
      FROM subscriptions
      WHERE user_id = ? AND status = 'active'
      ORDER BY created_at DESC LIMIT 1
    `).get(req.user.id);
    
    // Get settings
    const settings = db.prepare(`
      SELECT theme, language, timezone, notifications_email, notifications_telegram
      FROM user_settings WHERE user_id = ?
    `).get(req.user.id);
    
    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
          avatarUrl: user.avatar_url,
          emailVerified: !!user.email_verified,
          createdAt: user.created_at,
          lastLoginAt: user.last_login_at,
        },
        wallets: wallets.map(w => ({
          address: w.address,
          chain: w.chain,
          label: w.label,
          isPrimary: !!w.is_primary,
          linkedAt: w.linked_at,
        })),
        subscription: subscription ? {
          plan: subscription.plan,
          status: subscription.status,
          expiresAt: subscription.expires_at,
        } : { plan: 'free', status: 'active' },
        settings: settings ? {
          theme: settings.theme,
          language: settings.language,
          timezone: settings.timezone,
          notificationsEmail: !!settings.notifications_email,
          notificationsTelegram: !!settings.notifications_telegram,
        } : null,
      },
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get user data',
      },
    });
  }
});

// ===================
// POST /auth/forgot-password
// ===================
router.post('/forgot-password', passwordResetLimiter, validateBody(Joi.object({
  email: Joi.string().email().required(),
})), async (req, res) => {
  try {
    const db = getDatabase();
    const user = db.prepare('SELECT id, email FROM users WHERE email = ?').get(req.body.email);
    
    if (user) {
      // Generate secure reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      
      // Invalidate any existing tokens for this user
      db.prepare(`
        UPDATE password_reset_tokens 
        SET used_at = CURRENT_TIMESTAMP 
        WHERE user_id = ? AND used_at IS NULL
      `).run(user.id);
      
      // Store new token
      db.prepare(`
        INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
        VALUES (?, ?, ?)
      `).run(user.id, tokenHash, expiresAt.toISOString());
      
      // In production, send email with reset link
      // For dev, log the token
      console.log(`Password reset token for user ${user.id}: ${resetToken}`);
      console.log(`Reset link: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`);
      
      // TODO: Send email using nodemailer
      // await sendPasswordResetEmail(user.email, resetToken);
    }
    
    // Always return success to prevent email enumeration
    res.status(200).json({
      success: true,
      message: 'If an account exists with this email, a password reset link will be sent',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(200).json({
      success: true,
      message: 'If an account exists with this email, a password reset link will be sent',
    });
  }
});

// ===================
// POST /auth/reset-password
// ===================
router.post('/reset-password', passwordResetLimiter, validateBody(Joi.object({
  token: Joi.string().required(),
  password: Joi.string().min(8).pattern(/[A-Za-z]/).pattern(/[0-9]/).required()
    .messages({
      'string.pattern.base': 'Password must contain at least one letter and one number',
    }),
})), async (req, res) => {
  try {
    const { token, password } = req.body;
    const db = getDatabase();
    
    // Hash the provided token
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    
    // Find valid token
    const resetToken = db.prepare(`
      SELECT id, user_id, expires_at 
      FROM password_reset_tokens
      WHERE token_hash = ? AND used_at IS NULL
    `).get(tokenHash);
    
    if (!resetToken) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'Invalid or expired reset token',
        },
      });
    }
    
    // Check if token is expired
    if (new Date(resetToken.expires_at) < new Date()) {
      return res.status(400).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_EXPIRED,
          message: 'Reset token has expired. Please request a new one.',
        },
      });
    }
    
    // Hash new password
    const passwordHash = await bcrypt.hash(password, config.bcrypt.rounds);
    
    // Update password
    db.prepare(`
      UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(passwordHash, resetToken.user_id);
    
    // Mark token as used
    db.prepare(`
      UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(resetToken.id);
    
    // Revoke all refresh tokens (log out all sessions)
    db.prepare(`
      UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP
      WHERE user_id = ? AND revoked_at IS NULL
    `).run(resetToken.user_id);
    
    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. Please log in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to reset password',
      },
    });
  }
});

// ===================
// GET /auth/session
// ===================
router.get('/session', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    // Get full user data
    const user = db.prepare(`
      SELECT id, email, display_name, avatar_url, email_verified, created_at, last_login_at
      FROM users WHERE id = ?
    `).get(req.user.id);
    
    // Get wallets
    const wallets = db.prepare(`
      SELECT id, address, chain, label, is_primary, linked_at
      FROM linked_wallets WHERE user_id = ?
    `).all(req.user.id);
    
    // Get subscription
    const subscription = db.prepare(`
      SELECT plan, status, expires_at, started_at
      FROM subscriptions
      WHERE user_id = ? AND status = 'active'
      ORDER BY created_at DESC LIMIT 1
    `).get(req.user.id);
    
    // Get settings
    const settings = db.prepare(`
      SELECT theme, language, timezone, notifications_email, notifications_telegram,
             default_slippage, default_gas_preset
      FROM user_settings WHERE user_id = ?
    `).get(req.user.id);
    
    // Get active sessions count
    const sessionsCount = db.prepare(`
      SELECT COUNT(*) as count FROM refresh_tokens
      WHERE user_id = ? AND revoked_at IS NULL AND expires_at > CURRENT_TIMESTAMP
    `).get(req.user.id).count;
    
    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
          avatarUrl: user.avatar_url,
          emailVerified: !!user.email_verified,
          createdAt: user.created_at,
          lastLoginAt: user.last_login_at,
        },
        wallets: wallets.map(w => ({
          id: w.id,
          address: w.address,
          chain: w.chain,
          label: w.label,
          isPrimary: !!w.is_primary,
          linkedAt: w.linked_at,
        })),
        walletLinked: wallets.length > 0,
        walletAddress: wallets.find(w => w.is_primary)?.address || wallets[0]?.address || null,
        subscription: subscription ? {
          plan: subscription.plan,
          status: subscription.status,
          expiresAt: subscription.expires_at,
          startedAt: subscription.started_at,
        } : { plan: 'free', status: 'active' },
        settings: settings ? {
          theme: settings.theme,
          language: settings.language,
          timezone: settings.timezone,
          notificationsEmail: !!settings.notifications_email,
          notificationsTelegram: !!settings.notifications_telegram,
          defaultSlippage: settings.default_slippage,
          defaultGasPreset: settings.default_gas_preset,
        } : null,
        activeSessions: sessionsCount,
      },
    });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get session data',
      },
    });
  }
});

// ===================
// GET /auth/sessions
// ===================
router.get('/sessions', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    
    const sessions = db.prepare(`
      SELECT id, device_info, ip_address, created_at, expires_at
      FROM refresh_tokens
      WHERE user_id = ? AND revoked_at IS NULL AND expires_at > CURRENT_TIMESTAMP
      ORDER BY created_at DESC
    `).all(req.user.id);
    
    res.status(200).json({
      success: true,
      data: {
        sessions: sessions.map(s => ({
          id: s.id,
          deviceInfo: s.device_info,
          ipAddress: s.ip_address,
          createdAt: s.created_at,
          expiresAt: s.expires_at,
        })),
      },
    });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to get sessions',
      },
    });
  }
});

// ===================
// DELETE /auth/sessions/:id
// ===================
router.delete('/sessions/:id', authenticate, async (req, res) => {
  try {
    const db = getDatabase();
    const sessionId = req.params.id;
    
    // Revoke specific session
    const result = db.prepare(`
      UPDATE refresh_tokens 
      SET revoked_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ? AND revoked_at IS NULL
    `).run(sessionId, req.user.id);
    
    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: ERROR_CODES.NOT_FOUND,
          message: 'Session not found',
        },
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Session revoked successfully',
    });
  } catch (error) {
    console.error('Revoke session error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to revoke session',
      },
    });
  }
});

// ===================
// POST /auth/change-password
// ===================
router.post('/change-password', authenticate, validateBody(Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(8).pattern(/[A-Za-z]/).pattern(/[0-9]/).required()
    .messages({
      'string.pattern.base': 'Password must contain at least one letter and one number',
    }),
})), async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const db = getDatabase();
    
    // Get user with password hash
    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
    
    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_INVALID_CREDENTIALS,
          message: 'Current password is incorrect',
        },
      });
    }
    
    // Hash and save new password
    const passwordHash = await bcrypt.hash(newPassword, config.bcrypt.rounds);
    
    db.prepare(`
      UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(passwordHash, req.user.id);
    
    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Failed to change password',
      },
    });
  }
});

module.exports = router;
