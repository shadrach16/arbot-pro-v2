/**
 * Funding Rate Cache & Background Job
 * 
 * Manages caching and automatic updates for funding rate data.
 * Broadcasts updates via WebSocket when available.
 */

const cron = require('node-cron');
const { getDatabase, runAsync } = require('../config/database');
const fundingAggregator = require('./fundingAggregator');

// Configuration
const CONFIG = {
  // Update interval in cron format (every 30 seconds)
  UPDATE_CRON: '*/30 * * * * *',
  
  // Historical snapshot interval (every 8 hours - align with funding)
  SNAPSHOT_CRON: '0 0,8,16 * * *',
  
  // Cache TTL in seconds
  CACHE_TTL: 30,
  
  // Max historical records to keep per symbol
  MAX_HISTORY_RECORDS: 1000,
};

// In-memory cache
let cache = {
  fundingRates: null,
  spreads: null,
  summary: null,
  exchangeStatus: null,
  lastUpdated: null,
};

// WebSocket broadcast function (set by WebSocket module)
let broadcastFunction = null;

// Job status
let jobStatus = {
  isRunning: false,
  lastSuccess: null,
  lastError: null,
  successCount: 0,
  errorCount: 0,
};

/**
 * Set the broadcast function for WebSocket updates
 */
function setBroadcastFunction(fn) {
  broadcastFunction = fn;
}

/**
 * Get cached funding rates
 */
function getCachedRates() {
  return {
    data: cache.fundingRates,
    lastUpdated: cache.lastUpdated,
    cached: true,
  };
}

/**
 * Get cached spreads
 */
function getCachedSpreads() {
  return {
    data: cache.spreads,
    lastUpdated: cache.lastUpdated,
    cached: true,
  };
}

/**
 * Get cached summary
 */
function getCachedSummary() {
  return {
    data: cache.summary,
    lastUpdated: cache.lastUpdated,
    cached: true,
  };
}

/**
 * Get cache status
 */
function getCacheStatus() {
  return {
    hasCachedData: !!cache.fundingRates,
    lastUpdated: cache.lastUpdated,
    ageSeconds: cache.lastUpdated 
      ? Math.floor((Date.now() - new Date(cache.lastUpdated).getTime()) / 1000)
      : null,
    isStale: cache.lastUpdated 
      ? (Date.now() - new Date(cache.lastUpdated).getTime()) > CONFIG.CACHE_TTL * 1000
      : true,
    jobStatus,
  };
}

/**
 * Refresh cache manually
 */
async function refreshCache() {
  return await updateFundingRates();
}

/**
 * Update funding rates and cache
 */
async function updateFundingRates() {
  if (jobStatus.isRunning) {
    console.log('[FundingCache] Update already in progress, skipping...');
    return cache;
  }
  
  jobStatus.isRunning = true;
  console.log('[FundingCache] Updating funding rates...');
  
  try {
    // Fetch fresh data (bypass aggregator cache)
    const [ratesResult, spreadsResult, summaryResult, statusResult] = await Promise.all([
      fundingAggregator.getAllRates(false),
      fundingAggregator.getSpreadOpportunities(false),
      fundingAggregator.getSummaryStats(),
      fundingAggregator.getExchangeStatus(),
    ]);
    
    // Update cache
    cache = {
      fundingRates: ratesResult,
      spreads: spreadsResult,
      summary: summaryResult,
      exchangeStatus: statusResult,
      lastUpdated: new Date().toISOString(),
    };
    
    // Broadcast via WebSocket if available
    if (broadcastFunction) {
      broadcastFunction('funding:update', {
        rates: ratesResult,
        spreads: spreadsResult,
        summary: summaryResult,
        lastUpdated: cache.lastUpdated,
      });
    }
    
    // Update job status
    jobStatus.lastSuccess = new Date().toISOString();
    jobStatus.successCount++;
    
    console.log(`[FundingCache] Updated successfully. ${ratesResult.totalRates} rates, ${spreadsResult.totalOpportunities} opportunities`);
    
    return cache;
  } catch (error) {
    console.error('[FundingCache] Update failed:', error.message);
    jobStatus.lastError = {
      message: error.message,
      timestamp: new Date().toISOString(),
    };
    jobStatus.errorCount++;
    
    // Return stale cache if available
    return cache;
  } finally {
    jobStatus.isRunning = false;
  }
}

/**
 * Save historical snapshot to database
 */
async function saveHistoricalSnapshot() {
  console.log('[FundingCache] Saving historical snapshot...');
  
  try {
    const db = getDatabase();
    const timestamp = new Date().toISOString();
    
    if (!cache.fundingRates?.rates) {
      console.log('[FundingCache] No data to snapshot');
      return;
    }
    
    // Batch insert funding rates
    const insertStmt = db.prepare(`
      INSERT INTO funding_rate_history 
      (symbol, exchange, funding_rate, mark_price, index_price, next_funding_time, snapshot_time)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    const insertMany = db.transaction((rates) => {
      for (const rate of rates) {
        insertStmt.run(
          rate.pair,
          rate.exchange,
          rate.fundingRate,
          rate.markPrice,
          rate.indexPrice,
          rate.nextFundingTime,
          timestamp
        );
      }
    });
    
    insertMany(cache.fundingRates.rates);
    
    console.log(`[FundingCache] Saved ${cache.fundingRates.rates.length} historical records`);
    
    // Cleanup old records
    await cleanupOldHistory();
  } catch (error) {
    console.error('[FundingCache] Failed to save snapshot:', error.message);
  }
}

/**
 * Cleanup old historical records
 */
async function cleanupOldHistory() {
  try {
    const db = getDatabase();
    
    // Delete records older than 90 days
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - 90);
    
    const result = db.prepare(`
      DELETE FROM funding_rate_history 
      WHERE snapshot_time < ?
    `).run(cutoffDate.toISOString());
    
    if (result.changes > 0) {
      console.log(`[FundingCache] Cleaned up ${result.changes} old records`);
    }
  } catch (error) {
    console.error('[FundingCache] Cleanup failed:', error.message);
  }
}

/**
 * Get historical data from database
 */
async function getHistoricalData(symbol, exchange = null, limit = 100) {
  try {
    const db = getDatabase();
    
    let query = `
      SELECT * FROM funding_rate_history 
      WHERE symbol = ?
    `;
    const params = [symbol];
    
    if (exchange) {
      query += ` AND exchange = ?`;
      params.push(exchange);
    }
    
    query += ` ORDER BY snapshot_time DESC LIMIT ?`;
    params.push(limit);
    
    return db.prepare(query).all(...params);
  } catch (error) {
    console.error('[FundingCache] Failed to get history:', error.message);
    return [];
  }
}

/**
 * Start the background update job
 */
function startBackgroundJob() {
  console.log('[FundingCache] Starting background update job...');
  
  // Run immediately on startup
  updateFundingRates();
  
  // Schedule regular updates (every 30 seconds)
  cron.schedule(CONFIG.UPDATE_CRON, updateFundingRates, {
    scheduled: true,
    timezone: 'UTC',
  });
  
  // Schedule historical snapshots (every 8 hours)
  cron.schedule(CONFIG.SNAPSHOT_CRON, saveHistoricalSnapshot, {
    scheduled: true,
    timezone: 'UTC',
  });
  
  console.log('[FundingCache] Background job started');
}

/**
 * Stop the background job (for testing)
 */
function stopBackgroundJob() {
  // Note: node-cron doesn't provide direct stop for scheduled tasks
  // In production, would need to track task references
  console.log('[FundingCache] Background job stopping not implemented');
}

module.exports = {
  // Cache access
  getCachedRates,
  getCachedSpreads,
  getCachedSummary,
  getCacheStatus,
  
  // Manual operations
  refreshCache,
  getHistoricalData,
  
  // Job control
  startBackgroundJob,
  stopBackgroundJob,
  setBroadcastFunction,
  
  // Direct cache access (for WebSocket)
  getCache: () => cache,
};
