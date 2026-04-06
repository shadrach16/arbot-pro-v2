/**
 * Sparkline
 * 
 * Simple mini line chart for inline metrics.
 */

import React from 'react';
import { ResponsiveContainer, LineChart, Line } from 'recharts';

function Sparkline({ data, positive = true }) {
  if (!data || data.length === 0) {
    return <div className="h-12 w-full bg-gray-800 rounded-lg" />;
  }

  return (
    <div className="h-12 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line
            type="monotone"
            dataKey="value"
            stroke={positive ? '#22c55e' : '#ef4444'}
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default Sparkline;
