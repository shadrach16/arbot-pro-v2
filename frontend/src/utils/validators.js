/**
 * Validators Utility
 * 
 * Common validation functions for the application.
 */

/**
 * Validate email format
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 */
export function validatePassword(password) {
  const errors = [];
  
  if (!password || password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    strength: getPasswordStrength(password),
  };
}

/**
 * Get password strength score
 */
export function getPasswordStrength(password) {
  if (!password) return 0;
  
  let score = 0;
  
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  
  return Math.min(score, 5); // Max 5
}

/**
 * Validate EVM wallet address
 */
export function isValidEvmAddress(address) {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Validate Solana wallet address
 */
export function isValidSolanaAddress(address) {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
}

/**
 * Validate wallet address (any chain)
 */
export function isValidWalletAddress(address) {
  return isValidEvmAddress(address) || isValidSolanaAddress(address);
}

/**
 * Validate token amount
 */
export function isValidAmount(amount, options = {}) {
  const { min = 0, max = Infinity, decimals = 18 } = options;
  
  if (amount === null || amount === undefined || amount === '') return false;
  
  const num = Number(amount);
  
  if (isNaN(num)) return false;
  if (num < min) return false;
  if (num > max) return false;
  
  // Check decimals
  const parts = String(amount).split('.');
  if (parts[1] && parts[1].length > decimals) return false;
  
  return true;
}

/**
 * Validate URL format
 */
export function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate display name
 */
export function validateDisplayName(name) {
  const errors = [];
  
  if (!name || name.trim().length === 0) {
    errors.push('Display name is required');
  } else {
    if (name.length < 2) {
      errors.push('Display name must be at least 2 characters');
    }
    if (name.length > 50) {
      errors.push('Display name must be less than 50 characters');
    }
    if (!/^[a-zA-Z0-9_\s-]+$/.test(name)) {
      errors.push('Display name can only contain letters, numbers, spaces, underscores, and hyphens');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}
