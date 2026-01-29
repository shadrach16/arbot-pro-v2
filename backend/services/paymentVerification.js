/**
 * Payment Verification Service
 * 
 * Verifies crypto payments on-chain and activates subscriptions.
 */

const { ethers } = require('ethers');
const { getDatabase } = require('../config/database');
const { SUPPORTED_CHAINS, PAYMENT_TOKENS, PAYMENT_STATUS, SUBSCRIPTION_STATUS } = require('../config/constants');
const { isAmountWithinTolerance, markCheckoutPaid } = require('./priceService');

// RPC URLs (reuse from existing config)
const RPC_URLS = {
  1: process.env.REACT_APP_ETH_RPC || 'https://eth.llamarpc.com',
  56: process.env.BSC_RPC || 'https://bsc-dataseed.binance.org',
  137: process.env.POLYGON_RPC || 'https://polygon-rpc.com',
  42161: process.env.ARBITRUM_RPC || 'https://arb1.arbitrum.io/rpc',
  8453: process.env.BASE_RPC || 'https://mainnet.base.org',
  
  // String key mappings
  ethereum: process.env.REACT_APP_ETH_RPC || 'https://eth.llamarpc.com',
  bsc: process.env.BSC_RPC || 'https://bsc-dataseed.binance.org',
  polygon: process.env.POLYGON_RPC || 'https://polygon-rpc.com',
  arbitrum: process.env.ARBITRUM_RPC || 'https://arb1.arbitrum.io/rpc',
  base: process.env.BASE_RPC || 'https://mainnet.base.org',
};

// ERC20 Transfer event signature
const TRANSFER_TOPIC = ethers.id('Transfer(address,address,uint256)');

// Minimum confirmations required
const MIN_CONFIRMATIONS = 3;

/**
 * Get provider for a chain
 * @param {string|number} chain - Chain name or ID
 * @returns {ethers.JsonRpcProvider}
 */
function getProvider(chain) {
  const rpcUrl = RPC_URLS[chain] || RPC_URLS[chain.toString()];
  if (!rpcUrl) {
    throw new Error(`No RPC URL configured for chain: ${chain}`);
  }
  return new ethers.JsonRpcProvider(rpcUrl);
}

/**
 * Verify a transaction on-chain
 * @param {Object} params - Verification parameters
 * @returns {Promise<Object>} - Verification result
 */
async function verifyTransaction({
  txHash,
  chain,
  chainId,
  expectedRecipient,
  expectedToken,
  expectedAmount,
  isNative = false,
}) {
  try {
    const provider = getProvider(chain);
    
    // Fetch transaction and receipt
    const [tx, receipt] = await Promise.all([
      provider.getTransaction(txHash),
      provider.getTransactionReceipt(txHash),
    ]);
    
    if (!tx) {
      return {
        verified: false,
        error: 'Transaction not found on blockchain',
        status: 'not_found',
      };
    }
    
    if (!receipt) {
      return {
        verified: false,
        error: 'Transaction pending confirmation',
        status: 'pending',
      };
    }
    
    // Check transaction status
    if (receipt.status !== 1) {
      return {
        verified: false,
        error: 'Transaction failed on-chain',
        status: 'failed',
      };
    }
    
    // Check confirmations
    const currentBlock = await provider.getBlockNumber();
    const confirmations = currentBlock - receipt.blockNumber;
    
    if (confirmations < MIN_CONFIRMATIONS) {
      return {
        verified: false,
        error: `Insufficient confirmations: ${confirmations}/${MIN_CONFIRMATIONS}`,
        status: 'confirming',
        confirmations,
      };
    }
    
    let transferAmount = 0n;
    let fromAddress = tx.from;
    let toAddress = '';
    
    if (isNative) {
      // Native token transfer (ETH, BNB, MATIC)
      toAddress = tx.to?.toLowerCase();
      transferAmount = tx.value;
      
      if (toAddress !== expectedRecipient.toLowerCase()) {
        return {
          verified: false,
          error: 'Transaction recipient does not match payment wallet',
          status: 'wrong_recipient',
        };
      }
    } else {
      // ERC20 transfer - parse logs
      const transferLogs = receipt.logs.filter(
        log => log.topics[0] === TRANSFER_TOPIC && 
               log.address.toLowerCase() === expectedToken.toLowerCase()
      );
      
      if (transferLogs.length === 0) {
        return {
          verified: false,
          error: 'No transfer event found for expected token',
          status: 'no_transfer',
        };
      }
      
      // Find transfer to our payment wallet
      const relevantTransfer = transferLogs.find(log => {
        const to = '0x' + log.topics[2].slice(-40);
        return to.toLowerCase() === expectedRecipient.toLowerCase();
      });
      
      if (!relevantTransfer) {
        return {
          verified: false,
          error: 'No transfer to payment wallet found',
          status: 'wrong_recipient',
        };
      }
      
      toAddress = '0x' + relevantTransfer.topics[2].slice(-40);
      fromAddress = '0x' + relevantTransfer.topics[1].slice(-40);
      transferAmount = BigInt(relevantTransfer.data);
    }
    
    // Get token decimals
    const tokenConfig = Object.values(PAYMENT_TOKENS).find(
      t => t.addresses && Object.values(t.addresses).some(
        addr => addr && addr.toLowerCase() === expectedToken?.toLowerCase()
      )
    ) || { decimals: 18 };
    
    const decimals = isNative ? 18 : tokenConfig.decimals;
    const receivedAmount = Number(ethers.formatUnits(transferAmount, decimals));
    const expectedAmountNum = parseFloat(expectedAmount);
    
    // Check amount with tolerance
    if (!isAmountWithinTolerance(expectedAmountNum, receivedAmount)) {
      return {
        verified: false,
        error: `Amount mismatch: expected ${expectedAmountNum}, received ${receivedAmount}`,
        status: 'wrong_amount',
        expectedAmount: expectedAmountNum,
        receivedAmount,
      };
    }
    
    return {
      verified: true,
      status: 'confirmed',
      confirmations,
      blockNumber: receipt.blockNumber,
      fromAddress,
      toAddress,
      amount: receivedAmount,
      txHash,
    };
  } catch (error) {
    console.error('[PaymentVerification] Error:', error);
    return {
      verified: false,
      error: error.message || 'Verification failed',
      status: 'error',
    };
  }
}

/**
 * Verify payment and activate subscription
 * @param {string} checkoutId - Checkout session ID
 * @param {string} txHash - Transaction hash
 * @param {number} userId - User ID
 * @returns {Promise<Object>}
 */
async function verifyPaymentAndActivate(checkoutId, txHash, userId) {
  const db = getDatabase();
  
  // Get checkout session
  const session = db.prepare(`
    SELECT * FROM checkout_sessions WHERE checkout_id = ? AND user_id = ?
  `).get(checkoutId, userId);
  
  if (!session) {
    return { success: false, error: 'Checkout session not found' };
  }
  
  if (session.status === 'paid') {
    return { success: false, error: 'Payment already verified' };
  }
  
  if (session.status === 'expired') {
    return { success: false, error: 'Checkout session expired' };
  }
  
  // Determine if native token
  const isNative = !session.token_address;
  
  // Verify transaction
  const verification = await verifyTransaction({
    txHash,
    chain: session.chain,
    chainId: session.chain_id,
    expectedRecipient: session.payment_wallet,
    expectedToken: session.token_address,
    expectedAmount: session.token_amount,
    isNative,
  });
  
  if (!verification.verified) {
    // Store failed attempt
    db.prepare(`
      INSERT INTO payment_transactions (
        user_id, checkout_id, payment_type, status, chain, chain_id,
        token_symbol, token_address, amount, amount_usd, to_address,
        from_address, tx_hash, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(
      userId,
      checkoutId,
      `subscription_${session.plan}_${session.period}`,
      verification.status,
      session.chain,
      session.chain_id,
      session.token,
      session.token_address,
      session.token_amount,
      session.usd_amount,
      session.payment_wallet,
      verification.fromAddress || null,
      txHash
    );
    
    return { 
      success: false, 
      error: verification.error,
      status: verification.status,
    };
  }
  
  // Mark checkout as paid
  markCheckoutPaid(checkoutId, txHash);
  
  // Calculate subscription dates
  const startDate = new Date();
  const expiryDate = new Date();
  if (session.period === 'yearly') {
    expiryDate.setFullYear(expiryDate.getFullYear() + 1);
  } else {
    expiryDate.setMonth(expiryDate.getMonth() + 1);
  }
  
  // Create or update subscription
  const existingSub = db.prepare(`
    SELECT id FROM subscriptions WHERE user_id = ? AND status = 'active'
  `).get(userId);
  
  if (existingSub) {
    // Extend existing subscription
    db.prepare(`
      UPDATE subscriptions SET
        plan = ?,
        status = 'active',
        payment_tx_hash = ?,
        payment_chain = ?,
        payment_amount = ?,
        payment_token = ?,
        payment_wallet = ?,
        amount_usd = ?,
        checkout_id = ?,
        expires_at = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      session.plan,
      txHash,
      session.chain,
      session.token_amount,
      session.token,
      session.payment_wallet,
      session.usd_amount,
      checkoutId,
      expiryDate.toISOString(),
      existingSub.id
    );
  } else {
    // Create new subscription
    db.prepare(`
      INSERT INTO subscriptions (
        user_id, plan, status, payment_tx_hash, payment_chain,
        payment_amount, payment_token, payment_wallet, amount_usd,
        checkout_id, started_at, expires_at, created_at
      ) VALUES (?, ?, 'active', ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(
      userId,
      session.plan,
      txHash,
      session.chain,
      session.token_amount,
      session.token,
      session.payment_wallet,
      session.usd_amount,
      checkoutId,
      startDate.toISOString(),
      expiryDate.toISOString()
    );
  }
  
  // Record successful payment
  db.prepare(`
    INSERT INTO payment_transactions (
      user_id, checkout_id, payment_type, status, chain, chain_id,
      token_symbol, token_address, amount, amount_usd, to_address,
      from_address, tx_hash, block_number, confirmations, verified_at, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `).run(
    userId,
    checkoutId,
    `subscription_${session.plan}_${session.period}`,
    PAYMENT_STATUS.CONFIRMED,
    session.chain,
    session.chain_id,
    session.token,
    session.token_address,
    session.token_amount,
    session.usd_amount,
    session.payment_wallet,
    verification.fromAddress,
    txHash,
    verification.blockNumber,
    verification.confirmations
  );
  
  return {
    success: true,
    subscription: {
      plan: session.plan,
      status: 'active',
      startDate: startDate.toISOString(),
      expiryDate: expiryDate.toISOString(),
    },
    payment: {
      txHash,
      amount: verification.amount,
      token: session.token,
      chain: session.chain,
    },
  };
}

/**
 * Check pending payments for auto-verification
 */
async function checkPendingPayments() {
  const db = getDatabase();
  
  // Check if checkout_id column exists in payment_transactions
  const columns = db.prepare(`PRAGMA table_info(payment_transactions)`).all();
  const hasCheckoutId = columns.some(c => c.name === 'checkout_id');
  
  let pendingPayments = [];
  
  if (hasCheckoutId) {
    // Get pending payment transactions with checkout info
    pendingPayments = db.prepare(`
      SELECT pt.*, cs.token_amount, cs.payment_wallet, cs.token_address AS cs_token_address
      FROM payment_transactions pt
      LEFT JOIN checkout_sessions cs ON pt.checkout_id = cs.checkout_id
      WHERE pt.status IN ('pending', 'confirming')
      AND pt.tx_hash IS NOT NULL
    `).all();
  } else {
    // Fallback: just get payment transactions without join
    pendingPayments = db.prepare(`
      SELECT pt.*
      FROM payment_transactions pt
      WHERE pt.status IN ('pending', 'confirming')
      AND pt.tx_hash IS NOT NULL
    `).all();
  }
  
  if (pendingPayments.length === 0) {
    return { verified: 0, failed: 0, confirming: 0 };
  }
  
  const results = { verified: 0, failed: 0, confirming: 0 };
  
  console.log(`[PaymentVerification] Checking ${pendingPayments.length} pending payments`);
  
  for (const payment of pendingPayments) {
    try {
      // Use checkout session values if available, otherwise use payment values
      const tokenAddress = payment.cs_token_address || payment.token_address;
      const isNative = !tokenAddress;
      const expectedAmount = payment.token_amount || payment.amount;
      const expectedRecipient = payment.payment_wallet || payment.to_address;
      
      if (!expectedRecipient) {
        console.warn(`[PaymentVerification] Payment ${payment.id} has no recipient address`);
        continue;
      }
      
      const verification = await verifyTransaction({
        txHash: payment.tx_hash,
        chain: payment.chain,
        chainId: payment.chain_id,
        expectedRecipient,
        expectedToken: tokenAddress,
        expectedAmount,
        isNative,
      });
      
      if (verification && verification.verified) {
        // Update payment status
        db.prepare(`
          UPDATE payment_transactions SET
            status = ?,
            block_number = ?,
            confirmations = ?,
            verified_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(
          PAYMENT_STATUS.CONFIRMED,
          verification.blockNumber,
          verification.confirmations,
          payment.id
        );
        
        // Activate subscription if checkout_id exists
        if (payment.checkout_id) {
          await verifyPaymentAndActivate(
            payment.checkout_id,
            payment.tx_hash,
            payment.user_id
          );
        }
        
        console.log(`[PaymentVerification] Payment ${payment.id} verified and subscription activated`);
        results.verified++;
      } else if (verification && verification.status === 'confirming') {
        // Update confirmations
        db.prepare(`
          UPDATE payment_transactions SET
            confirmations = ?,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `).run(verification.confirmations || 0, payment.id);
        results.confirming++;
      }
    } catch (error) {
      console.error(`[PaymentVerification] Error checking payment ${payment.id}:`, error);
      results.failed++;
    }
  }
  
  return results;
}

/**
 * Expire overdue subscriptions
 */
function expireSubscriptions() {
  const db = getDatabase();
  
  const result = db.prepare(`
    UPDATE subscriptions
    SET status = 'expired', updated_at = CURRENT_TIMESTAMP
    WHERE status = 'active' AND expires_at < CURRENT_TIMESTAMP
  `).run();
  
  if (result.changes > 0) {
    console.log(`[PaymentVerification] Expired ${result.changes} subscriptions`);
  }
  
  return result.changes;
}

/**
 * Get subscriptions expiring soon
 * @param {number} days - Days until expiry
 * @returns {Array}
 */
function getExpiringSubscriptions(days = 7) {
  const db = getDatabase();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return db.prepare(`
    SELECT s.*, u.email, u.display_name
    FROM subscriptions s
    JOIN users u ON s.user_id = u.id
    WHERE s.status = 'active'
    AND s.expires_at <= ?
    AND s.expires_at > CURRENT_TIMESTAMP
  `).all(futureDate.toISOString());
}

module.exports = {
  verifyTransaction,
  verifyPaymentAndActivate,
  checkPendingPayments,
  expireSubscriptions,
  getExpiringSubscriptions,
  getProvider,
  MIN_CONFIRMATIONS,
};
