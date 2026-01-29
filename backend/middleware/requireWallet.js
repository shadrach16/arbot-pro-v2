/**
 * Wallet Requirement Middleware
 * 
 * Ensures user has a connected wallet before accessing certain routes.
 */

const { getDatabase } = require('../config/database');
const { ERROR_CODES } = require('../config/constants');

/**
 * Require at least one linked wallet
 */
function requireWallet(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_TOKEN_INVALID,
          message: 'Authentication required',
        },
      });
    }
    
    const db = getDatabase();
    const wallet = db.prepare(`
      SELECT id, address, chain 
      FROM linked_wallets 
      WHERE user_id = ?
      LIMIT 1
    `).get(req.user.id);
    
    if (!wallet) {
      return res.status(403).json({
        success: false,
        error: {
          code: ERROR_CODES.AUTH_WALLET_NOT_LINKED,
          message: 'Please connect a wallet to access this feature',
          requiresWallet: true,
        },
      });
    }
    
    // Attach wallet info to request
    req.wallet = {
      id: wallet.id,
      address: wallet.address,
      chain: wallet.chain,
    };
    
    next();
  } catch (error) {
    console.error('Wallet middleware error:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: ERROR_CODES.SRV_INTERNAL_ERROR,
        message: 'Error checking wallet status',
      },
    });
  }
}

/**
 * Require wallet on specific chain
 * @param {string[]} chains - Required chain(s)
 */
function requireWalletOnChain(chains) {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: {
            code: ERROR_CODES.AUTH_TOKEN_INVALID,
            message: 'Authentication required',
          },
        });
      }
      
      const db = getDatabase();
      const chainList = Array.isArray(chains) ? chains : [chains];
      const placeholders = chainList.map(() => '?').join(', ');
      
      const wallet = db.prepare(`
        SELECT id, address, chain 
        FROM linked_wallets 
        WHERE user_id = ? AND chain IN (${placeholders})
        LIMIT 1
      `).get(req.user.id, ...chainList);
      
      if (!wallet) {
        return res.status(403).json({
          success: false,
          error: {
            code: ERROR_CODES.AUTH_WALLET_NOT_LINKED,
            message: `Please connect a wallet on ${chainList.join(' or ')} to access this feature`,
            requiresWallet: true,
            requiredChains: chainList,
          },
        });
      }
      
      req.wallet = {
        id: wallet.id,
        address: wallet.address,
        chain: wallet.chain,
      };
      
      next();
    } catch (error) {
      console.error('Chain wallet middleware error:', error);
      return res.status(500).json({
        success: false,
        error: {
          code: ERROR_CODES.SRV_INTERNAL_ERROR,
          message: 'Error checking wallet status',
        },
      });
    }
  };
}

/**
 * Get all user wallets and attach to request
 */
function loadUserWallets(req, res, next) {
  try {
    if (!req.user) {
      req.wallets = [];
      return next();
    }
    
    const db = getDatabase();
    const wallets = db.prepare(`
      SELECT id, address, chain, label, is_primary, linked_at
      FROM linked_wallets 
      WHERE user_id = ?
      ORDER BY is_primary DESC, linked_at DESC
    `).all(req.user.id);
    
    req.wallets = wallets.map(w => ({
      id: w.id,
      address: w.address,
      chain: w.chain,
      label: w.label,
      isPrimary: !!w.is_primary,
      linkedAt: w.linked_at,
    }));
    
    next();
  } catch (error) {
    console.error('Load wallets middleware error:', error);
    req.wallets = [];
    next();
  }
}

module.exports = {
  requireWallet,
  requireWalletOnChain,
  loadUserWallets,
};
