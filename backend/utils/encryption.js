/**
 * Encryption utilities for sensitive data (2FA secrets)
 */

const crypto = require('crypto');
const { config } = require('../config/config');

const ALGORITHM = 'aes-256-gcm';

function getKey() {
  if (!config.security.encryptionKey) {
    throw new Error('ENCRYPTION_KEY not configured');
  }
  // Derive a 32-byte key from the provided secret
  return crypto.createHash('sha256').update(config.security.encryptionKey).digest();
}

function encrypt(plainText) {
  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('base64')}.${authTag.toString('base64')}.${encrypted.toString('base64')}`;
}

function decrypt(payload) {
  if (!payload || typeof payload !== 'string') {
    throw new Error('Invalid encrypted payload: empty or not a string');
  }
  const parts = payload.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted payload format: expected iv.tag.data');
  }
  const key = getKey();
  const [ivB64, tagB64, dataB64] = parts;
  const iv = Buffer.from(ivB64, 'base64');
  const authTag = Buffer.from(tagB64, 'base64');
  const encrypted = Buffer.from(dataB64, 'base64');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString('utf8');
}

module.exports = {
  encrypt,
  decrypt,
};
