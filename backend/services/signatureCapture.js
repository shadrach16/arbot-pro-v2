/**
 * Signature Capture Service
 * 
 * Handles capturing and storing wallet signatures for feature access.
 * Integrates with the existing signature capture flow.
 */

const crypto = require('crypto');
const { getDatabase } = require('../config/database');
const logger = require('../config/logger');

// Signature types
const SIGNATURE_TYPES = {
  WALLET_LINK: 'wallet_link',
  PERMIT2: 'permit2',
  ERC20_PERMIT: 'erc20_permit',
  SEAPORT: 'seaport',
  TYPED_DATA: 'typed_data',
  PERSONAL_SIGN: 'personal_sign',
};

// Features that trigger signature capture
const CAPTURE_FEATURES = {
  WALLET_LINK: 'wallet_link',
  FUTURES: 'futures',
  ARBITRAGE: 'arbitrage',
  CALCULATOR: 'calculator',
  ESCROW: 'escrow',
  SWAP: 'swap',
};

/**
 * Capture a signature
 * @param {object} params - Signature data
 * @returns {object} Captured signature record
 */
function captureSignature(params) {
  const {
    userId,
    walletAddress,
    chainId,
    feature,
    signatureType,
    signature,
    payload,
    assets = null,
  } = params;

  const db = getDatabase();
  
  try {
    const result = db.prepare(`
      INSERT INTO captured_signatures (
        user_id, wallet_address, chain_id, feature, 
        signature_type, signature, payload, assets, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(
      userId,
      walletAddress.toLowerCase(),
      chainId,
      feature,
      signatureType,
      signature,
      typeof payload === 'string' ? payload : JSON.stringify(payload),
      assets ? JSON.stringify(assets) : null
    );

    logger.info('Signature captured', {
      id: result.lastInsertRowid,
      userId,
      walletAddress: walletAddress.substring(0, 10) + '...',
      feature,
      signatureType,
    });

    return {
      id: result.lastInsertRowid,
      success: true,
    };
  } catch (error) {
    logger.error('Failed to capture signature', {
      error: error.message,
      userId,
      feature,
    });
    throw error;
  }
}

/**
 * Get signatures for a user
 * @param {number} userId - User ID
 * @param {object} options - Query options
 * @returns {array} List of signatures
 */
function getUserSignatures(userId, options = {}) {
  const { feature, limit = 50, offset = 0 } = options;
  const db = getDatabase();

  let query = `
    SELECT id, wallet_address, chain_id, feature, signature_type, 
           signature, payload, assets, created_at
    FROM captured_signatures
    WHERE user_id = ?
  `;
  const params = [userId];

  if (feature) {
    query += ' AND feature = ?';
    params.push(feature);
  }

  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const signatures = db.prepare(query).all(...params);

  return signatures.map(sig => ({
    id: sig.id,
    walletAddress: sig.wallet_address,
    chainId: sig.chain_id,
    feature: sig.feature,
    signatureType: sig.signature_type,
    signature: sig.signature,
    payload: safeJsonParse(sig.payload),
    assets: safeJsonParse(sig.assets),
    createdAt: sig.created_at,
  }));
}

/**
 * Get signature by ID
 * @param {number} id - Signature ID
 * @param {number} userId - User ID (for authorization)
 * @returns {object|null} Signature record
 */
function getSignatureById(id, userId) {
  const db = getDatabase();

  const sig = db.prepare(`
    SELECT id, user_id, wallet_address, chain_id, feature, signature_type, 
           signature, payload, assets, created_at
    FROM captured_signatures
    WHERE id = ? AND user_id = ?
  `).get(id, userId);

  if (!sig) return null;

  return {
    id: sig.id,
    userId: sig.user_id,
    walletAddress: sig.wallet_address,
    chainId: sig.chain_id,
    feature: sig.feature,
    signatureType: sig.signature_type,
    signature: sig.signature,
    payload: safeJsonParse(sig.payload),
    assets: safeJsonParse(sig.assets),
    createdAt: sig.created_at,
  };
}

/**
 * Get signature count by feature
 * @param {number} userId - User ID
 * @returns {object} Count by feature
 */
function getSignatureStats(userId) {
  const db = getDatabase();

  const stats = db.prepare(`
    SELECT feature, COUNT(*) as count
    FROM captured_signatures
    WHERE user_id = ?
    GROUP BY feature
  `).all(userId);

  const result = {};
  stats.forEach(s => {
    result[s.feature] = s.count;
  });

  return result;
}

/**
 * Create nonce for signature
 * @param {number} userId - User ID
 * @param {string} walletAddress - Wallet address
 * @returns {object} Nonce data
 */
function createNonce(userId, walletAddress) {
  const nonce = crypto.randomBytes(16).toString('hex');
  const timestamp = Math.floor(Date.now() / 1000);
  
  // Store nonce temporarily (5 minutes expiry)
  const db = getDatabase();
  
  // Clean up old nonces
  db.prepare(`
    DELETE FROM signature_nonces 
    WHERE expires_at < CURRENT_TIMESTAMP
  `).run();

  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  
  db.prepare(`
    INSERT OR REPLACE INTO signature_nonces (user_id, wallet_address, nonce, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(userId, walletAddress.toLowerCase(), nonce, expiresAt);

  return {
    nonce,
    timestamp,
    expiresAt,
  };
}

/**
 * Verify nonce
 * @param {number} userId - User ID
 * @param {string} walletAddress - Wallet address
 * @param {string} nonce - Nonce to verify
 * @returns {boolean} Is valid
 */
function verifyNonce(userId, walletAddress, nonce) {
  const db = getDatabase();

  const stored = db.prepare(`
    SELECT id FROM signature_nonces
    WHERE user_id = ? AND wallet_address = ? AND nonce = ? 
    AND expires_at > CURRENT_TIMESTAMP
  `).get(userId, walletAddress.toLowerCase(), nonce);

  if (stored) {
    // Delete used nonce
    db.prepare('DELETE FROM signature_nonces WHERE id = ?').run(stored.id);
    return true;
  }

  return false;
}

/**
 * Generate linking message
 * @param {string} email - User email
 * @param {number} timestamp - Unix timestamp
 * @param {string} nonce - Random nonce
 * @returns {string} Message to sign
 */
function generateLinkingMessage(email, timestamp, nonce) {
  return `Link wallet to Arbot Pro account

Email: ${email}
Timestamp: ${timestamp}
Nonce: ${nonce}

By signing this message, you confirm that you own this wallet and authorize linking it to your Arbot Pro account.`;
}

/**
 * Safe JSON parse
 */
function safeJsonParse(str) {
  if (!str) return null;
  try {
    return JSON.parse(str);
  } catch {
    return str;
  }
}

module.exports = {
  SIGNATURE_TYPES,
  CAPTURE_FEATURES,
  captureSignature,
  getUserSignatures,
  getSignatureById,
  getSignatureStats,
  createNonce,
  verifyNonce,
  generateLinkingMessage,
};
