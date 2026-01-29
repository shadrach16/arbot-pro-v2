/**
 * Cleanup Job: Old Backtest Results
 * 
 * Removes backtest results older than the retention period.
 * Run periodically via cron or on server startup.
 */

const { getDatabase } = require('../config/database');

// Retention period in days
const RETENTION_DAYS = 30;
// Maximum results to keep per user (keeps most recent)
const MAX_RESULTS_PER_USER = 100;

/**
 * Delete backtest results older than retention period
 * @returns {number} Number of deleted rows
 */
function cleanupOldBacktests() {
  const db = getDatabase();
  
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - RETENTION_DAYS);
  const cutoffISO = cutoffDate.toISOString();
  
  const result = db.prepare(`
    DELETE FROM backtest_results
    WHERE created_at < ?
  `).run(cutoffISO);
  
  return result.changes;
}

/**
 * Trim excess results per user (keep only most recent MAX_RESULTS_PER_USER)
 * @returns {number} Number of deleted rows
 */
function trimExcessResultsPerUser() {
  const db = getDatabase();
  
  // Get users with more than MAX_RESULTS_PER_USER results
  const usersWithExcess = db.prepare(`
    SELECT user_id, COUNT(*) as count
    FROM backtest_results
    GROUP BY user_id
    HAVING count > ?
  `).all(MAX_RESULTS_PER_USER);
  
  let totalDeleted = 0;
  
  for (const { user_id, count } of usersWithExcess) {
    const toDelete = count - MAX_RESULTS_PER_USER;
    
    // Delete oldest results for this user
    const result = db.prepare(`
      DELETE FROM backtest_results
      WHERE id IN (
        SELECT id FROM backtest_results
        WHERE user_id = ?
        ORDER BY created_at ASC
        LIMIT ?
      )
    `).run(user_id, toDelete);
    
    totalDeleted += result.changes;
  }
  
  return totalDeleted;
}

/**
 * Run full cleanup
 */
function runCleanup() {
  console.log('🧹 Starting backtest cleanup job...');
  
  try {
    const oldDeleted = cleanupOldBacktests();
    console.log(`  ✓ Deleted ${oldDeleted} results older than ${RETENTION_DAYS} days`);
    
    const excessDeleted = trimExcessResultsPerUser();
    console.log(`  ✓ Trimmed ${excessDeleted} excess results (max ${MAX_RESULTS_PER_USER} per user)`);
    
    console.log('✅ Backtest cleanup complete');
    
    return { oldDeleted, excessDeleted };
  } catch (error) {
    console.error('❌ Backtest cleanup failed:', error.message);
    throw error;
  }
}

/**
 * Schedule cleanup to run periodically
 * @param {number} intervalHours - Hours between runs (default: 24)
 */
function scheduleCleanup(intervalHours = 24) {
  const intervalMs = intervalHours * 60 * 60 * 1000;
  
  // Run immediately on startup
  setTimeout(() => {
    try {
      runCleanup();
    } catch (error) {
      // Don't crash on cleanup errors
    }
  }, 5000); // 5 second delay after startup
  
  // Schedule recurring runs
  setInterval(() => {
    try {
      runCleanup();
    } catch (error) {
      // Don't crash on cleanup errors
    }
  }, intervalMs);
  
  console.log(`📅 Backtest cleanup scheduled every ${intervalHours} hours`);
}

module.exports = {
  runCleanup,
  cleanupOldBacktests,
  trimExcessResultsPerUser,
  scheduleCleanup,
  RETENTION_DAYS,
  MAX_RESULTS_PER_USER,
};
