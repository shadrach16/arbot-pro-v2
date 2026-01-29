/**
 * Calculator & Backtesting Service
 * 
 * Provides funding rate arbitrage backtests and spread calculations.
 */

const crypto = require('crypto');
const { getDatabase } = require('../config/database');
const fundingAggregator = require('./fundingAggregator');
const binanceService = require('./binanceFundingService');
const bybitService = require('./bybitFundingService');

const SUPPORTED_EXCHANGES = ['binance', 'bybit'];
const FUNDING_INTERVAL_MS = 8 * 60 * 60 * 1000; // 8 hours

function normalizePair(asset) {
  if (!asset) return '';
  const upper = asset.toUpperCase();
  return upper.includes('USDT') ? upper : `${upper}USDT`;
}

function getPeriodRange(period) {
  const endTime = Date.now();
  let startTime = endTime - 7 * 24 * 60 * 60 * 1000;

  switch (period) {
    case '24h':
      startTime = endTime - 24 * 60 * 60 * 1000;
      break;
    case '7d':
      startTime = endTime - 7 * 24 * 60 * 60 * 1000;
      break;
    case '30d':
      startTime = endTime - 30 * 24 * 60 * 60 * 1000;
      break;
    case '90d':
      startTime = endTime - 90 * 24 * 60 * 60 * 1000;
      break;
    default:
      break;
  }

  return { startTime, endTime };
}

function toBucket(timeMs) {
  return Math.floor(timeMs / FUNDING_INTERVAL_MS) * FUNDING_INTERVAL_MS;
}

/**
 * Recursively sort object keys for deterministic hashing
 */
function sortObjectKeys(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(sortObjectKeys).sort((a, b) => {
      const aStr = JSON.stringify(a);
      const bStr = JSON.stringify(b);
      return aStr.localeCompare(bStr);
    });
  }
  const sorted = {};
  Object.keys(obj).sort().forEach(key => {
    sorted[key] = sortObjectKeys(obj[key]);
  });
  return sorted;
}

function hashConfig(config) {
  const normalized = sortObjectKeys(config);
  const payload = JSON.stringify(normalized);
  return crypto.createHash('sha256').update(payload).digest('hex');
}

async function fetchHistoricalRates(exchange, pair, startTime, endTime) {
  const db = getDatabase();
  const rows = db.prepare(`
    SELECT exchange, symbol, funding_rate, snapshot_time
    FROM funding_rate_history
    WHERE symbol = ? AND exchange = ? AND snapshot_time BETWEEN ? AND ?
    ORDER BY snapshot_time ASC
  `).all(pair, exchange, new Date(startTime).toISOString(), new Date(endTime).toISOString());

  if (rows.length > 0) {
    return rows.map(row => ({
      exchange: row.exchange,
      pair: row.symbol,
      fundingRate: row.funding_rate,
      snapshotTime: row.snapshot_time,
    }));
  }

  let apiRates = [];
  const limit = Math.min(200, Math.ceil((endTime - startTime) / FUNDING_INTERVAL_MS));
  if (exchange === 'binance') {
    apiRates = await binanceService.getHistoricalRates(pair, limit, startTime, endTime);
  } else if (exchange === 'bybit') {
    apiRates = await bybitService.getHistoricalRates(pair, limit, startTime, endTime);
  }

  if (apiRates.length > 0) {
    const insertStmt = db.prepare(`
      INSERT INTO funding_rate_history
      (symbol, exchange, funding_rate, snapshot_time)
      VALUES (?, ?, ?, ?)
    `);
    const insertMany = db.transaction((rates) => {
      for (const rate of rates) {
        insertStmt.run(
          pair,
          exchange,
          rate.fundingRate,
          rate.fundingTime || new Date(rate.timestamp).toISOString()
        );
      }
    });
    insertMany(apiRates);
  }

  return apiRates.map(rate => ({
    exchange,
    pair,
    fundingRate: rate.fundingRate,
    snapshotTime: rate.fundingTime || new Date(rate.timestamp).toISOString(),
  }));
}

function buildPnLHistory(longRates, shortRates, capital, leverage, includeFundingFees) {
  const positionSize = capital * leverage;
  const longMap = new Map();
  const shortMap = new Map();

  longRates.forEach(rate => {
    const bucket = toBucket(new Date(rate.snapshotTime).getTime());
    longMap.set(bucket, rate);
  });

  shortRates.forEach(rate => {
    const bucket = toBucket(new Date(rate.snapshotTime).getTime());
    shortMap.set(bucket, rate);
  });

  const buckets = [...new Set([...longMap.keys(), ...shortMap.keys()])].sort((a, b) => a - b);

  const pnlHistory = [];
  let cumulativePnL = 0;
  let positiveTrades = 0;

  for (const bucket of buckets) {
    const longRate = longMap.get(bucket);
    const shortRate = shortMap.get(bucket);
    if (!longRate || !shortRate) {
      continue;
    }

    const netFunding = includeFundingFees
      ? positionSize * (shortRate.fundingRate - longRate.fundingRate)
      : 0;

    if (netFunding > 0) {
      positiveTrades += 1;
    }

    cumulativePnL += netFunding;

    pnlHistory.push({
      timestamp: new Date(bucket).toISOString(),
      cumulativePnL,
      dailyPnL: netFunding,
      longRate: longRate.fundingRate,
      shortRate: shortRate.fundingRate,
    });
  }

  return { pnlHistory, positiveTrades };
}

function calculateMetrics(pnlHistory, capital, periodDays, fees) {
  const totalTrades = pnlHistory.length;
  const grossPnL = pnlHistory.reduce((sum, row) => sum + row.dailyPnL, 0);

  const totalFeeRate = ((fees?.makerFee || 0) + (fees?.takerFee || 0)) / 100;
  const tradingFees = capital > 0 ? capital * 2 * totalFeeRate : 0;

  const netPnL = grossPnL - tradingFees;
  const winRate = totalTrades > 0
    ? (pnlHistory.filter(row => row.dailyPnL > 0).length / totalTrades) * 100
    : 0;

  let peak = 0;
  let maxDrawdown = 0;
  for (const row of pnlHistory) {
    if (row.cumulativePnL > peak) {
      peak = row.cumulativePnL;
    }
    const drawdown = peak - row.cumulativePnL;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
  }

  const returns = pnlHistory.map(row => row.dailyPnL / capital);
  const mean = returns.length > 0 ? returns.reduce((a, b) => a + b, 0) / returns.length : 0;
  const variance = returns.length > 1
    ? returns.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / (returns.length - 1)
    : 0;
  const stdDev = Math.sqrt(variance);
  const sharpeRatio = stdDev > 0 ? (mean / stdDev) * Math.sqrt(returns.length) : 0;

  const estimatedAPY = capital > 0 && periodDays > 0
    ? (netPnL / capital) * (365 / periodDays) * 100
    : 0;

  return {
    estimatedAPY,
    winRate,
    maxDrawdown,
    sharpeRatio,
    netPnL,
    totalTrades,
    tradingFees,
  };
}

async function runBacktest(config) {
  const { asset, longExchange, shortExchange, capital, leverage, period, fees } = config;
  const pair = normalizePair(asset);

  if (!SUPPORTED_EXCHANGES.includes(longExchange) || !SUPPORTED_EXCHANGES.includes(shortExchange)) {
    throw new Error('Unsupported exchange');
  }

  const { startTime, endTime } = getPeriodRange(period);
  const periodDays = Math.max(1, Math.round((endTime - startTime) / (24 * 60 * 60 * 1000)));

  const [longRates, shortRates] = await Promise.all([
    fetchHistoricalRates(longExchange, pair, startTime, endTime),
    fetchHistoricalRates(shortExchange, pair, startTime, endTime),
  ]);

  // Check data completeness - expect ~3 funding intervals per day
  const expectedIntervals = periodDays * 3;
  const longCompleteness = Math.min(1, longRates.length / expectedIntervals);
  const shortCompleteness = Math.min(1, shortRates.length / expectedIntervals);
  const dataCompleteness = Math.round(((longCompleteness + shortCompleteness) / 2) * 100);
  const dataWarning = dataCompleteness < 80
    ? `Data completeness: ${dataCompleteness}%. Results may be less accurate due to missing funding intervals.`
    : null;

  const { pnlHistory } = buildPnLHistory(longRates, shortRates, capital, leverage, fees?.fundingFee !== false);
  const metrics = calculateMetrics(pnlHistory, capital, periodDays, fees);

  return {
    config: { ...config, asset: asset.toUpperCase() },
    result: {
      estimatedAPY: metrics.estimatedAPY,
      winRate: metrics.winRate,
      maxDrawdown: metrics.maxDrawdown,
      sharpeRatio: metrics.sharpeRatio,
      netPnL: metrics.netPnL,
      totalTrades: metrics.totalTrades,
      pnlHistory,
      dataCompleteness,
      dataWarning,
    },
  };
}

async function getAvailableAssets() {
  const data = await fundingAggregator.getAllRates();
  const symbols = [...new Set((data.rates || []).map(rate => rate.symbol))].sort();
  return symbols;
}

async function getAvailableExchanges() {
  const data = await fundingAggregator.getAllRates();
  const exchanges = [...new Set((data.rates || []).map(rate => rate.exchange))].sort();
  return exchanges;
}

async function getCurrentSpreads(asset = null) {
  const data = await fundingAggregator.getSpreadOpportunities();
  let spreads = data.spreads || [];
  if (asset) {
    spreads = spreads.filter(spread => spread.asset.toUpperCase() === asset.toUpperCase());
  }

  return spreads.map(spread => ({
    asset: spread.asset,
    exchangeA: spread.longExchange,
    exchangeB: spread.shortExchange,
    rateA: spread.longRate,
    rateB: spread.shortRate,
    spread: spread.spread,
    estimatedAPY: spread.estimatedAPY,
    direction: {
      long: spread.longExchange,
      short: spread.shortExchange,
    },
    timestamp: spread.lastUpdated,
  }));
}

async function getSpreadHistory(asset, period = '30d', exchanges = ['binance', 'bybit']) {
  const pair = normalizePair(asset);
  const { startTime, endTime } = getPeriodRange(period);

  const [exchangeA, exchangeB] = exchanges;
  const [ratesA, ratesB] = await Promise.all([
    fetchHistoricalRates(exchangeA, pair, startTime, endTime),
    fetchHistoricalRates(exchangeB, pair, startTime, endTime),
  ]);

  const mapA = new Map();
  ratesA.forEach(rate => {
    mapA.set(toBucket(new Date(rate.snapshotTime).getTime()), rate);
  });

  const history = [];
  ratesB.forEach(rate => {
    const bucket = toBucket(new Date(rate.snapshotTime).getTime());
    const rateA = mapA.get(bucket);
    if (!rateA) return;

    const spread = rate.fundingRate - rateA.fundingRate;
    history.push({
      timestamp: new Date(bucket).toISOString(),
      spread,
      rateA: rateA.fundingRate,
      rateB: rate.fundingRate,
      direction: {
        long: rateA.fundingRate > rate.fundingRate ? exchangeB : exchangeA,
        short: rateA.fundingRate > rate.fundingRate ? exchangeA : exchangeB,
      },
    });
  });

  history.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  return history;
}

module.exports = {
  runBacktest,
  getAvailableAssets,
  getAvailableExchanges,
  getCurrentSpreads,
  getSpreadHistory,
  hashConfig,
};
