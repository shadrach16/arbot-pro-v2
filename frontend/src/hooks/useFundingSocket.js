/**
 * useFundingSocket Hook
 * 
 * React hook for real-time funding rate updates via WebSocket.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_WS_URL || 'http://localhost:5000';
const SOCKET_PATH = '/ws/funding';

// Reconnection settings
const RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 3000;

export function useFundingSocket(options = {}) {
  const {
    autoConnect = true,
    rooms = ['funding:all'],
    onRatesUpdate,
    onSpreadsUpdate,
    onSummaryUpdate,
    onAlert,
    token,
    subscription = 'free',
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [rates, setRates] = useState([]);
  const [spreads, setSpreads] = useState([]);
  const [summary, setSummary] = useState(null);
  const socketRef = useRef(null);
  const reconnectAttempts = useRef(0);
  const reconnectTimeout = useRef(null);

  // Initialize socket connection
  const connect = useCallback(() => {
    if (socketRef.current?.connected) return;

    try {
      socketRef.current = io(SOCKET_URL, {
        path: SOCKET_PATH,
        auth: {
          token,
          subscription,
        },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: RECONNECT_ATTEMPTS,
        reconnectionDelay: RECONNECT_DELAY,
      });

      const socket = socketRef.current;

      // Connection events
      socket.on('connect', () => {
        console.log('[FundingSocket] Connected');
        setIsConnected(true);
        setConnectionError(null);
        reconnectAttempts.current = 0;

        // Subscribe to rooms
        if (rooms.length > 0) {
          socket.emit('subscribe', rooms);
        }
      });

      socket.on('disconnect', (reason) => {
        console.log('[FundingSocket] Disconnected:', reason);
        setIsConnected(false);

        if (reason === 'io server disconnect') {
          // Server initiated disconnect, try to reconnect
          socket.connect();
        }
      });

      socket.on('connect_error', (error) => {
        console.error('[FundingSocket] Connection error:', error);
        setConnectionError(error.message);
        setIsConnected(false);
      });

      // Initial data
      socket.on('funding:initial', (data) => {
        console.log('[FundingSocket] Received initial data');
        if (data.rates) {
          setRates(data.rates);
          onRatesUpdate?.(data.rates);
        }
        if (data.summary) {
          setSummary(data.summary);
          onSummaryUpdate?.(data.summary);
        }
        setLastUpdate(data.timestamp || Date.now());
      });

      // Rate updates
      socket.on('funding:rates', (data) => {
        setRates(data);
        setLastUpdate(Date.now());
        onRatesUpdate?.(data);
      });

      // Spread updates
      socket.on('funding:spreads', (data) => {
        setSpreads(data);
        setLastUpdate(Date.now());
        onSpreadsUpdate?.(data);
      });

      // Summary updates
      socket.on('funding:summary', (data) => {
        setSummary(data);
        onSummaryUpdate?.(data);
      });

      // Alerts
      socket.on('funding:alert', (data) => {
        console.log('[FundingSocket] Alert:', data);
        onAlert?.(data);
      });

      // Subscription confirmation
      socket.on('subscribed', (data) => {
        console.log('[FundingSocket] Subscribed to:', data.rooms);
      });

      // Error handling
      socket.on('error', (error) => {
        console.error('[FundingSocket] Error:', error);
        setConnectionError(error.message);
      });

      // Pong response
      socket.on('pong', (data) => {
        console.log('[FundingSocket] Pong received, latency:', Date.now() - data.timestamp, 'ms');
      });
    } catch (error) {
      console.error('[FundingSocket] Failed to connect:', error);
      setConnectionError(error.message);
    }
  }, [token, subscription, rooms, onRatesUpdate, onSpreadsUpdate, onSummaryUpdate, onAlert]);

  // Disconnect socket
  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    }
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
    }
  }, []);

  // Subscribe to additional rooms
  const subscribe = useCallback((roomsToJoin) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('subscribe', roomsToJoin);
    }
  }, []);

  // Unsubscribe from rooms
  const unsubscribe = useCallback((roomsToLeave) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('unsubscribe', roomsToLeave);
    }
  }, []);

  // Request manual refresh
  const refresh = useCallback(() => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('refresh');
    }
  }, []);

  // Send ping
  const ping = useCallback(() => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('ping');
    }
  }, []);

  // Auto-connect on mount
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect, connect, disconnect]);

  return {
    isConnected,
    connectionError,
    lastUpdate,
    rates,
    spreads,
    summary,
    connect,
    disconnect,
    subscribe,
    unsubscribe,
    refresh,
    ping,
  };
}

export default useFundingSocket;
