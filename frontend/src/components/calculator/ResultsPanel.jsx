/**
 * ResultsPanel
 * 
 * Displays backtest metrics.
 */

import React from 'react';
import { formatCurrency, formatPercentage } from '../../utils/formatters';

function MetricCard({ label, value, helper, highlight }) {
  return (
    <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
      <p className="text-xs uppercase tracking-wide text-gray-500">{label}</p>
      <p className={`mt-2 text-xl font-semibold ${highlight || 'text-white'}`}>{value}</p>
      {helper && <p className="text-xs text-gray-500 mt-1">{helper}</p>}
    </div>
  );
}

function ResultsPanel({ result, error }) {
  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6">
        <p className="text-sm text-red-400">{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <p className="text-gray-400">Run a backtest to see metrics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white">Results</h3>
        <p className="text-sm text-gray-400 mt-1">Performance summary for the selected period.</p>
        {result.dataWarning && (
          <div className="mt-3 px-3 py-2 bg-amber-500/10 border border-amber-500/30 rounded-lg">
            <p className="text-xs text-amber-400">⚠️ {result.dataWarning}</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard
          label="Estimated APY"
          value={formatPercentage(result.estimatedAPY, { decimals: 2 })}
          highlight="text-emerald-400"
        />
        <MetricCard
          label="Win Rate"
          value={formatPercentage(result.winRate, { decimals: 1 })}
        />
        <MetricCard
          label="Max Drawdown"
          value={formatCurrency(result.maxDrawdown)}
        />
        <MetricCard
          label="Sharpe Ratio"
          value={result.sharpeRatio?.toFixed(2)}
        />
        <MetricCard
          label="Net P&L"
          value={formatCurrency(result.netPnL)}
          highlight={result.netPnL >= 0 ? 'text-emerald-400' : 'text-rose-400'}
        />
        <MetricCard
          label="Total Trades"
          value={result.totalTrades}
        />
      </div>
    </div>
  );
}

export default ResultsPanel;
