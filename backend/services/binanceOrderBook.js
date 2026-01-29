/**
 * Binance Order Book Service
 * 
 * Fetches real-time order book data from Binance for supported trading pairs.
 * Supports both REST and WebSocket connections.
 */

const axios = require('axios');
const WebSocket = require('ws');
const { exchanges } = require('../config/exchanges');

// In-memory cache
const cache = {
  orderBooks: new Map(),    // symbol -> { data, timestamp }
  tickers: new Map(),       // symbol -> { data, timestamp }
};

const CACHE_TTL = {
  ORDER_BOOK: 5000,         // 5 seconds
  TICKER: 3000,             // 3 seconds
};

const BASE_URL = exchanges.binance.spot.baseUrl;
const WS_URL = 'wss://stream.binance.com:9443/ws';

// Active WebSocket connections
const wsConnections = new Map();
const wsSubscribers = new Map();

/**
 * Get order book via REST API
 * @param {string} symbol - Trading pair (e.g., 'BTCUSDT')
 * @param {number} depth - Number of levels (5, 10, 20, 50, 100, 500, 1000)
 * @returns {Promise<object>} Order book data
 */
async function getOrderBook(symbol, depth = 20) {
  const upperSymbol = symbol.toUpperCase();
  const cacheKey = `${upperSymbol}-${depth}`;
  
  // Check cache
  const cached = cache.orderBooks.get(cacheKey);
  if (cached && (Date.now() - cached.timestamp) < CACHE_TTL.ORDER_BOOK) {
    return cached.data;
  }

  try {
    const response = await axios.get(`${BASE_URL}/api/v3/depth`, {
      params: {
        symbol: upperSymbol,
        limit: depth,
      },
      timeout: 5000,
    });

    const orderBook = transformOrderBook(response.data, upperSymbol);

    cache.orderBooks.set(cacheKey, {
      data: orderBook,
      timestamp: Date.now(),
    });

    return orderBook;
  } catch (error) {
    console.error('[BinanceOrderBook] getOrderBook error:', error.message);
    
    // Return cached if available
    if (cached) return cached.data;
    throw error;
  }
}

/**
 * Transform raw order book data
 */
function transformOrderBook(data, symbol) {
  const bids = data.bids.map(([price, quantity]) => ({
    price: parseFloat(price),
    quantity: parseFloat(quantity),
    total: parseFloat(price) * parseFloat(quantity),
  }));

  const asks = data.asks.map(([price, quantity]) => ({
    price: parseFloat(price),
    quantity: parseFloat(quantity),
    total: parseFloat(price) * parseFloat(quantity),
  }));

  // Calculate cumulative volumes
  let bidCumulative = 0;
  const bidsWithCumulative = bids.map(bid => {
    bidCumulative += bid.quantity;
    return { ...bid, cumulative: bidCumulative };
  });

  let askCumulative = 0;
  const asksWithCumulative = asks.map(ask => {
    askCumulative += ask.quantity;
    return { ...ask, cumulative: askCumulative };
  });

  // Calculate spread
  const bestBid = bids[0]?.price || 0;
  const bestAsk = asks[0]?.price || 0;
  const spread = bestAsk - bestBid;
  const spreadPercent = bestBid > 0 ? (spread / bestBid) * 100 : 0;
  const midPrice = (bestBid + bestAsk) / 2;

  return {
    symbol,
    lastUpdateId: data.lastUpdateId,
    timestamp: Date.now(),
    
    bids: bidsWithCumulative,
    asks: asksWithCumulative,
    
    bestBid,
    bestAsk,
    spread,
    spreadPercent: parseFloat(spreadPercent.toFixed(4)),
    midPrice,
    
    // Depth totals
    totalBidVolume: bidCumulative,
    totalAskVolume: askCumulative,
    totalBidValue: bidsWithCumulative.reduce((sum, b) => sum + b.total, 0),
    totalAskValue: asksWithCumulative.reduce((sum, a) => sum + a.total, 0),
  };
}

/**
 * Get best bid and ask prices
 * @param {string} symbol - Trading pair
 * @returns {Promise<object>} Best bid/ask data
 */
async function getBestBidAsk(symbol) {
  try {
    const response = await axios.get(`${BASE_URL}/api/v3/ticker/bookTicker`, {
      params: { symbol: symbol.toUpperCase() },
      timeout: 5000,
    });

    return {
      symbol: response.data.symbol,
      bidPrice: parseFloat(response.data.bidPrice),
      bidQty: parseFloat(response.data.bidQty),
      askPrice: parseFloat(response.data.askPrice),
      askQty: parseFloat(response.data.askQty),
      spread: parseFloat(response.data.askPrice) - parseFloat(response.data.bidPrice),
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error('[BinanceOrderBook] getBestBidAsk error:', error.message);
    throw error;
  }
}

/**
 * Get 24h ticker statistics
 * @param {string} symbol - Trading pair
 * @returns {Promise<object>} Ticker data
 */
async function getTicker24h(symbol) {
  const upperSymbol = symbol.toUpperCase();
  
  // Check cache
  const cached = cache.tickers.get(upperSymbol);
  if (cached && (Date.now() - cached.timestamp) < CACHE_TTL.TICKER) {
    return cached.data;
  }

  try {
    const response = await axios.get(`${BASE_URL}/api/v3/ticker/24hr`, {
      params: { symbol: upperSymbol },
      timeout: 5000,
    });

    const ticker = {
      symbol: response.data.symbol,
      priceChange: parseFloat(response.data.priceChange),
      priceChangePercent: parseFloat(response.data.priceChangePercent),
      weightedAvgPrice: parseFloat(response.data.weightedAvgPrice),
      prevClosePrice: parseFloat(response.data.prevClosePrice),
      lastPrice: parseFloat(response.data.lastPrice),
      bidPrice: parseFloat(response.data.bidPrice),
      askPrice: parseFloat(response.data.askPrice),
      openPrice: parseFloat(response.data.openPrice),
      highPrice: parseFloat(response.data.highPrice),
      lowPrice: parseFloat(response.data.lowPrice),
      volume: parseFloat(response.data.volume),
      quoteVolume: parseFloat(response.data.quoteVolume),
      openTime: response.data.openTime,
      closeTime: response.data.closeTime,
      trades: response.data.count,
      timestamp: Date.now(),
    };

    cache.tickers.set(upperSymbol, {
      data: ticker,
      timestamp: Date.now(),
    });

    return ticker;
  } catch (error) {
    console.error('[BinanceOrderBook] getTicker24h error:', error.message);
    if (cached) return cached.data;
    throw error;
  }
}

/**
 * Get depth at a specific price level
 * @param {string} symbol - Trading pair
 * @param {number} targetPrice - Price level to check
 * @param {string} side - 'bid' or 'ask'
 * @returns {Promise<object>} Depth at price
 */
async function getDepthAtPrice(symbol, targetPrice, side = 'bid') {
  const orderBook = await getOrderBook(symbol, 100);
  
  const levels = side === 'bid' ? orderBook.bids : orderBook.asks;
  let cumulativeQty = 0;
  let cumulativeValue = 0;

  for (const level of levels) {
    if (side === 'bid' && level.price < targetPrice) break;
    if (side === 'ask' && level.price > targetPrice) break;
    
    cumulativeQty += level.quantity;
    cumulativeValue += level.total;
  }

  return {
    symbol,
    targetPrice,
    side,
    cumulativeQuantity: cumulativeQty,
    cumulativeValue,
    levelsConsumed: levels.findIndex(l => 
      side === 'bid' ? l.price < targetPrice : l.price > targetPrice
    ),
  };
}

/**
 * Calculate slippage for a given trade size
 * @param {string} symbol - Trading pair
 * @param {number} quantity - Trade quantity
 * @param {string} side - 'buy' or 'sell'
 * @returns {Promise<object>} Slippage calculation
 */
async function calculateSlippage(symbol, quantity, side = 'buy') {
  const orderBook = await getOrderBook(symbol, 100);
  
  const levels = side === 'buy' ? orderBook.asks : orderBook.bids;
  let remainingQty = quantity;
  let totalCost = 0;
  let levelsUsed = 0;

  for (const level of levels) {
    if (remainingQty <= 0) break;
    
    const fillQty = Math.min(remainingQty, level.quantity);
    totalCost += fillQty * level.price;
    remainingQty -= fillQty;
    levelsUsed++;
  }

  if (remainingQty > 0) {
    return {
      symbol,
      quantity,
      side,
      canFill: false,
      message: 'Insufficient liquidity',
    };
  }

  const avgPrice = totalCost / quantity;
  const bestPrice = side === 'buy' ? orderBook.bestAsk : orderBook.bestBid;
  const slippage = Math.abs(avgPrice - bestPrice) / bestPrice * 100;

  return {
    symbol,
    quantity,
    side,
    canFill: true,
    bestPrice,
    avgPrice,
    totalCost,
    slippagePercent: parseFloat(slippage.toFixed(4)),
    levelsUsed,
  };
}

/**
 * Subscribe to order book updates via WebSocket
 * @param {string} symbol - Trading pair
 * @param {function} callback - Callback for updates
 * @returns {string} Subscription ID
 */
function subscribeOrderBook(symbol, callback) {
  const upperSymbol = symbol.toUpperCase().toLowerCase();
  const streamName = `${upperSymbol}@depth20@100ms`;
  const subscriptionId = `${streamName}_${Date.now()}`;

  // Add subscriber
  if (!wsSubscribers.has(streamName)) {
    wsSubscribers.set(streamName, new Map());
  }
  wsSubscribers.get(streamName).set(subscriptionId, callback);

  // Create WebSocket if not exists
  if (!wsConnections.has(streamName)) {
    const ws = new WebSocket(`${WS_URL}/${streamName}`);
    
    ws.on('open', () => {
      console.log(`[BinanceWS] Connected to ${streamName}`);
    });

    ws.on('message', (data) => {
      try {
        const parsed = JSON.parse(data);
        const orderBook = {
          symbol: symbol.toUpperCase(),
          lastUpdateId: parsed.lastUpdateId,
          bids: parsed.bids.map(([price, qty]) => ({
            price: parseFloat(price),
            quantity: parseFloat(qty),
          })),
          asks: parsed.asks.map(([price, qty]) => ({
            price: parseFloat(price),
            quantity: parseFloat(qty),
          })),
          timestamp: Date.now(),
        };

        // Notify all subscribers
        wsSubscribers.get(streamName)?.forEach(cb => {
          try {
            cb(orderBook);
          } catch (e) {
            console.error('[BinanceWS] Callback error:', e.message);
          }
        });
      } catch (e) {
        console.error('[BinanceWS] Parse error:', e.message);
      }
    });

    ws.on('close', () => {
      console.log(`[BinanceWS] Disconnected from ${streamName}`);
      wsConnections.delete(streamName);
      
      // Auto-reconnect if there are subscribers
      if (wsSubscribers.get(streamName)?.size > 0) {
        setTimeout(() => {
          console.log(`[BinanceWS] Reconnecting to ${streamName}...`);
          // Resubscribe first subscriber
          const firstSub = wsSubscribers.get(streamName).entries().next().value;
          if (firstSub) {
            subscribeOrderBook(symbol, firstSub[1]);
          }
        }, 5000);
      }
    });

    ws.on('error', (error) => {
      console.error(`[BinanceWS] Error on ${streamName}:`, error.message);
    });

    wsConnections.set(streamName, ws);
  }

  return subscriptionId;
}

/**
 * Unsubscribe from order book updates
 * @param {string} subscriptionId - Subscription ID from subscribe
 */
function unsubscribeOrderBook(subscriptionId) {
  for (const [streamName, subscribers] of wsSubscribers.entries()) {
    if (subscribers.has(subscriptionId)) {
      subscribers.delete(subscriptionId);
      
      // Close WebSocket if no more subscribers
      if (subscribers.size === 0) {
        const ws = wsConnections.get(streamName);
        if (ws) {
          ws.close();
          wsConnections.delete(streamName);
        }
        wsSubscribers.delete(streamName);
      }
      
      return true;
    }
  }
  return false;
}

/**
 * Get all available trading pairs
 * @returns {Promise<string[]>} Array of symbols
 */
async function getSymbols() {
  try {
    const response = await axios.get(`${BASE_URL}/api/v3/exchangeInfo`, {
      timeout: 10000,
    });

    return response.data.symbols
      .filter(s => s.status === 'TRADING' && s.quoteAsset === 'USDT')
      .map(s => s.symbol);
  } catch (error) {
    console.error('[BinanceOrderBook] getSymbols error:', error.message);
    return [];
  }
}

/**
 * Clear cache
 */
function clearCache() {
  cache.orderBooks.clear();
  cache.tickers.clear();
}

/**
 * Close all WebSocket connections
 */
function closeAllConnections() {
  for (const [streamName, ws] of wsConnections.entries()) {
    ws.close();
    console.log(`[BinanceWS] Closed ${streamName}`);
  }
  wsConnections.clear();
  wsSubscribers.clear();
}

/**
 * Get connection statistics
 */
function getConnectionStats() {
  return {
    activeConnections: wsConnections.size,
    totalSubscribers: Array.from(wsSubscribers.values())
      .reduce((sum, subs) => sum + subs.size, 0),
    cachedOrderBooks: cache.orderBooks.size,
    cachedTickers: cache.tickers.size,
  };
}

module.exports = {
  getOrderBook,
  getBestBidAsk,
  getTicker24h,
  getDepthAtPrice,
  calculateSlippage,
  subscribeOrderBook,
  unsubscribeOrderBook,
  getSymbols,
  clearCache,
  closeAllConnections,
  getConnectionStats,
};
