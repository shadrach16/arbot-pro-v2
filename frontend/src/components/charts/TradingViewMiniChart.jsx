/**
 * TradingViewMiniChart
 * 
 * Lightweight TradingView mini widget for cards.
 */

import React from 'react';

function TradingViewMiniChart({ symbol }) {
  const src = `https://s.tradingview.com/embed-widget/mini-symbol-overview/?symbol=${encodeURIComponent(symbol)}&locale=en&dateRange=1M&colorTheme=dark&isTransparent=true`;

  return (
    <div className="tradingview-widget-container w-full h-[200px]">
      <iframe
        title={`mini-chart-${symbol}`}
        src={src}
        width="100%"
        height="200"
        frameBorder="0"
        allowTransparency
      />
    </div>
  );
}

export default TradingViewMiniChart;
