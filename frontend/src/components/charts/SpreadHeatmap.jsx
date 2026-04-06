/**
 * SpreadHeatmap
 * 
 * Heatmap of spread intensity over time buckets.
 */

import React, { useMemo } from 'react';
import { formatPercentage } from '../../utils/formatters';

/**
 * Format timestamp to UTC date label
 */
function bucketLabel(timestamp) {
  const date = new Date(timestamp);
  // Use UTC to match backend aggregation
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

function getColor(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) return 'bg-gray-800';
  const clamped = Math.max(-0.5, Math.min(0.5, value));
  if (clamped > 0.2) return 'bg-emerald-500/70';
  if (clamped > 0.05) return 'bg-emerald-400/50';
  if (clamped > -0.05) return 'bg-gray-700';
  if (clamped > -0.2) return 'bg-rose-400/50';
  return 'bg-rose-500/70';
}

function SpreadHeatmap({ history }) {
  const data = useMemo(() => {
    if (!history || !Array.isArray(history) || history.length === 0) return [];

    const grouped = history.reduce((acc, point) => {
      if (!point?.timestamp || typeof point.spread !== 'number' || !Number.isFinite(point.spread)) return acc;
      const label = bucketLabel(point.timestamp);
      if (!acc[label]) acc[label] = [];
      acc[label].push(point.spread * 100);
      return acc;
    }, {});

    return Object.entries(grouped).map(([label, values]) => {
      const validValues = values.filter(v => Number.isFinite(v));
      const avg = validValues.length > 0
        ? validValues.reduce((sum, v) => sum + v, 0) / validValues.length
        : 0;
      return { label, avg: Number.isFinite(avg) ? avg : 0 };
    });
  }, [history]);

  if (!data.length) {
    return (
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <p className="text-gray-400">Heatmap will appear after data loads.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
      <h3 className="text-lg font-semibold text-white">Spread Heatmap</h3>
      <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
        {data.map(item => (
          <div key={item.label} className={`rounded-lg p-3 ${getColor(item.avg)}`}>
            <p className="text-[10px] text-gray-200">{item.label}</p>
            <p className="text-xs text-white font-semibold">
              {formatPercentage(item.avg, { decimals: 3 })}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SpreadHeatmap;
