/**
 * CalculatorDashboard
 * 
 * Main calculator layout combining configuration, results, and charts.
 */

import React, { useEffect, useState } from 'react';
import { calculatorApi } from '../../services/api';
import { useCalculatorAssets, useCalculatorExchanges, useSpreadData } from '../../hooks/useCalculator';
import { useSubscription } from '../../hooks/useSubscription';
import ConfigPanel from './ConfigPanel';
import ResultsPanel from './ResultsPanel';
import PnLChart from './PnLChart';
import SpreadChecker from './SpreadChecker';

function CalculatorDashboard() {
  const { subscription } = useSubscription();
  const { assets, isLoading: assetsLoading } = useCalculatorAssets();
  const { exchanges, isLoading: exchangesLoading } = useCalculatorExchanges();

  const [config, setConfig] = useState({
    asset: '',
    longExchange: 'binance',
    shortExchange: 'bybit',
    capital: 10000,
    leverage: 1,
    period: '30d',
    fees: {
      makerFee: 0.02,
      takerFee: 0.05,
      fundingFee: true,
    },
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!config.asset && assets.length > 0) {
      setConfig(prev => ({ ...prev, asset: assets[0] }));
    }
  }, [assets, config.asset]);

  useEffect(() => {
    if (exchanges.length > 0) {
      setConfig(prev => ({
        ...prev,
        longExchange: prev.longExchange || exchanges[0],
        shortExchange: prev.shortExchange || exchanges[1] || exchanges[0],
      }));
    }
  }, [exchanges]);

  const { spreads, isLoading: spreadsLoading } = useSpreadData(config.asset || assets[0]);

  const handleRunBacktest = async () => {
    setError('');

    if (!subscription?.features?.backtesting) {
      setError('Backtesting is available for Pro and Premium plans.');
      return;
    }

    if (!config.asset) {
      setError('Please select an asset.');
      return;
    }

    if (config.longExchange === config.shortExchange) {
      setError('Long and short exchanges must be different.');
      return;
    }

    setLoading(true);
    try {
      const response = await calculatorApi.runBacktest(config);
      setResult(response.data.data.result);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to run backtest');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-white">Backtest Calculator</h1>
        <p className="text-sm text-gray-400 mt-1">Test funding rate arbitrage strategies with historical data.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-6">
        <ConfigPanel
          config={config}
          assets={assets}
          exchanges={exchanges}
          onChange={setConfig}
          onSubmit={handleRunBacktest}
          isLoading={loading || assetsLoading || exchangesLoading}
        />

        <div className="space-y-6">
          <ResultsPanel result={result} error={error} />
          <PnLChart data={result?.pnlHistory} />
        </div>
      </div>

      <SpreadChecker spreads={spreads} isLoading={spreadsLoading} asset={config.asset} />
    </div>
  );
}

export default CalculatorDashboard;
