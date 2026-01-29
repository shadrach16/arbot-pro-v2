/**
 * Funding Rate WebSocket Service
 * 
 * Manages Socket.io connection for real-time funding rate updates.
 * Broadcasts to rooms: funding:all, funding:binance, funding:bybit, funding:spreads
 */

const socketIo = require('socket.io');
const fundingCache = require('./fundingCache');

let io = null;
const connectedClients = new Map();

/**
 * Initialize WebSocket server
 * @param {Object} server - HTTP server instance
 * @param {Object} options - Socket.io options
 */
function initializeWebSocket(server, options = {}) {
  io = socketIo(server, {
    cors: {
      origin: options.corsOrigin || '*',
      methods: ['GET', 'POST'],
    },
    path: '/ws/funding',
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Middleware for optional authentication
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      // Optional: validate token and attach user info
      socket.userId = socket.handshake.auth?.userId;
      socket.subscription = socket.handshake.auth?.subscription || 'free';
    } else {
      socket.subscription = 'free';
    }
    next();
  });

  // Connection handler
  io.on('connection', (socket) => {
    console.log(`[FundingWS] Client connected: ${socket.id}`);
    
    connectedClients.set(socket.id, {
      id: socket.id,
      userId: socket.userId,
      subscription: socket.subscription,
      rooms: new Set(),
      connectedAt: new Date(),
    });

    // Join default room
    socket.join('funding:all');
    connectedClients.get(socket.id).rooms.add('funding:all');

    // Handle room subscriptions
    socket.on('subscribe', (rooms) => {
      const roomList = Array.isArray(rooms) ? rooms : [rooms];
      const allowedRooms = ['funding:all', 'funding:binance', 'funding:bybit', 'funding:spreads'];
      
      roomList.forEach((room) => {
        if (allowedRooms.includes(room)) {
          // Check subscription for premium rooms
          if (room === 'funding:spreads' && socket.subscription === 'free') {
            socket.emit('error', { message: 'Spreads require Pro subscription' });
            return;
          }
          
          socket.join(room);
          connectedClients.get(socket.id)?.rooms.add(room);
        }
      });

      socket.emit('subscribed', { rooms: roomList.filter((r) => allowedRooms.includes(r)) });
    });

    // Handle room unsubscriptions
    socket.on('unsubscribe', (rooms) => {
      const roomList = Array.isArray(rooms) ? rooms : [rooms];
      
      roomList.forEach((room) => {
        socket.leave(room);
        connectedClients.get(socket.id)?.rooms.delete(room);
      });

      socket.emit('unsubscribed', { rooms: roomList });
    });

    // Handle manual refresh request
    socket.on('refresh', async () => {
      try {
        const rates = fundingCache.getCachedRates();
        socket.emit('funding:rates', rates);
      } catch (error) {
        socket.emit('error', { message: 'Failed to fetch rates' });
      }
    });

    // Handle ping for connection health
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: Date.now() });
    });

    // Handle disconnect
    socket.on('disconnect', (reason) => {
      console.log(`[FundingWS] Client disconnected: ${socket.id}, reason: ${reason}`);
      connectedClients.delete(socket.id);
    });

    // Send initial data
    sendInitialData(socket);
  });

  // Set up broadcast function for cache updates
  fundingCache.setBroadcastFunction(broadcastUpdate);

  console.log('[FundingWS] WebSocket server initialized');
  return io;
}

/**
 * Send initial data to newly connected client
 */
async function sendInitialData(socket) {
  try {
    const rates = fundingCache.getCachedRates();
    const summary = fundingCache.getCachedSummary();

    socket.emit('funding:initial', {
      rates,
      summary,
      timestamp: Date.now(),
    });

    // Send spreads if subscribed and authorized
    if (socket.subscription !== 'free') {
      const spreads = fundingCache.getCachedSpreads();
      socket.emit('funding:spreads', spreads);
    }
  } catch (error) {
    console.error('[FundingWS] Error sending initial data:', error);
  }
}

/**
 * Broadcast funding rate updates to all subscribed clients
 * @param {string} type - Update type: 'rates', 'spreads', 'summary'
 * @param {Object} data - Update data
 */
function broadcastUpdate(type, data) {
  if (!io) return;

  switch (type) {
    case 'rates':
      // Broadcast all rates
      io.to('funding:all').emit('funding:rates', data);
      
      // Also broadcast exchange-specific updates
      if (data.binance) {
        io.to('funding:binance').emit('funding:binance', data.binance);
      }
      if (data.bybit) {
        io.to('funding:bybit').emit('funding:bybit', data.bybit);
      }
      break;

    case 'spreads':
      // Broadcast spreads to Pro+ users only
      io.to('funding:spreads').emit('funding:spreads', data);
      break;

    case 'summary':
      // Broadcast summary to all
      io.to('funding:all').emit('funding:summary', data);
      break;

    case 'alert':
      // Broadcast alerts (high spread opportunities)
      io.to('funding:all').emit('funding:alert', data);
      break;

    default:
      io.to('funding:all').emit(`funding:${type}`, data);
  }
}

/**
 * Send alert for high spread opportunities
 * @param {Object} opportunity - The spread opportunity
 */
function sendSpreadAlert(opportunity) {
  if (!io) return;

  io.to('funding:spreads').emit('funding:alert', {
    type: 'high_spread',
    opportunity,
    timestamp: Date.now(),
  });
}

/**
 * Get connection statistics
 */
function getConnectionStats() {
  const stats = {
    totalConnections: connectedClients.size,
    freeUsers: 0,
    proUsers: 0,
    premiumUsers: 0,
    rooms: {},
  };

  connectedClients.forEach((client) => {
    switch (client.subscription) {
      case 'pro':
        stats.proUsers++;
        break;
      case 'premium':
        stats.premiumUsers++;
        break;
      default:
        stats.freeUsers++;
    }

    client.rooms.forEach((room) => {
      stats.rooms[room] = (stats.rooms[room] || 0) + 1;
    });
  });

  return stats;
}

/**
 * Close WebSocket server
 */
function closeWebSocket() {
  if (io) {
    io.close();
    io = null;
    connectedClients.clear();
    console.log('[FundingWS] WebSocket server closed');
  }
}

module.exports = {
  initializeWebSocket,
  broadcastUpdate,
  sendSpreadAlert,
  getConnectionStats,
  closeWebSocket,
  getIO: () => io,
};
