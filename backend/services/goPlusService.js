/**
 * GoPlus Security Service
 * 
 * Checks token contracts for honeypots, hidden fees, and security risks.
 * Uses GoPlus Security API (Free tier: ~100 calls/day)
 */

const axios = require('axios');
const { exchanges } = require('../config/exchanges');

// In-memory cache
const cache = {
  security: new Map(),    // chainId:address -> { data, timestamp }
  pending: new Map(),     // Deduplicate concurrent requests
};

const CACHE_TTL = {
  SECURITY: 3600000,      // 1 hour for security data
  PENDING: 10000,         // 10 seconds for pending requests
};

const BASE_URL = exchanges.goplus.baseUrl;

// Chain ID mapping for GoPlus
const CHAIN_IDS = {
  ethereum: '1',
  eth: '1',
  bsc: '56',
  bnb: '56',
  polygon: '137',
  matic: '137',
  arbitrum: '42161',
  arb: '42161',
  optimism: '10',
  op: '10',
  avalanche: '43114',
  avax: '43114',
  base: '8453',
  fantom: '250',
  cronos: '25',
  gnosis: '100',
  solana: 'solana', // Special handling
};

/**
 * Get GoPlus chain ID from chain name
 * @param {string} chain - Chain name
 * @returns {string|null} GoPlus chain ID
 */
function getGoPlusChainId(chain) {
  return CHAIN_IDS[chain?.toLowerCase()] || exchanges.goplus.chainIds[chain] || null;
}

/**
 * Check token security
 * @param {string} address - Token contract address
 * @param {string} chain - Chain name or ID
 * @returns {Promise<object|null>} Security data
 */
async function checkTokenSecurity(address, chain) {
  const chainId = getGoPlusChainId(chain);
  if (!chainId) {
    console.error(`[GoPlus] Unsupported chain: ${chain}`);
    return null;
  }

  const cacheKey = `${chainId}:${address.toLowerCase()}`;
  
  // Check cache
  const cached = cache.security.get(cacheKey);
  if (cached && (Date.now() - cached.timestamp) < CACHE_TTL.SECURITY) {
    return cached.data;
  }

  // Check if request is already pending
  if (cache.pending.has(cacheKey)) {
    return cache.pending.get(cacheKey);
  }

  // Create pending promise
  const pendingPromise = fetchSecurityData(chainId, address, cacheKey);
  cache.pending.set(cacheKey, pendingPromise);

  try {
    const result = await pendingPromise;
    return result;
  } finally {
    // Clean up pending after a delay
    setTimeout(() => cache.pending.delete(cacheKey), CACHE_TTL.PENDING);
  }
}

/**
 * Fetch security data from GoPlus API
 */
async function fetchSecurityData(chainId, address, cacheKey) {
  try {
    const response = await axios.get(`${BASE_URL}/token_security/${chainId}`, {
      params: { contract_addresses: address },
      timeout: 15000,
    });

    if (response.data?.code !== 1) {
      console.error('[GoPlus] API error:', response.data?.message);
      return null;
    }

    const data = response.data.result[address.toLowerCase()];
    if (!data) {
      // Token not found, cache null result
      cache.security.set(cacheKey, { data: null, timestamp: Date.now() });
      return null;
    }

    // Transform and calculate security score
    const securityData = transformSecurityData(data);

    // Cache result
    cache.security.set(cacheKey, {
      data: securityData,
      timestamp: Date.now(),
    });

    return securityData;
  } catch (error) {
    console.error('[GoPlus] checkTokenSecurity error:', error.message);
    
    // Return cached data if available, even if stale
    const cached = cache.security.get(cacheKey);
    if (cached) return cached.data;
    
    return null;
  }
}

/**
 * Transform raw GoPlus data to normalized format
 */
function transformSecurityData(data) {
  const issues = [];
  let score = 100;

  // Check each security risk
  const checks = {
    isHoneypot: data.is_honeypot === '1',
    isOpenSource: data.is_open_source === '1',
    isProxy: data.is_proxy === '1',
    isMintable: data.is_mintable === '1',
    canTakeBackOwnership: data.can_take_back_ownership === '1',
    ownerChangeBalance: data.owner_change_balance === '1',
    hiddenOwner: data.hidden_owner === '1',
    selfDestruct: data.selfdestruct === '1',
    externalCall: data.external_call === '1',
    isBlacklisted: data.is_blacklisted === '1',
    isWhitelisted: data.is_whitelisted === '1',
    isAntiWhale: data.is_anti_whale === '1',
    antiWhaleModifiable: data.anti_whale_modifiable === '1',
    tradingCooldown: data.trading_cooldown === '1',
    personalSlippageModifiable: data.personal_slippage_modifiable === '1',
    cannotBuy: data.cannot_buy === '1',
    cannotSellAll: data.cannot_sell_all === '1',
  };

  // Calculate score deductions
  if (checks.isHoneypot) { score -= 100; issues.push('honeypot'); }
  if (checks.isBlacklisted) { score -= 30; issues.push('blacklisted'); }
  if (checks.hiddenOwner) { score -= 20; issues.push('hidden_owner'); }
  if (checks.canTakeBackOwnership) { score -= 20; issues.push('ownership_risk'); }
  if (checks.ownerChangeBalance) { score -= 25; issues.push('balance_modifiable'); }
  if (checks.selfDestruct) { score -= 20; issues.push('selfdestruct'); }
  if (!checks.isOpenSource) { score -= 10; issues.push('not_open_source'); }
  if (checks.isProxy) { score -= 5; issues.push('proxy_contract'); }
  if (checks.isMintable) { score -= 15; issues.push('mintable'); }
  if (checks.externalCall) { score -= 10; issues.push('external_call'); }
  if (checks.cannotBuy) { score -= 50; issues.push('cannot_buy'); }
  if (checks.cannotSellAll) { score -= 30; issues.push('cannot_sell_all'); }
  if (checks.tradingCooldown) { score -= 5; issues.push('trading_cooldown'); }

  // Tax analysis
  const buyTax = parseFloat(data.buy_tax || 0) * 100;
  const sellTax = parseFloat(data.sell_tax || 0) * 100;

  if (buyTax > 10) { score -= 15; issues.push('high_buy_tax'); }
  if (sellTax > 10) { score -= 15; issues.push('high_sell_tax'); }
  if (buyTax > 50 || sellTax > 50) { score -= 30; issues.push('extreme_tax'); }

  // Determine risk level
  let riskLevel;
  if (score >= 80) riskLevel = 'safe';
  else if (score >= 60) riskLevel = 'low_risk';
  else if (score >= 40) riskLevel = 'medium_risk';
  else if (score >= 20) riskLevel = 'high_risk';
  else riskLevel = 'danger';

  return {
    // Security score
    score: Math.max(0, score),
    riskLevel,
    issues,
    isSafe: score >= 70 && !checks.isHoneypot,

    // Core checks
    isHoneypot: checks.isHoneypot,
    isOpenSource: checks.isOpenSource,
    isProxy: checks.isProxy,
    isMintable: checks.isMintable,

    // Owner privileges
    canTakeBackOwnership: checks.canTakeBackOwnership,
    ownerChangeBalance: checks.ownerChangeBalance,
    hiddenOwner: checks.hiddenOwner,
    selfDestruct: checks.selfDestruct,

    // Trading restrictions
    cannotBuy: checks.cannotBuy,
    cannotSellAll: checks.cannotSellAll,
    tradingCooldown: checks.tradingCooldown,
    isAntiWhale: checks.isAntiWhale,
    isBlacklisted: checks.isBlacklisted,
    isWhitelisted: checks.isWhitelisted,

    // Taxes
    buyTax,
    sellTax,
    totalTax: buyTax + sellTax,

    // Token info
    tokenName: data.token_name,
    tokenSymbol: data.token_symbol,
    totalSupply: data.total_supply,
    holderCount: parseInt(data.holder_count || 0),
    ownerAddress: data.owner_address,
    creatorAddress: data.creator_address,
    lpHolderCount: parseInt(data.lp_holder_count || 0),
    lpTotalSupply: data.lp_total_supply,

    // DEX info
    dexInfo: data.dex?.map(d => ({
      name: d.name,
      liquidity: parseFloat(d.liquidity || 0),
      pair: d.pair,
    })) || [],

    // Holders analysis
    topHolders: data.holders?.slice(0, 10).map(h => ({
      address: h.address,
      balance: h.balance,
      percent: parseFloat(h.percent || 0),
      isContract: h.is_contract === 1,
      isLocked: h.is_locked === 1,
    })) || [],
  };
}

/**
 * Quick honeypot check
 * @param {string} address - Token address
 * @param {string} chain - Chain name
 * @returns {Promise<boolean>} True if honeypot
 */
async function isHoneypot(address, chain) {
  const security = await checkTokenSecurity(address, chain);
  return security?.isHoneypot ?? true; // Default to true if check fails
}

/**
 * Get buy tax
 * @param {string} address - Token address
 * @param {string} chain - Chain name
 * @returns {Promise<number>} Buy tax percentage
 */
async function getBuyTax(address, chain) {
  const security = await checkTokenSecurity(address, chain);
  return security?.buyTax ?? 0;
}

/**
 * Get sell tax
 * @param {string} address - Token address
 * @param {string} chain - Chain name
 * @returns {Promise<number>} Sell tax percentage
 */
async function getSellTax(address, chain) {
  const security = await checkTokenSecurity(address, chain);
  return security?.sellTax ?? 0;
}

/**
 * Get security score
 * @param {string} address - Token address
 * @param {string} chain - Chain name
 * @returns {Promise<number>} Security score (0-100)
 */
async function getSecurityScore(address, chain) {
  const security = await checkTokenSecurity(address, chain);
  return security?.score ?? 0;
}

/**
 * Batch check multiple tokens
 * @param {Array<{address: string, chain: string}>} tokens - Array of tokens
 * @returns {Promise<object>} Map of address -> security data
 */
async function batchCheckSecurity(tokens) {
  const results = {};
  
  // Group by chain to optimize requests
  const byChain = {};
  tokens.forEach(t => {
    const chain = t.chain || 'ethereum';
    if (!byChain[chain]) byChain[chain] = [];
    byChain[chain].push(t.address);
  });

  // Process each chain
  for (const [chain, addresses] of Object.entries(byChain)) {
    for (const address of addresses) {
      try {
        const security = await checkTokenSecurity(address, chain);
        results[address.toLowerCase()] = security;
      } catch (error) {
        console.error(`[GoPlus] Failed to check ${address}:`, error.message);
        results[address.toLowerCase()] = null;
      }
    }
  }

  return results;
}

/**
 * Get warnings array for a token
 * @param {string} address - Token address
 * @param {string} chain - Chain name
 * @returns {Promise<string[]>} Array of warning messages
 */
async function getWarnings(address, chain) {
  const security = await checkTokenSecurity(address, chain);
  if (!security) return ['Unable to verify token security'];

  const warnings = [];

  if (security.isHoneypot) warnings.push('🚨 HONEYPOT DETECTED - Cannot sell');
  if (security.cannotBuy) warnings.push('⚠️ Token cannot be bought');
  if (security.cannotSellAll) warnings.push('⚠️ Cannot sell all tokens');
  if (security.hiddenOwner) warnings.push('⚠️ Hidden owner detected');
  if (security.ownerChangeBalance) warnings.push('⚠️ Owner can modify balances');
  if (security.canTakeBackOwnership) warnings.push('⚠️ Ownership can be reclaimed');
  if (security.selfDestruct) warnings.push('⚠️ Contract has selfdestruct');
  if (security.buyTax > 10) warnings.push(`⚠️ High buy tax: ${security.buyTax.toFixed(1)}%`);
  if (security.sellTax > 10) warnings.push(`⚠️ High sell tax: ${security.sellTax.toFixed(1)}%`);
  if (!security.isOpenSource) warnings.push('⚠️ Contract is not open source');
  if (security.isMintable) warnings.push('⚠️ Token is mintable');
  if (security.isBlacklisted) warnings.push('⚠️ Blacklist function detected');

  return warnings;
}

/**
 * Clear cache
 */
function clearCache() {
  cache.security.clear();
  cache.pending.clear();
}

/**
 * Get cache statistics
 */
function getCacheStats() {
  return {
    securityChecks: cache.security.size,
    pendingRequests: cache.pending.size,
  };
}

module.exports = {
  checkTokenSecurity,
  isHoneypot,
  getBuyTax,
  getSellTax,
  getSecurityScore,
  batchCheckSecurity,
  getWarnings,
  getGoPlusChainId,
  clearCache,
  getCacheStats,
  CHAIN_IDS,
};
