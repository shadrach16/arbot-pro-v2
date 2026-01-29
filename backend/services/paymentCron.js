/**
 * Payment Monitoring Cron Service
 * 
 * Background service that monitors and verifies pending payments,
 * expires stale checkout sessions, and handles subscription expirations.
 */

const cron = require('node-cron');
const { 
  checkPendingPayments, 
  expireSubscriptions, 
  getExpiringSubscriptions 
} = require('./paymentVerification');
const { getDatabase, runAsync } = require('../config/database');

// Configuration
const CONFIG = {
  // How often to check pending payments (every 1 minute)
  PENDING_PAYMENTS_CRON: '*/1 * * * *',
  
  // How often to expire stale checkouts (every 5 minutes)
  EXPIRE_CHECKOUTS_CRON: '*/5 * * * *',
  
  // How often to check for expiring subscriptions (every hour)
  EXPIRING_SUBSCRIPTIONS_CRON: '0 * * * *',
  
  // How often to expire subscriptions (every hour)
  EXPIRE_SUBSCRIPTIONS_CRON: '0 * * * *',
  
  // Days before expiry to send reminder
  EXPIRY_REMINDER_DAYS: 7,
};

let isRunning = {
  pendingPayments: false,
  expireCheckouts: false,
  expiringSubscriptions: false,
  expireSubscriptions: false,
};

/**
 * Check and verify pending payments
 */
async function processPendingPayments() {
  if (isRunning.pendingPayments) {
    console.log('[PaymentCron] Pending payments check already running, skipping...');
    return;
  }

  isRunning.pendingPayments = true;
  console.log('[PaymentCron] Checking pending payments...');

  try {
    const results = await checkPendingPayments();
    
    if (results.verified > 0) {
      console.log(`[PaymentCron] Verified ${results.verified} payments`);
    }
    if (results.failed > 0) {
      console.log(`[PaymentCron] Failed to verify ${results.failed} payments`);
    }
  } catch (error) {
    console.error('[PaymentCron] Error processing pending payments:', error);
  } finally {
    isRunning.pendingPayments = false;
  }
}

/**
 * Expire stale checkout sessions
 */
async function processExpireCheckouts() {
  if (isRunning.expireCheckouts) {
    console.log('[PaymentCron] Expire checkouts already running, skipping...');
    return;
  }

  isRunning.expireCheckouts = true;
  console.log('[PaymentCron] Expiring stale checkout sessions...');

  try {
    const result = await runAsync(`
      UPDATE checkout_sessions 
      SET status = 'expired', updated_at = datetime('now')
      WHERE status = 'pending' 
      AND expires_at < datetime('now')
    `);

    if (result.changes > 0) {
      console.log(`[PaymentCron] Expired ${result.changes} checkout sessions`);
    }
  } catch (error) {
    console.error('[PaymentCron] Error expiring checkouts:', error);
  } finally {
    isRunning.expireCheckouts = false;
  }
}

/**
 * Send expiry reminders for subscriptions expiring soon
 */
async function processExpiringSubscriptions() {
  if (isRunning.expiringSubscriptions) {
    console.log('[PaymentCron] Expiring subscriptions check already running, skipping...');
    return;
  }

  isRunning.expiringSubscriptions = true;
  console.log('[PaymentCron] Checking for expiring subscriptions...');

  try {
    const expiringList = await getExpiringSubscriptions(CONFIG.EXPIRY_REMINDER_DAYS);
    
    if (expiringList.length > 0) {
      console.log(`[PaymentCron] Found ${expiringList.length} subscriptions expiring soon`);
      
      // TODO: Send reminder notifications (email, telegram, etc.)
      // For now, just log them
      for (const sub of expiringList) {
        console.log(`[PaymentCron] Subscription expiring: User ${sub.userId}, Plan ${sub.plan}, Expires ${sub.expiresAt}`);
        
        // Mark reminder as sent (optional - add reminder_sent column if needed)
        // await runAsync(`
        //   UPDATE subscriptions 
        //   SET reminder_sent = 1 
        //   WHERE user_id = ?
        // `, [sub.userId]);
      }
    }
  } catch (error) {
    console.error('[PaymentCron] Error checking expiring subscriptions:', error);
  } finally {
    isRunning.expiringSubscriptions = false;
  }
}

/**
 * Expire subscriptions that have passed their end date
 */
async function processExpireSubscriptions() {
  if (isRunning.expireSubscriptions) {
    console.log('[PaymentCron] Expire subscriptions already running, skipping...');
    return;
  }

  isRunning.expireSubscriptions = true;
  console.log('[PaymentCron] Expiring overdue subscriptions...');

  try {
    const result = await expireSubscriptions();
    
    if (result.expired > 0) {
      console.log(`[PaymentCron] Expired ${result.expired} subscriptions`);
    }
  } catch (error) {
    console.error('[PaymentCron] Error expiring subscriptions:', error);
  } finally {
    isRunning.expireSubscriptions = false;
  }
}

/**
 * Get cron job status
 */
function getStatus() {
  return {
    isRunning,
    config: CONFIG,
    lastRun: {
      // Could track last run times here
    },
  };
}

/**
 * Start all cron jobs
 */
function startCronJobs() {
  console.log('[PaymentCron] Starting payment monitoring cron jobs...');

  // Check pending payments every minute
  cron.schedule(CONFIG.PENDING_PAYMENTS_CRON, processPendingPayments, {
    scheduled: true,
    timezone: 'UTC',
  });
  console.log(`[PaymentCron] Pending payments job scheduled: ${CONFIG.PENDING_PAYMENTS_CRON}`);

  // Expire stale checkouts every 5 minutes
  cron.schedule(CONFIG.EXPIRE_CHECKOUTS_CRON, processExpireCheckouts, {
    scheduled: true,
    timezone: 'UTC',
  });
  console.log(`[PaymentCron] Expire checkouts job scheduled: ${CONFIG.EXPIRE_CHECKOUTS_CRON}`);

  // Check expiring subscriptions every hour
  cron.schedule(CONFIG.EXPIRING_SUBSCRIPTIONS_CRON, processExpiringSubscriptions, {
    scheduled: true,
    timezone: 'UTC',
  });
  console.log(`[PaymentCron] Expiring subscriptions job scheduled: ${CONFIG.EXPIRING_SUBSCRIPTIONS_CRON}`);

  // Expire subscriptions every hour
  cron.schedule(CONFIG.EXPIRE_SUBSCRIPTIONS_CRON, processExpireSubscriptions, {
    scheduled: true,
    timezone: 'UTC',
  });
  console.log(`[PaymentCron] Expire subscriptions job scheduled: ${CONFIG.EXPIRE_SUBSCRIPTIONS_CRON}`);

  console.log('[PaymentCron] All cron jobs started successfully');
}

/**
 * Run all jobs immediately (for testing)
 */
async function runAllJobsNow() {
  console.log('[PaymentCron] Running all jobs immediately...');
  
  await processPendingPayments();
  await processExpireCheckouts();
  await processExpiringSubscriptions();
  await processExpireSubscriptions();
  
  console.log('[PaymentCron] All jobs completed');
}

module.exports = {
  startCronJobs,
  runAllJobsNow,
  getStatus,
  processPendingPayments,
  processExpireCheckouts,
  processExpiringSubscriptions,
  processExpireSubscriptions,
};
