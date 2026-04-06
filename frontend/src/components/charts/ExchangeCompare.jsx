/**
 * ExchangeCompare
 * 
 * Bar chart comparing average spreads by exchange pair.
 */

import React, { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

function ExchangeCompare({ history }) {
  const data = useMemo(() => {
    if (!history || !Array.isArray(history) || history.length === 0) return [];

    const grouped = history.reduce((acc, point) => {
      if (!point?.direction || typeof point.spread !== 'number' || !Number.isFinite(point.spread)) return acc;
      const key = `${point.direction?.long || 'long'}-${point.direction?.short || 'short'}`;
      if (!acc[key]) acc[key] = { label: key.replace('-', ' → '), values: [] };
      acc[key].values.push(point.spread * 100);
      return acc;
    }, {});

    return Object.values(grouped).map(item => {
      const validValues = item.values.filter(v => Number.isFinite(v));
      const avg = validValues.length > 0
        ? validValues.reduce((sum, v) => sum + v, 0) / validValues.length
        : 0;
      return {
        pair: item.label,
        avgSpread: Number.isFinite(avg) ? avg : 0,
      };
    });
  }, [history]);

  if (!data.length) {
    return (
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <p className="text-gray-400">Exchange comparison will appear after data loads.</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
      <h3 className="text-lg font-semibold text-white">Exchange Comparison</h3>
      <div className="h-[260px] mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
            <XAxis dataKey="pair" tick={{ fill: '#9ca3af', fontSize: 10 }} />
            <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} />
            <Tooltip
              formatter={(value) => `${value.toFixed(4)}%`}
              contentStyle={{ backgroundColor: '#111827', borderColor: '#1f2937' }}
              labelStyle={{ color: '#9ca3af' }}
            />
            <Bar dataKey="avgSpread" fill="#f97316" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default ExchangeCompare;
