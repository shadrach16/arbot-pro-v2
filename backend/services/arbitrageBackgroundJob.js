/**
 * Arbitrage Background Job
 * 
 * Continuously scans for DEX/CEX arbitrage opportunities.
 * Runs as a background service with configurable intervals.
 */

const arbitrageDetector = require('./arbitrageDetector');
const dexScreenerService = require('./dexScreenerService');
const goPlusService = require('./goPlusService');

// Configuration
const CONFIG = {
  // Scan interval in milliseconds
  SCAN_INTERVAL: 60 * 1000, // 60 seconds
  
  // Chains to scan
  CHAINS: ['ethereum', 'bsc', 'polygon', 'arbitrum', 'optimism', 'base'],
  
  // Minimum spread to report
  MIN_SPREAD: 1.0, // 1%
  
  // Minimum liquidity to consider
  MIN_LIQUIDITY: 5000, // $5,000
  
  // Check security on new opportunities
  CHECK_SECURITY: true,
  
  // Batch size for token checks
  BATCH_SIZE: 20,
  
  // Cooldown between batches
  BATCH_COOLDOWN: 2000, // 2 seconds
  
  // Maximum concurrent requests
  MAX_CONCURRENT: 5,
  
  // Enable WebSocket notifications
  ENABLE_WEBSOCKET: true,
};

// State
let isRunning = false;
let scanInterval = null;
let lastScanTime = null;
let scanCount = 0;
let totalOpportunitiesFound = 0;
let websocketClients = new Set();

// Statistics
const stats = {
  totalScans: 0,
  totalOpportunities: 0,
  lastScanDuration: 0,
  lastScanTime: null,
  errorCount: 0,
  chainStats: {},
};

/**
 * Start the background job
 */
function start() {
  if (isRunning) {
    console.log('[ArbitrageJob] Already running');
    return;
  }
  
  console.log('[ArbitrageJob] Starting background scanner...');
  isRunning = true;
  
  // Run immediately on start
  runScan();
  
  // Schedule periodic scans
  scanInterval = setInterval(runScan, CONFIG.SCAN_INTERVAL);
  
  console.log(`[ArbitrageJob] Scheduled to run every ${CONFIG.SCAN_INTERVAL / 1000}s`);
}

/**
 * Stop the background job
 */
function stop() {
  if (!isRunning) {
    console.log('[ArbitrageJob] Not running');
    return;
  }
  
  console.log('[ArbitrageJob] Stopping background scanner...');
  
  if (scanInterval) {
    clearInterval(scanInterval);
    scanInterval = null;
  }
  
  isRunning = false;
  console.log('[ArbitrageJob] Stopped');
}

/**
 * Run a single scan cycle
 */
async function runScan() {
  const startTime = Date.now();
  
  try {
    console.log(`[ArbitrageJob] Starting scan #${scanCount + 1}...`);
    
    // Find opportunities across all chains
    const result = await arbitrageDetector.findOpportunities({
      chains: CONFIG.CHAINS,
      minSpread: CONFIG.MIN_SPREAD,
      minLiquidity: CONFIG.MIN_LIQUIDITY,
      checkSecurity: CONFIG.CHECK_SECURITY,
    });
    
    const duration = Date.now() - startTime;
    
    // Update statistics
    scanCount++;
    stats.totalScans = scanCount;
    stats.lastScanDuration = duration;
    stats.lastScanTime = new Date();
    lastScanTime = stats.lastScanTime;
    
    if (result.signals && result.signals.length > 0) {
      stats.totalOpportunities += result.signals.length;
      totalOpportunitiesFound += result.signals.length;
      
      // Update chain stats
      result.signals.forEach(signal => {
        const chain = signal.network;
        if (!stats.chainStats[chain]) {
          stats.chainStats[chain] = { count: 0, avgSpread: 0 };
        }
        stats.chainStats[chain].count++;
        stats.chainStats[chain].avgSpread = 
          (stats.chainStats[chain].avgSpread + Math.abs(signal.spreadPercent)) / 2;
      });
      
      // Notify WebSocket clients
      if (CONFIG.ENABLE_WEBSOCKET) {
        broadcastToClients({
          type: 'arbitrage_update',
          data: {
            signals: result.signals,
            stats: result.stats,
            timestamp: new Date().toISOString(),
          },
        });
      }
      
      console.log(`[ArbitrageJob] Scan #${scanCount} complete: Found ${result.signals.length} opportunities in ${duration}ms`);
      
      // Log top opportunities
      const top3 = result.signals.slice(0, 3);
      top3.forEach((sig, i) => {
        console.log(`  ${i + 1}. ${sig.asset} on ${sig.network}: ${sig.spreadPercent.toFixed(2)}% spread`);
      });
    } else {
      console.log(`[ArbitrageJob] Scan #${scanCount} complete: No opportunities found (${duration}ms)`);
    }
    
  } catch (error) {
    stats.errorCount++;
    console.error('[ArbitrageJob] Scan error:', error.message);
    
    // Broadcast error to clients
    if (CONFIG.ENABLE_WEBSOCKET) {
      broadcastToClients({
        type: 'arbitrage_error',
        data: {
          message: error.message,
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
}

/**
 * Force an immediate scan
 */
async function forceScan() {
  console.log('[ArbitrageJob] Force scan requested');
  return runScan();
}

/**
 * Add a WebSocket client
 */
function addWebSocketClient(client) {
  websocketClients.add(client);
  console.log(`[ArbitrageJob] WebSocket client added. Total: ${websocketClients.size}`);
  
  // Send initial state
  client.send(JSON.stringify({
    type: 'arbitrage_init',
    data: {
      isRunning,
      stats,
      lastScanTime: lastScanTime?.toISOString(),
    },
  }));
}

/**
 * Remove a WebSocket client
 */
function removeWebSocketClient(client) {
  websocketClients.delete(client);
  console.log(`[ArbitrageJob] WebSocket client removed. Total: ${websocketClients.size}`);
}

/**
 * Broadcast message to all WebSocket clients
 */
function broadcastToClients(message) {
  const data = JSON.stringify(message);
  
  websocketClients.forEach(client => {
    try {
      if (client.readyState === 1) { // WebSocket.OPEN
        client.send(data);
      }
    } catch (error) {
      console.error('[ArbitrageJob] Broadcast error:', error.message);
      websocketClients.delete(client);
    }
  });
}

/**
 * Get current status
 */
function getStatus() {
  return {
    isRunning,
    scanCount,
    totalOpportunitiesFound,
    lastScanTime: lastScanTime?.toISOString(),
    config: {
      scanInterval: CONFIG.SCAN_INTERVAL,
      chains: CONFIG.CHAINS,
      minSpread: CONFIG.MIN_SPREAD,
      minLiquidity: CONFIG.MIN_LIQUIDITY,
    },
    stats,
    websocketClients: websocketClients.size,
  };
}

/**
 * Update configuration
 */
function updateConfig(newConfig) {
  const validKeys = Object.keys(CONFIG);
  
  Object.keys(newConfig).forEach(key => {
    if (validKeys.includes(key)) {
      CONFIG[key] = newConfig[key];
      console.log(`[ArbitrageJob] Config updated: ${key} = ${newConfig[key]}`);
    }
  });
  
  // Restart if interval changed
  if (newConfig.SCAN_INTERVAL && isRunning) {
    console.log('[ArbitrageJob] Restarting with new interval...');
    stop();
    start();
  }
  
  return CONFIG;
}

/**
 * Clean up expired signals
 */
async function cleanupExpiredSignals() {
  try {
    const cleaned = await arbitrageDetector.cleanExpiredSignals();
    console.log(`[ArbitrageJob] Cleaned ${cleaned} expired signals`);
    return cleaned;
  } catch (error) {
    console.error('[ArbitrageJob] Cleanup error:', error.message);
    return 0;
  }
}

/**
 * Initialize the background job
 * Called on server startup
 */
function initialize(options = {}) {
  // Merge options with default config
  if (options.scanInterval) CONFIG.SCAN_INTERVAL = options.scanInterval;
  if (options.chains) CONFIG.CHAINS = options.chains;
  if (options.minSpread) CONFIG.MIN_SPREAD = options.minSpread;
  if (options.minLiquidity) CONFIG.MIN_LIQUIDITY = options.minLiquidity;
  if (options.checkSecurity !== undefined) CONFIG.CHECK_SECURITY = options.checkSecurity;
  
  // Auto-start if requested
  if (options.autoStart !== false) {
    start();
  }
  
  // Schedule cleanup every hour
  setInterval(cleanupExpiredSignals, 60 * 60 * 1000);
  
  console.log('[ArbitrageJob] Initialized with config:', {
    scanInterval: CONFIG.SCAN_INTERVAL,
    chains: CONFIG.CHAINS,
    minSpread: CONFIG.MIN_SPREAD,
    minLiquidity: CONFIG.MIN_LIQUIDITY,
  });
}

/**
 * Shutdown cleanup
 */
function shutdown() {
  console.log('[ArbitrageJob] Shutting down...');
  stop();
  websocketClients.clear();
}

module.exports = {
  start,
  stop,
  forceScan,
  getStatus,
  updateConfig,
  cleanupExpiredSignals,
  initialize,
  shutdown,
  addWebSocketClient,
  removeWebSocketClient,
};
