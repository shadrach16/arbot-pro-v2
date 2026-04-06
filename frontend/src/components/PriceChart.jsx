import React, { useEffect, useRef, memo, useState } from 'react';

/**
 * TradingView Chart Widget Component
 * Embeds TradingView's advanced chart widget for real-time price visualization
 * 
 * @param {string} symbol - Trading pair symbol (e.g., "ETHUSD", "BTCUSD")
 * @param {string} theme - Chart theme ("dark" | "light")
 * @param {string} interval - Time interval ("1", "5", "15", "60", "D", "W")
 * @param {number} height - Chart height in pixels
 */
const TradingViewWidget = memo(({ 
  symbol = "BINANCE:ETHUSD", 
  theme = "dark",
  interval = "60",
  height = 400,
  containerClassName = ""
}) => {
  const containerRef = useRef(null);
  const scriptRef = useRef(null);

  useEffect(() => {
    // Cleanup previous widget if it exists
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }

    // Create widget container
    const widgetContainer = document.createElement('div');
    widgetContainer.className = 'tradingview-widget-container__widget';
    widgetContainer.style.height = `${height}px`;
    widgetContainer.style.width = '100%';
    
    if (containerRef.current) {
      containerRef.current.appendChild(widgetContainer);
    }

    // Create and load TradingView script
    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol: symbol,
      interval: interval,
      timezone: "Etc/UTC",
      theme: theme,
      style: "1",
      locale: "en",
      enable_publishing: false,
      backgroundColor: theme === "dark" ? "rgba(19, 19, 26, 1)" : "rgba(255, 255, 255, 1)",
      gridColor: theme === "dark" ? "rgba(56, 50, 65, 0.3)" : "rgba(0, 0, 0, 0.1)",
      hide_top_toolbar: false,
      hide_legend: false,
      save_image: false,
      calendar: false,
      hide_volume: false,
      support_host: "https://www.tradingview.com"
    });

    if (containerRef.current) {
      containerRef.current.appendChild(script);
      scriptRef.current = script;
    }

    // Cleanup on unmount
    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [symbol, theme, interval, height]);

  return (
    <div className={`tradingview-widget-container ${containerClassName}`}>
      <div ref={containerRef} style={{ height: `${height}px`, width: '100%' }} />
    </div>
  );
});

TradingViewWidget.displayName = 'TradingViewWidget';

/**
 * Price Chart Component with Token Selector
 * Provides a UI wrapper around TradingView widget with token selection
 */
const PriceChart = ({ 
  fromToken, 
  toToken, 
  className = "" 
}) => {
  // Map common tokens to TradingView symbols
  const getSymbol = (token) => {
    const symbolMap = {
      'ETH': 'BINANCE:ETHUSD',
      'WETH': 'BINANCE:ETHUSD',
      'BTC': 'BINANCE:BTCUSD',
      'WBTC': 'BINANCE:BTCUSD',
      'BNB': 'BINANCE:BNBUSD',
      'WBNB': 'BINANCE:BNBUSD',
      'MATIC': 'BINANCE:MATICUSD',
      'POL': 'BINANCE:MATICUSD',
      'SOL': 'BINANCE:SOLUSD',
      'USDT': 'BINANCE:USDTUSD',
      'USDC': 'BINANCE:USDCUSD',
      'DAI': 'COINBASE:DAIUSD',
      'LINK': 'BINANCE:LINKUSD',
      'UNI': 'BINANCE:UNIUSD',
      'AAVE': 'BINANCE:AAVEUSD',
      'CAKE': 'BINANCE:CAKEUSD',
      'AVAX': 'BINANCE:AVAXUSD',
      'DOGE': 'BINANCE:DOGEUSD',
      'SHIB': 'BINANCE:SHIBUSD',
    };
    
    return symbolMap[token?.symbol?.toUpperCase()] || 'BINANCE:ETHUSD';
  };

  const symbol = getSymbol(fromToken);

  return (
    <div className={`bg-[#13131a] rounded-2xl border border-[#383241] overflow-hidden ${className}`}>
      {/* Chart Header */}
      <div className="p-4 border-b border-[#383241] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img 
            src={fromToken?.icon} 
            alt={fromToken?.symbol}
            className="w-8 h-8 rounded-full"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/generic.svg";
            }}
          />
          <div>
            <h3 className="font-bold text-white">{fromToken?.symbol || 'ETH'}/USD</h3>
            <p className="text-xs text-[#b8add2]">{fromToken?.name || 'Ethereum'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {['1H', '4H', '1D', '1W'].map((tf) => (
            <button 
              key={tf}
              className="px-3 py-1 text-xs font-bold bg-[#27262c] text-[#b8add2] hover:text-[#1fc7d4] rounded-lg transition-colors"
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
      
      {/* TradingView Widget */}
      <TradingViewWidget 
        symbol={symbol}
        theme="dark"
        interval="60"
        height={350}
      />

      {/* Chart Footer */}
      <div className="p-3 border-t border-[#383241] text-center">
        <a 
          href={`https://www.tradingview.com/symbols/${symbol.replace(':', '-')}/`}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-[#6b617b] hover:text-[#1fc7d4] transition-colors"
        >
          View on TradingView →
        </a>
      </div>
    </div>
  );
};

/**
 * Mini Chart Component for Compact Display
 */
export const MiniChart = memo(({ symbol = "BINANCE:ETHUSD", height = 150 }) => {
  const containerRef = useRef(null);
  const [isReady, setIsReady] = useState(false);

  // Wait for DOM to be ready
  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isReady || !containerRef.current) return;

    // Clear previous content
    containerRef.current.innerHTML = '';

    // Create widget container div that TradingView expects
    const widgetDiv = document.createElement('div');
    widgetDiv.className = 'tradingview-widget-container__widget';
    widgetDiv.style.height = '100%';
    widgetDiv.style.width = '100%';
    containerRef.current.appendChild(widgetDiv);

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-mini-symbol-overview.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      symbol: symbol,
      width: "100%",
      height: height,
      locale: "en",
      dateRange: "1D",
      colorTheme: "dark",
      trendLineColor: "rgba(31, 199, 212, 1)",
      underLineColor: "rgba(31, 199, 212, 0.15)",
      underLineBottomColor: "rgba(31, 199, 212, 0)",
      isTransparent: true,
      autosize: true,
      largeChartUrl: ""
    });

    containerRef.current.appendChild(script);

    return () => {
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [symbol, height, isReady]);

  return (
    <div className="tradingview-widget-container" style={{ height: `${height}px` }}>
      <div ref={containerRef} style={{ height: '100%', width: '100%' }} />
    </div>
  );
});

MiniChart.displayName = 'MiniChart';

export { TradingViewWidget, PriceChart };
export default PriceChart;
