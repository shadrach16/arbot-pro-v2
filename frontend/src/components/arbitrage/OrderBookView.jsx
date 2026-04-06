/**
 * Order Book Visualization Component
 * 
 * Displays Binance order book data with depth chart and ladder view.
 * Supports real-time WebSocket updates.
 */

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';

// Format number with appropriate precision
const formatNumber = (num, decimals = 2) => {
  if (!num) return '0';
  if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(2)}K`;
  return num.toFixed(decimals);
};

// Format price with appropriate decimals
const formatPrice = (price, priceDecimals = 2) => {
  if (!price) return '0';
  if (price < 0.0001) return price.toExponential(2);
  if (price < 1) return price.toFixed(6);
  return price.toFixed(priceDecimals);
};

// Depth Chart Component
function DepthChart({ bids = [], asks = [], height = 200 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || bids.length === 0 || asks.length === 0) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const chartHeight = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, chartHeight);

    // Find max cumulative volume for scaling
    const maxBidCumulative = bids[bids.length - 1]?.cumulative || 1;
    const maxAskCumulative = asks[asks.length - 1]?.cumulative || 1;
    const maxCumulative = Math.max(maxBidCumulative, maxAskCumulative);

    // Price range
    const minBidPrice = bids[bids.length - 1]?.price || 0;
    const maxBidPrice = bids[0]?.price || 0;
    const minAskPrice = asks[0]?.price || 0;
    const maxAskPrice = asks[asks.length - 1]?.price || 0;
    
    const midPrice = (maxBidPrice + minAskPrice) / 2;
    const priceRange = Math.max(maxBidPrice - minBidPrice, maxAskPrice - minAskPrice) * 2;
    const minPrice = midPrice - priceRange / 2;
    const maxPrice = midPrice + priceRange / 2;

    // Helper to convert price to x coordinate
    const priceToX = (price) => ((price - minPrice) / (maxPrice - minPrice)) * width;
    
    // Helper to convert volume to y coordinate
    const volumeToY = (volume) => chartHeight - (volume / maxCumulative) * (chartHeight - 20);

    // Draw bid area (green)
    ctx.beginPath();
    ctx.moveTo(priceToX(bids[0].price), chartHeight);
    bids.forEach((bid) => {
      ctx.lineTo(priceToX(bid.price), volumeToY(bid.cumulative));
    });
    ctx.lineTo(priceToX(bids[bids.length - 1].price), chartHeight);
    ctx.closePath();
    
    const bidGradient = ctx.createLinearGradient(0, 0, 0, chartHeight);
    bidGradient.addColorStop(0, 'rgba(34, 197, 94, 0.6)');
    bidGradient.addColorStop(1, 'rgba(34, 197, 94, 0.1)');
    ctx.fillStyle = bidGradient;
    ctx.fill();

    // Draw bid line
    ctx.beginPath();
    bids.forEach((bid, i) => {
      if (i === 0) ctx.moveTo(priceToX(bid.price), volumeToY(bid.cumulative));
      else ctx.lineTo(priceToX(bid.price), volumeToY(bid.cumulative));
    });
    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw ask area (red)
    ctx.beginPath();
    ctx.moveTo(priceToX(asks[0].price), chartHeight);
    asks.forEach((ask) => {
      ctx.lineTo(priceToX(ask.price), volumeToY(ask.cumulative));
    });
    ctx.lineTo(priceToX(asks[asks.length - 1].price), chartHeight);
    ctx.closePath();
    
    const askGradient = ctx.createLinearGradient(0, 0, 0, chartHeight);
    askGradient.addColorStop(0, 'rgba(239, 68, 68, 0.6)');
    askGradient.addColorStop(1, 'rgba(239, 68, 68, 0.1)');
    ctx.fillStyle = askGradient;
    ctx.fill();

    // Draw ask line
    ctx.beginPath();
    asks.forEach((ask, i) => {
      if (i === 0) ctx.moveTo(priceToX(ask.price), volumeToY(ask.cumulative));
      else ctx.lineTo(priceToX(ask.price), volumeToY(ask.cumulative));
    });
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw mid price line
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.moveTo(priceToX(midPrice), 0);
    ctx.lineTo(priceToX(midPrice), chartHeight);
    ctx.strokeStyle = '#9CA3AF';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

  }, [bids, asks]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={600}
        height={height}
        className="w-full"
        style={{ height }}
      />
      <div className="absolute bottom-2 left-2 text-xs text-gray-500">Bids</div>
      <div className="absolute bottom-2 right-2 text-xs text-gray-500">Asks</div>
    </div>
  );
}

// Ladder View Row
function LadderRow({ side, price, quantity, total, cumulative, maxCumulative, priceDecimals }) {
  const barWidth = (cumulative / maxCumulative) * 100;
  const isBid = side === 'bid';
  
  return (
    <div className="relative group hover:bg-gray-50">
      {/* Background bar */}
      <div
        className={`absolute top-0 h-full transition-all ${
          isBid ? 'right-0 bg-green-100' : 'left-0 bg-red-100'
        }`}
        style={{ width: `${barWidth}%` }}
      />
      
      {/* Content */}
      <div className="relative grid grid-cols-3 gap-2 px-3 py-1.5 text-sm">
        <div className={`font-mono ${isBid ? 'text-green-600' : 'text-red-600'}`}>
          {formatPrice(price, priceDecimals)}
        </div>
        <div className="text-gray-700 text-right font-mono">
          {formatNumber(quantity, 4)}
        </div>
        <div className="text-gray-500 text-right font-mono">
          {formatNumber(total, 2)}
        </div>
      </div>
    </div>
  );
}

export default function OrderBookView({
  symbol = 'BTCUSDT',
  orderBook = null,
  loading = false,
  onSymbolChange,
  onRefresh,
  showDepthChart = true,
  maxRows = 15,
}) {
  const [view, setView] = useState('ladder'); // 'ladder' | 'depth'
  const [priceDecimals, setPriceDecimals] = useState(2);

  // Calculate max cumulative for bar widths
  const maxCumulative = useMemo(() => {
    if (!orderBook) return 1;
    const maxBid = orderBook.bids?.[orderBook.bids.length - 1]?.cumulative || 0;
    const maxAsk = orderBook.asks?.[orderBook.asks.length - 1]?.cumulative || 0;
    return Math.max(maxBid, maxAsk, 1);
  }, [orderBook]);

  // Determine price decimals based on price magnitude
  useEffect(() => {
    if (orderBook?.midPrice) {
      if (orderBook.midPrice < 0.001) setPriceDecimals(8);
      else if (orderBook.midPrice < 1) setPriceDecimals(6);
      else if (orderBook.midPrice < 100) setPriceDecimals(4);
      else setPriceDecimals(2);
    }
  }, [orderBook?.midPrice]);

  // Limit displayed rows
  const displayedBids = useMemo(() => 
    orderBook?.bids?.slice(0, maxRows) || [], [orderBook, maxRows]);
  const displayedAsks = useMemo(() => 
    orderBook?.asks?.slice(0, maxRows) || [], [orderBook, maxRows]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-gray-900">Order Book</h3>
            {symbol && (
              <span className="px-2 py-1 bg-gray-100 rounded text-sm font-mono">
                {symbol}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {/* View toggle */}
            {showDepthChart && (
              <div className="flex bg-gray-100 rounded-lg p-0.5">
                <button
                  onClick={() => setView('ladder')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    view === 'ladder'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Ladder
                </button>
                <button
                  onClick={() => setView('depth')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    view === 'depth'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Depth
                </button>
              </div>
            )}
            
            {/* Refresh button */}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={loading}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg disabled:opacity-50"
              >
                <svg 
                  className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Spread info */}
        {orderBook && (
          <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
            <span>Spread: <span className="font-mono text-gray-700">{formatPrice(orderBook.spread, priceDecimals)} ({orderBook.spreadPercent?.toFixed(4)}%)</span></span>
            <span>Mid: <span className="font-mono text-gray-700">{formatPrice(orderBook.midPrice, priceDecimals)}</span></span>
          </div>
        )}
      </div>

      {/* Loading state */}
      {loading && !orderBook && (
        <div className="p-12 flex flex-col items-center justify-center">
          <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="mt-3 text-sm text-gray-500">Loading order book...</p>
        </div>
      )}

      {/* Depth Chart View */}
      {!loading && orderBook && view === 'depth' && showDepthChart && (
        <div className="p-4">
          <DepthChart 
            bids={orderBook.bids || []} 
            asks={orderBook.asks || []} 
            height={250}
          />
          
          {/* Legend */}
          <div className="mt-3 flex justify-center gap-6 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 bg-green-500 rounded" />
              <span className="text-gray-600">Bids ({formatNumber(orderBook.totalBidVolume, 2)})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 bg-red-500 rounded" />
              <span className="text-gray-600">Asks ({formatNumber(orderBook.totalAskVolume, 2)})</span>
            </div>
          </div>
        </div>
      )}

      {/* Ladder View */}
      {!loading && orderBook && view === 'ladder' && (
        <div className="grid grid-cols-2 divide-x divide-gray-200">
          {/* Bids */}
          <div>
            <div className="grid grid-cols-3 gap-2 px-3 py-2 bg-gray-50 text-xs font-medium text-gray-500 border-b border-gray-200">
              <div>Price (USD)</div>
              <div className="text-right">Amount</div>
              <div className="text-right">Total</div>
            </div>
            <div className="divide-y divide-gray-100">
              {displayedBids.length > 0 ? (
                displayedBids.map((bid, i) => (
                  <LadderRow
                    key={i}
                    side="bid"
                    price={bid.price}
                    quantity={bid.quantity}
                    total={bid.total}
                    cumulative={bid.cumulative}
                    maxCumulative={maxCumulative}
                    priceDecimals={priceDecimals}
                  />
                ))
              ) : (
                <div className="py-8 text-center text-gray-400 text-sm">No bids</div>
              )}
            </div>
          </div>

          {/* Asks */}
          <div>
            <div className="grid grid-cols-3 gap-2 px-3 py-2 bg-gray-50 text-xs font-medium text-gray-500 border-b border-gray-200">
              <div>Price (USD)</div>
              <div className="text-right">Amount</div>
              <div className="text-right">Total</div>
            </div>
            <div className="divide-y divide-gray-100">
              {displayedAsks.length > 0 ? (
                displayedAsks.map((ask, i) => (
                  <LadderRow
                    key={i}
                    side="ask"
                    price={ask.price}
                    quantity={ask.quantity}
                    total={ask.total}
                    cumulative={ask.cumulative}
                    maxCumulative={maxCumulative}
                    priceDecimals={priceDecimals}
                  />
                ))
              ) : (
                <div className="py-8 text-center text-gray-400 text-sm">No asks</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Summary footer */}
      {orderBook && (
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 grid grid-cols-2 gap-4 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-500">Total Bid Volume:</span>
            <span className="font-mono text-green-600">{formatNumber(orderBook.totalBidVolume, 2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Total Ask Volume:</span>
            <span className="font-mono text-red-600">{formatNumber(orderBook.totalAskVolume, 2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Bid Value:</span>
            <span className="font-mono text-gray-700">${formatNumber(orderBook.totalBidValue, 0)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Ask Value:</span>
            <span className="font-mono text-gray-700">${formatNumber(orderBook.totalAskValue, 0)}</span>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !orderBook && (
        <div className="p-12 text-center text-gray-500">
          <svg className="mx-auto w-12 h-12 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="mt-3 font-medium">No order book data</p>
          <p className="text-sm">Select a trading pair to view the order book</p>
        </div>
      )}
    </div>
  );
}
