/**
 * PnLChart
 * 
 * Visualizes cumulative and interval P&L.
 */

import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  ComposedChart,
  Bar,
} from 'recharts';
import { formatCurrency } from '../../utils/formatters';

const VIEW_OPTIONS = {
  CUMULATIVE: 'cumulative',
  DAILY: 'daily',
};

function formatDate(value) {
  const date = new Date(value);
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function PnLChart({ data }) {
  const [view, setView] = useState(VIEW_OPTIONS.CUMULATIVE);

  const chartData = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) return [];
    return data
      .filter(point => point?.timestamp)
      .map(point => ({
        ...point,
        dateLabel: formatDate(point.timestamp),
        cumulativePnL: Number.isFinite(point.cumulativePnL) ? point.cumulativePnL : 0,
        dailyPnL: Number.isFinite(point.dailyPnL) ? point.dailyPnL : 0,
      }));
  }, [data]);

  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <p className="text-gray-400">P&L chart will appear after a backtest run.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">P&L Chart</h3>
          <p className="text-sm text-gray-400">Track cumulative and interval performance.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView(VIEW_OPTIONS.CUMULATIVE)}
            className={`px-3 py-1.5 rounded-full text-sm ${
              view === VIEW_OPTIONS.CUMULATIVE ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400'
            }`}
          >
            Cumulative
          </button>
          <button
            type="button"
            onClick={() => setView(VIEW_OPTIONS.DAILY)}
            className={`px-3 py-1.5 rounded-full text-sm ${
              view === VIEW_OPTIONS.DAILY ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400'
            }`}
          >
            Interval P&L
          </button>
        </div>
      </div>

      <div className="h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          {view === VIEW_OPTIONS.CUMULATIVE ? (
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="dateLabel" tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <Tooltip
                formatter={(value) => formatCurrency(value)}
                contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937' }}
                labelStyle={{ color: '#9ca3af' }}
              />
              <Area
                type="monotone"
                dataKey="cumulativePnL"
                stroke="#22c55e"
                fill="#22c55e"
                fillOpacity={0.2}
              />
              <Line
                type="monotone"
                dataKey="cumulativePnL"
                stroke="#22c55e"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          ) : (
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="dateLabel" tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <Tooltip
                formatter={(value) => formatCurrency(value)}
                contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937' }}
                labelStyle={{ color: '#9ca3af' }}
              />
              <Bar dataKey="dailyPnL" fill="#60a5fa" radius={[4, 4, 0, 0]} />
            </ComposedChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default PnLChart;
