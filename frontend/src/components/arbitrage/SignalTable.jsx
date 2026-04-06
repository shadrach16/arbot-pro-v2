/**
 * Arbitrage Signal Table Component
 * 
 * Displays arbitrage opportunities in a sortable, filterable table.
 * Shows DEX vs CEX price differences, spreads, and security scores.
 */

import React, { useState, useMemo, useCallback } from 'react';

// Network configuration
const NETWORKS = {
  ethereum: { name: 'Ethereum', color: '#627EEA', icon: '⟠' },
  bsc: { name: 'BSC', color: '#F0B90B', icon: '⛓' },
  polygon: { name: 'Polygon', color: '#8247E5', icon: '⬡' },
  arbitrum: { name: 'Arbitrum', color: '#28A0F0', icon: '🔷' },
  optimism: { name: 'Optimism', color: '#FF0420', icon: '🔴' },
  avalanche: { name: 'Avalanche', color: '#E84142', icon: '🔺' },
  base: { name: 'Base', color: '#0052FF', icon: '🔵' },
};

// Security score badge colors
const getSecurityBadge = (score) => {
  if (score >= 80) return { label: 'Safe', color: 'bg-green-100 text-green-800 border-green-200' };
  if (score >= 60) return { label: 'Medium', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' };
  if (score >= 40) return { label: 'Risky', color: 'bg-orange-100 text-orange-800 border-orange-200' };
  return { label: 'Danger', color: 'bg-red-100 text-red-800 border-red-200' };
};

// Format currency
const formatCurrency = (value, decimals = 2) => {
  if (!value) return '$0.00';
  if (value >= 1000000) return `$${(value / 1000000).toFixed(2)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(2)}K`;
  return `$${value.toFixed(decimals)}`;
};

// Format price with appropriate decimals
const formatPrice = (price) => {
  if (!price) return '$0';
  if (price < 0.0001) return `$${price.toExponential(2)}`;
  if (price < 1) return `$${price.toFixed(6)}`;
  if (price < 100) return `$${price.toFixed(4)}`;
  return `$${price.toFixed(2)}`;
};

// Format percentage
const formatPercent = (value, showSign = true) => {
  if (!value) return '0%';
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
};

export default function SignalTable({ 
  signals = [], 
  loading = false, 
  onSignalClick,
  onRefresh,
  selectedNetwork = 'all',
  onNetworkChange,
}) {
  const [sortField, setSortField] = useState('spreadPercent');
  const [sortDirection, setSortDirection] = useState('desc');
  const [searchQuery, setSearchQuery] = useState('');

  // Handle column sort
  const handleSort = useCallback((field) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  }, [sortField]);

  // Filter and sort signals
  const filteredSignals = useMemo(() => {
    let result = [...signals];
    
    // Filter by network
    if (selectedNetwork !== 'all') {
      result = result.filter(s => s.network === selectedNetwork);
    }
    
    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(s => 
        s.asset?.toLowerCase().includes(query) ||
        s.dexName?.toLowerCase().includes(query)
      );
    }
    
    // Sort
    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      // Handle undefined values
      if (aVal === undefined) aVal = 0;
      if (bVal === undefined) bVal = 0;
      
      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1;
      }
      return aVal < bVal ? 1 : -1;
    });
    
    return result;
  }, [signals, selectedNetwork, searchQuery, sortField, sortDirection]);

  // Sort indicator
  const SortIcon = ({ field }) => (
    <span className="ml-1 text-gray-400">
      {sortField === field ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
    </span>
  );

  // Column header component
  const ColumnHeader = ({ field, children, className = '' }) => (
    <th
      className={`px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider cursor-pointer hover:bg-gray-900/60 select-none ${className}`}
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center">
        {children}
        <SortIcon field={field} />
      </div>
    </th>
  );

  // Network tabs
  const networkCounts = useMemo(() => {
    const counts = { all: signals.length };
    signals.forEach(s => {
      counts[s.network] = (counts[s.network] || 0) + 1;
    });
    return counts;
  }, [signals]);

  return (
    <div className="bg-gray-900/70 rounded-xl border border-gray-800 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">
            Arbitrage Opportunities
          </h2>
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search token..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 px-3 py-2 pl-9 text-sm border border-gray-700 rounded-lg bg-gray-900 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            {/* Refresh button */}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={loading}
                className="px-3 py-2 text-sm font-medium text-gray-200 bg-gray-900 border border-gray-700 rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Scanning...
                  </span>
                ) : 'Refresh'}
              </button>
            )}
          </div>
        </div>

        {/* Network tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => onNetworkChange?.('all')}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${
              selectedNetwork === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            All ({networkCounts.all || 0})
          </button>
          {Object.entries(NETWORKS).map(([key, network]) => (
            <button
              key={key}
              onClick={() => onNetworkChange?.(key)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                selectedNetwork === key
                  ? 'text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
              style={selectedNetwork === key ? { backgroundColor: network.color } : {}}
            >
              <span>{network.icon}</span>
              {network.name} ({networkCounts[key] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto hidden md:block">
        <table className="min-w-full divide-y divide-gray-800">
          <thead className="bg-gray-900/60">
            <tr>
              <ColumnHeader field="asset">Token</ColumnHeader>
              <ColumnHeader field="network">Network</ColumnHeader>
              <ColumnHeader field="dexPrice" className="hidden lg:table-cell">DEX Price</ColumnHeader>
              <ColumnHeader field="cexPrice" className="hidden lg:table-cell">CEX Price</ColumnHeader>
              <ColumnHeader field="spreadPercent">Spread</ColumnHeader>
              <ColumnHeader field="netProfit" className="hidden xl:table-cell">Est. Profit</ColumnHeader>
              <ColumnHeader field="liquidityUsd" className="hidden xl:table-cell">Liquidity</ColumnHeader>
              <ColumnHeader field="securityScore" className="hidden md:table-cell">Security</ColumnHeader>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-transparent divide-y divide-gray-800">
            {loading && signals.length === 0 ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-4 py-4"><div className="h-4 bg-gray-800 rounded w-20" /></td>
                  <td className="px-4 py-4"><div className="h-4 bg-gray-800 rounded w-16" /></td>
                  <td className="px-4 py-4 hidden lg:table-cell"><div className="h-4 bg-gray-800 rounded w-16" /></td>
                  <td className="px-4 py-4 hidden lg:table-cell"><div className="h-4 bg-gray-800 rounded w-16" /></td>
                  <td className="px-4 py-4"><div className="h-4 bg-gray-800 rounded w-14" /></td>
                  <td className="px-4 py-4 hidden xl:table-cell"><div className="h-4 bg-gray-800 rounded w-14" /></td>
                  <td className="px-4 py-4 hidden xl:table-cell"><div className="h-4 bg-gray-800 rounded w-16" /></td>
                  <td className="px-4 py-4 hidden md:table-cell"><div className="h-4 bg-gray-800 rounded w-16" /></td>
                  <td className="px-4 py-4"><div className="h-4 bg-gray-800 rounded w-12" /></td>
                </tr>
              ))
            ) : filteredSignals.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                  <div className="flex flex-col items-center gap-2">
                    <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="font-medium">No opportunities found</p>
                    <p className="text-sm">Try adjusting your filters or check back later</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredSignals.map((signal) => {
                const network = NETWORKS[signal.network] || { name: signal.network, color: '#888', icon: '⛓' };
                const securityBadge = getSecurityBadge(signal.securityScore);
                const spreadColor = signal.spreadPercent > 0 ? 'text-green-400' : 'text-red-400';

                return (
                  <tr
                    key={signal.id}
                    className="hover:bg-gray-900/60 cursor-pointer transition-colors"
                    onClick={() => onSignalClick?.(signal)}
                  >
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-sm font-medium text-gray-200">
                          {signal.asset?.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-medium text-white">{signal.asset}</div>
                          <div className="text-xs text-gray-500">{signal.dexName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-white"
                        style={{ backgroundColor: network.color }}
                      >
                        {network.icon} {network.name}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-100 hidden lg:table-cell">
                      {formatPrice(signal.dexPrice)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-100 hidden lg:table-cell">
                      {formatPrice(signal.cexPrice)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className={`text-sm font-medium ${spreadColor}`}>
                        {formatPercent(signal.spreadPercent)}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap hidden xl:table-cell">
                      <span className={`text-sm font-medium ${signal.isProfitable ? 'text-green-400' : 'text-gray-500'}`}>
                        {signal.isProfitable ? formatCurrency(signal.netProfit) : 'Unprofitable'}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-400 hidden xl:table-cell">
                      {formatCurrency(signal.liquidityUsd)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap hidden md:table-cell">
                      <div className="flex items-center gap-2">
                        {signal.isHoneypot ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-500/15 text-red-300 border border-red-500/30">
                            🍯 Honeypot
                          </span>
                        ) : (
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${securityBadge.color}`}>
                            {signal.securityScore}/100
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSignalClick?.(signal);
                        }}
                        className="text-blue-300 hover:text-blue-200 text-sm font-medium"
                      >
                        Details →
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile card stack */}
      <div className="md:hidden space-y-3 p-4">
        {loading ? (
          <div className="text-center text-gray-400">Loading signals...</div>
        ) : filteredSignals.length === 0 ? (
          <div className="text-center text-gray-400">No signals available</div>
        ) : (
          filteredSignals.map((signal) => (
            <div
              key={signal.id}
              className="bg-gray-900/70 border border-gray-800 rounded-xl p-4"
              onClick={() => onSignalClick?.(signal)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSignalClick?.(signal)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold">{signal.asset}</p>
                  <p className="text-xs text-gray-500">{signal.dexName}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSecurityBadge(signal.securityScore).color}`}>
                  {getSecurityBadge(signal.securityScore).label}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-500">Spread</p>
                  <p className="text-green-400 font-medium">{formatPercent(signal.spreadPercent)}</p>
                </div>
                <div>
                  <p className="text-gray-500">Liquidity</p>
                  <p className="text-gray-200">{formatCurrency(signal.liquidityUsd)}</p>
                </div>
                <div>
                  <p className="text-gray-500">DEX Price</p>
                  <p className="text-gray-200">{formatPrice(signal.dexPrice)}</p>
                </div>
                <div>
                  <p className="text-gray-500">CEX Price</p>
                  <p className="text-gray-200">{formatPrice(signal.cexPrice)}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      {filteredSignals.length > 0 && (
        <div className="px-6 py-3 bg-gray-900/60 border-t border-gray-800 text-sm text-gray-400">
          Showing {filteredSignals.length} of {signals.length} opportunities
        </div>
      )}
    </div>
  );
}
