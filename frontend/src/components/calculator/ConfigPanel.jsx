/**
 * ConfigPanel
 * 
 * Backtest configuration form.
 */

import React from 'react';

function ConfigPanel({
  config,
  assets,
  exchanges,
  onChange,
  onSubmit,
  isLoading,
}) {
  const handleChange = (field, value) => {
    onChange({ ...config, [field]: value });
  };

  const handleFeesChange = (field, value) => {
    onChange({
      ...config,
      fees: { ...config.fees, [field]: value },
    });
  };

  const exchangeOptions = exchanges.length > 0 ? exchanges : ['binance', 'bybit'];

  return (
    <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6 space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-white">Backtest Configuration</h2>
        <p className="text-sm text-gray-400 mt-1">Simulate funding rate arbitrage performance.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-xs text-gray-400 mb-2">Asset</label>
          <select
            value={config.asset}
            onChange={(e) => handleChange('asset', e.target.value)}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white"
          >
            {assets.length === 0 && <option value="">Loading assets...</option>}
            {assets.map((asset) => (
              <option key={asset} value={asset}>{asset}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-2">Long Exchange</label>
            <select
              value={config.longExchange}
              onChange={(e) => handleChange('longExchange', e.target.value)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white"
            >
              {exchangeOptions.map((exchange) => (
                <option key={exchange} value={exchange}>{exchange}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-2">Short Exchange</label>
            <select
              value={config.shortExchange}
              onChange={(e) => handleChange('shortExchange', e.target.value)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white"
            >
              {exchangeOptions.map((exchange) => (
                <option key={exchange} value={exchange}>{exchange}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-2">Capital (USD)</label>
            <input
              type="number"
              value={config.capital}
              onChange={(e) => handleChange('capital', Number(e.target.value))}
              min={100}
              max={1000000}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-2">Leverage</label>
            <input
              type="number"
              value={config.leverage}
              onChange={(e) => handleChange('leverage', Number(e.target.value))}
              min={1}
              max={10}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-2">Period</label>
          <select
            value={config.period}
            onChange={(e) => handleChange('period', e.target.value)}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white"
          >
            <option value="24h">24 Hours</option>
            <option value="7d">7 Days</option>
            <option value="30d">30 Days</option>
            <option value="90d">90 Days</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-2">Maker Fee (%)</label>
            <input
              type="number"
              value={config.fees.makerFee}
              onChange={(e) => handleFeesChange('makerFee', Number(e.target.value))}
              min={0}
              max={1}
              step={0.01}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-2">Taker Fee (%)</label>
            <input
              type="number"
              value={config.fees.takerFee}
              onChange={(e) => handleFeesChange('takerFee', Number(e.target.value))}
              min={0}
              max={1}
              step={0.01}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white"
            />
          </div>
          <div className="flex items-center gap-2 pt-6">
            <input
              type="checkbox"
              checked={config.fees.fundingFee}
              onChange={(e) => handleFeesChange('fundingFee', e.target.checked)}
              className="h-4 w-4"
            />
            <span className="text-sm text-gray-300">Include funding</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={isLoading}
        className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-60"
      >
        {isLoading ? 'Running backtest...' : 'Run Backtest'}
      </button>
    </div>
  );
}

export default ConfigPanel;
