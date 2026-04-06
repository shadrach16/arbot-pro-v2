/**
 * ChartControls
 * 
 * Controls for TradingView chart.
 */

import React from 'react';

const INTERVALS = [
  { value: '1', label: '1m' },
  { value: '5', label: '5m' },
  { value: '15', label: '15m' },
  { value: '60', label: '1h' },
  { value: '240', label: '4h' },
  { value: '1D', label: '1d' },
];

const STYLES = [
  { value: '1', label: 'Candles' },
  { value: '3', label: 'Line' },
  { value: '8', label: 'Area' },
];

function ChartControls({ symbol, symbols, interval, style, onSymbolChange, onIntervalChange, onStyleChange }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <select
        value={symbol}
        onChange={(e) => onSymbolChange(e.target.value)}
        className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
      >
        {symbols.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>
      <select
        value={interval}
        onChange={(e) => onIntervalChange(e.target.value)}
        className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
      >
        {INTERVALS.map((item) => (
          <option key={item.value} value={item.value}>{item.label}</option>
        ))}
      </select>
      <select
        value={style}
        onChange={(e) => onStyleChange(e.target.value)}
        className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
      >
        {STYLES.map((item) => (
          <option key={item.value} value={item.value}>{item.label}</option>
        ))}
      </select>
    </div>
  );
}

export default ChartControls;
