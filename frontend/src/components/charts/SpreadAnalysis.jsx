/**
 * SpreadAnalysis
 * 
 * Charts for spread history analysis.
 */

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import ExchangeCompare from './ExchangeCompare';
import SpreadHeatmap from './SpreadHeatmap';

function ChartSkeleton({ title }) {
  return (
    <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6 animate-pulse">
      <div className="h-5 w-32 bg-gray-700 rounded" />
      <div className="h-[260px] mt-4 bg-gray-800/50 rounded-lg flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-2 border-gray-600 border-t-blue-500 rounded-full animate-spin" />
          <span className="text-xs text-gray-500">Loading {title}...</span>
        </div>
      </div>
    </div>
  );
}

function SpreadAnalysis({ history, isLoading = false }) {
  const chartData = useMemo(() => {
    if (!history || !Array.isArray(history) || history.length === 0) return [];
    return history
      .filter(point => point?.timestamp && typeof point.spread === 'number' && Number.isFinite(point.spread))
      .map(point => ({
        ...point,
        dateLabel: new Date(point.timestamp).toLocaleDateString(),
        spreadPercent: Number.isFinite(point.spread * 100) ? point.spread * 100 : 0,
      }));
  }, [history]);

  const distribution = useMemo(() => {
    if (!chartData.length) return [];
    const buckets = Array.from({ length: 10 }, (_, i) => ({
      bucket: `${(i - 5) * 0.1}%`,
      count: 0,
    }));

    chartData.forEach(point => {
      if (!Number.isFinite(point.spreadPercent)) return;
      const normalized = Math.max(-0.5, Math.min(0.4, point.spreadPercent));
      const index = Math.min(9, Math.max(0, Math.floor((normalized + 0.5) / 0.1)));
      buckets[index].count += 1;
    });

    return buckets;
  }, [chartData]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartSkeleton title="spread chart" />
        <ChartSkeleton title="distribution" />
        <ChartSkeleton title="comparison" />
        <ChartSkeleton title="heatmap" />
      </div>
    );
  }

  if (!history || history.length === 0) {
    return (
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <p className="text-gray-400">Spread history will appear after data loads.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white">Spread Over Time</h3>
        <div className="h-[260px] mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="dateLabel" tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <Tooltip
                formatter={(value) => `${value.toFixed(4)}%`}
                contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937' }}
                labelStyle={{ color: '#9ca3af' }}
              />
              <Line type="monotone" dataKey="spreadPercent" stroke="#60a5fa" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white">Spread Distribution</h3>
        <div className="h-[260px] mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={distribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="bucket" tick={{ fill: '#9ca3af', fontSize: 10 }} />
              <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <Tooltip
                formatter={(value) => value}
                contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937' }}
                labelStyle={{ color: '#9ca3af' }}
              />
              <Bar dataKey="count" fill="#a855f7" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <ExchangeCompare history={history} />
      <SpreadHeatmap history={history} />
    </div>
  );
}

export default SpreadAnalysis;
