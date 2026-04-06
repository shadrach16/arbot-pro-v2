require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");

// ==========================================
//  📦 ARBOT PRO CONFIGURATION
// ==========================================
const { config, validateConfig } = require("./config/config");
const { getDatabase, runMigrations } = require("./config/database");
const { logger, requestLogger } = require("./config/logger");
const { standardLimiter } = require("./middleware/rateLimiter");
const { scheduleCleanup } = require("./jobs/cleanupBacktests");
const { startBot } = require("./services/telegramBotService");

// Validate configuration
validateConfig();

// Initialize database and run migrations
try {
  getDatabase();
  runMigrations();
  
  // Schedule background cleanup jobs
  scheduleCleanup(24); // Run every 24 hours

  // Start Telegram bot service without crashing backend on startup errors
  startBot().catch((error) => {
    console.error('⚠️ Telegram bot startup failed:', error.message);
  });
} catch (error) {
  console.error('❌ Database initialization failed:', error.message);
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
}

// ==========================================
//  🔐 ENVIRONMENT VARIABLE VALIDATION (Legacy)
// ==========================================
const validateEnvVars = () => {
  const requiredVars = [
    'EVM_PRIVATE_KEY',
    'SOLANA_PRIVATE_KEY',
  ];
  
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.error('\n❌ Missing legacy environment variables:');
    missingVars.forEach(varName => console.error(`   - ${varName}`));
    console.error('\nSome swap features may not work.\n');
    
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }
  } else {
    console.log('✅ Legacy environment variables loaded.');
  }
};

validateEnvVars();
// ==========================================

const app = express();

// ==========================================
//  🔒 SECURITY MIDDLEWARE
// ==========================================
app.use(helmet({
  contentSecurityPolicy: false, // Disable for development
  crossOriginEmbedderPolicy: false,
}));

// Import Legacy Routes
const swapRoutes = require("./routes/swap");
const uploadRoutes = require("./routes/upload");
const adminRoutes = require("./routes/admin");
const userRoutes = require("./routes/user");

// Import Arbot Pro Routes
const authRoutes = require("./routes/auth");
const walletRoutes = require("./routes/wallet");
const futuresRoutes = require("./routes/futures");
const arbitrageRoutes = require("./routes/arbitrage");
const paymentsRoutes = require("./routes/payments");
const subscriptionsRoutes = require("./routes/subscriptions");
const settingsRoutes = require("./routes/settings");
const calculatorRoutes = require("./routes/calculator");
const alertRoutes = require("./routes/alerts");
const telegramRoutes = require("./routes/telegram");
const escrowRoutes = require("./routes/escrow");
const twofaRoutes = require("./routes/twofa");

app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
}));
app.use(express.json());

// Apply rate limiting to all routes
app.use(standardLimiter);

// ==========================================
//  👇 REQUEST LOGGER MIDDLEWARE 👇
// ==========================================
app.use(requestLogger);
// ==========================================

// ==========================================
//  📡 LEGACY ROUTES (Existing)
// ==========================================
app.use("/api", swapRoutes);
app.use("/api", uploadRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/user", userRoutes);

// ==========================================
//  🚀 ARBOT PRO ROUTES (New)
// ==========================================
app.use("/api/auth", authRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/futures", futuresRoutes);
app.use("/api/arbitrage", arbitrageRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/subscriptions", subscriptionsRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/calculator", calculatorRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/telegram", telegramRoutes);
app.use("/api/escrow", escrowRoutes);
app.use("/api/2fa", twofaRoutes);

// Static files
app.use("/uploads", express.static("uploads"));

// ==========================================
//  🏥 HEALTH CHECK ENDPOINT
// ==========================================
app.get("/health", (req, res) => {
  let dbStatus = 'unknown';
  try {
    const db = getDatabase();
    db.prepare('SELECT 1').get();
    dbStatus = 'connected';
  } catch (error) {
    dbStatus = 'error';
  }
  
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    version: require("./package.json").version || "1.0.0",
    database: dbStatus,
  });
});

// Also add /api/health for consistency
app.get("/api/health", (req, res) => {
  let dbStatus = 'unknown';
  try {
    const db = getDatabase();
    db.prepare('SELECT 1').get();
    dbStatus = 'connected';
  } catch (error) {
    dbStatus = 'error';
  }
  
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: dbStatus,
  });
});

// ==========================================
//  ❌ ERROR HANDLER
// ==========================================
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', { error: err.message, stack: err.stack });
  res.status(500).json({
    success: false,
    error: {
      code: 'E5001',
      message: config.isDevelopment ? err.message : 'Internal server error',
    },
  });
});

// ==========================================
//  🚀 START SERVER
// ==========================================
const PORT = config.port;

// Create HTTP server for WebSocket support
const server = http.createServer(app);

// Initialize WebSocket for real-time funding rate updates
let fundingWebSocket = null;
try {
  const { initializeWebSocket } = require('./services/fundingWebSocket');
  fundingWebSocket = initializeWebSocket(server, {
    corsOrigin: config.isDevelopment ? '*' : config.frontendUrl,
  });
  console.log('✅ Funding WebSocket initialized');
} catch (error) {
  console.error('⚠️ Failed to initialize WebSocket:', error.message);
}

server.listen(PORT, () => {
  console.log(`\n🚀 Arbot Pro Server running on port ${PORT}`);
  console.log(`   Environment: ${config.env}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
  console.log(`   WebSocket: ws://localhost:${PORT}/ws/funding\n`);
  
  // Start background jobs
  if (config.env !== 'test') {
    // Payment monitoring cron jobs
    try {
      const { startCronJobs } = require('./services/paymentCron');
      startCronJobs();
    } catch (error) {
      console.error('⚠️ Failed to start payment cron jobs:', error.message);
    }
    
    // Funding rate cache background job
    try {
      const { startBackgroundJob } = require('./services/fundingCache');
      startBackgroundJob();
    } catch (error) {
      console.error('⚠️ Failed to start funding cache job:', error.message);
    }
    
    // Arbitrage scanner background job
    try {
      const arbitrageJob = require('./services/arbitrageBackgroundJob');
      arbitrageJob.initialize({
        scanInterval: 60 * 1000, // 60 seconds
        autoStart: true,
      });
      console.log('✅ Arbitrage scanner initialized');
    } catch (error) {
      console.error('⚠️ Failed to start arbitrage scanner:', error.message);
    }
  }
});