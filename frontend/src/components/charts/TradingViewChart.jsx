/**
 * TradingViewChart
 * 
 * Embeds TradingView advanced chart widget.
 */

import React, { useEffect, useRef, useCallback } from 'react';

function TradingViewChart({ symbol, interval = '60', theme = 'dark', style = '1' }) {
  const containerRef = useRef(null);
  const widgetRef = useRef(null);
  const scriptLoadedRef = useRef(false);

  const cleanupWidget = useCallback(() => {
    if (widgetRef.current) {
      try {
        if (typeof widgetRef.current.remove === 'function') {
          widgetRef.current.remove();
        }
      } catch (e) {
        // Widget may already be destroyed
      }
      widgetRef.current = null;
    }
    // Clear container contents to remove any leftover iframes
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initWidget = () => {
      if (!window.TradingView || !containerRef.current) return;

      cleanupWidget();

      try {
        widgetRef.current = new window.TradingView.widget({
          container_id: containerRef.current.id,
          symbol,
          interval,
          theme,
          style,
          locale: 'en',
          autosize: true,
          hide_side_toolbar: false,
          allow_symbol_change: false,
          withdateranges: true,
        });
      } catch (e) {
        console.error('TradingView widget init failed:', e);
      }
    };

    if (!window.TradingView && !scriptLoadedRef.current) {
      const existingScript = document.querySelector('script[src="https://s3.tradingview.com/tv.js"]');
      if (existingScript) {
        existingScript.addEventListener('load', initWidget);
        return () => {
          existingScript.removeEventListener('load', initWidget);
          cleanupWidget();
        };
      }

      scriptLoadedRef.current = true;
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/tv.js';
      script.async = true;
      script.onload = initWidget;
      document.head.appendChild(script);
    } else if (window.TradingView) {
      initWidget();
    }

    return () => {
      cleanupWidget();
    };
  }, [symbol, interval, theme, style, cleanupWidget]);

  return (
    <div className="w-full h-[420px]">
      <div
        id={`tv_${symbol.replace(/[^a-zA-Z0-9]/g, '')}_${interval}`}
        ref={containerRef}
        className="w-full h-full"
      />
    </div>
  );
}

export default TradingViewChart;
