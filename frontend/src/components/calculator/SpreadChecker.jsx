/**
 * SpreadChecker
 * 
 * Displays current spreads between exchanges.
 */

import React from 'react';
import { formatPercentage } from '../../utils/formatters';

function SpreadChecker({ spreads, isLoading, asset }) {
  return (
    <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Spread Checker</h3>
          <p className="text-sm text-gray-400">Live funding spread for {asset || 'selected asset'}.</p>
        </div>
      </div>

      {isLoading ? (
        <p className="text-gray-400 mt-4">Loading spreads...</p>
      ) : spreads.length === 0 ? (
        <p className="text-gray-400 mt-4">No spread data available.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {spreads.map((spread, index) => (
            <div key={`${spread.exchangeA}-${spread.exchangeB}-${index}`} className="bg-gray-800/60 border border-gray-800 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">{spread.exchangeA} → {spread.exchangeB}</p>
                  <p className="text-xs text-gray-500">
                    Long {spread.direction.long} / Short {spread.direction.short}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-white">Spread</p>
                  <p className="text-lg font-semibold text-emerald-400">
                    {formatPercentage(spread.spread * 100, { decimals: 4 })}
                  </p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="text-xs text-gray-400">Rate A: {formatPercentage(spread.rateA * 100, { decimals: 4 })}</div>
                <div className="text-xs text-gray-400">Rate B: {formatPercentage(spread.rateB * 100, { decimals: 4 })}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SpreadChecker;
