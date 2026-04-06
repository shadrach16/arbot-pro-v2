import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { futuresApi } from '../../services/api';

// Risk Score Badge
const RiskBadge = ({ score }) => {
  const configs = {
    1: { bg: 'bg-green-500/20', text: 'text-green-400', label: 'Very Low' },
    2: { bg: 'bg-green-500/10', text: 'text-green-300', label: 'Low' },
    3: { bg: 'bg-yellow-500/20', text: 'text-yellow-400', label: 'Medium' },
    4: { bg: 'bg-orange-500/20', text: 'text-orange-400', label: 'High' },
    5: { bg: 'bg-red-500/20', text: 'text-red-400', label: 'Very High' },
  };

  const config = configs[score] || configs[3];

  return (
    <span className={`${config.bg} ${config.text} px-2 py-1 rounded text-xs font-medium`}>
      Risk: {config.label}
    </span>
  );
};

// Exchange Logo/Badge
const ExchangeLogo = ({ exchange, type }) => {
  const colors = {
    binance: 'bg-yellow-500',
    bybit: 'bg-orange-500',
    okx: 'bg-blue-500',
    dydx: 'bg-purple-500',
  };

  const typeColors = {
    long: 'border-green-500',
    short: 'border-red-500',
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`w-10 h-10 rounded-full ${colors[exchange] || 'bg-gray-500'} flex items-center justify-center text-white font-bold text-sm border-2 ${typeColors[type]}`}
      >
        {exchange?.charAt(0).toUpperCase()}
      </div>
      <span className="text-xs text-gray-400 capitalize">{exchange}</span>
      <span className={`text-xs font-medium ${type === 'long' ? 'text-green-400' : 'text-red-400'}`}>
        {type.toUpperCase()}
      </span>
    </div>
  );
};

// Arrow between exchanges
const ArrowIndicator = ({ spread }) => {
  return (
    <div className="flex flex-col items-center justify-center px-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-0.5 bg-gradient-to-r from-green-500 to-red-500"></div>
        <svg className="w-4 h-4 text-primary" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </div>
      <span className="text-xs text-gray-400 mt-1">Spread</span>
      <span className="text-sm font-bold text-primary">{(spread * 100).toFixed(4)}%</span>
    </div>
  );
};

// Opportunity Card
const OpportunityCard = ({ opportunity, onClick }) => {
  const {
    asset,
    longExchange,
    shortExchange,
    longRate,
    shortRate,
    spread,
    estimatedAPY,
    riskScore,
    longNextFunding,
    shortNextFunding,
    isOpportunity,
  } = opportunity;

  return (
    <div
      onClick={() => onClick?.(opportunity)}
      className={`bg-dark-card border rounded-xl p-4 hover:border-primary/50 transition cursor-pointer ${
        isOpportunity ? 'border-green-500/30' : 'border-dark-border'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-white">{asset}</span>
          {isOpportunity && (
            <span className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded text-xs font-medium">
              OPPORTUNITY
            </span>
          )}
        </div>
        <RiskBadge score={riskScore} />
      </div>

      {/* Exchange comparison */}
      <div className="flex items-center justify-between mb-4">
        <ExchangeLogo exchange={longExchange} type="long" />
        <ArrowIndicator spread={spread} />
        <ExchangeLogo exchange={shortExchange} type="short" />
      </div>

      {/* Rate details */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-dark-bg rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">Long Rate ({longExchange})</div>
          <div className={`font-mono font-bold ${parseFloat(longRate) < 0 ? 'text-red-400' : 'text-green-400'}`}>
            {(parseFloat(longRate) * 100).toFixed(4)}%
          </div>
        </div>
        <div className="bg-dark-bg rounded-lg p-3">
          <div className="text-xs text-gray-400 mb-1">Short Rate ({shortExchange})</div>
          <div className={`font-mono font-bold ${parseFloat(shortRate) > 0 ? 'text-green-400' : 'text-red-400'}`}>
            {(parseFloat(shortRate) * 100).toFixed(4)}%
          </div>
        </div>
      </div>

      {/* APY and next funding */}
      <div className="flex items-center justify-between pt-3 border-t border-dark-border">
        <div>
          <div className="text-xs text-gray-400">Estimated APY</div>
          <div className="text-lg font-bold text-primary">{estimatedAPY?.toFixed(1)}%</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-400">Next Funding</div>
          <div className="text-sm text-gray-300">
            {new Date(longNextFunding || shortNextFunding).toLocaleTimeString()}
          </div>
        </div>
      </div>
    </div>
  );
};

// Filter Panel
const FilterPanel = ({ filters, onChange }) => {
  return (
    <div className="bg-dark-card border border-dark-border rounded-xl p-4 mb-6">
      <h3 className="text-white font-medium mb-4">Filters</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Min Spread */}
        <div>
          <label className="text-sm text-gray-400 block mb-2">Min Spread (%)</label>
          <input
            type="number"
            step="0.01"
            value={filters.minSpread}
            onChange={(e) => onChange({ ...filters, minSpread: e.target.value })}
            className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-white focus:outline-none focus:border-primary"
            placeholder="0.01"
          />
        </div>

        {/* Min APY */}
        <div>
          <label className="text-sm text-gray-400 block mb-2">Min APY (%)</label>
          <input
            type="number"
            step="1"
            value={filters.minAPY}
            onChange={(e) => onChange({ ...filters, minAPY: e.target.value })}
            className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-white focus:outline-none focus:border-primary"
            placeholder="10"
          />
        </div>

        {/* Max Risk */}
        <div>
          <label className="text-sm text-gray-400 block mb-2">Max Risk Score</label>
          <select
            value={filters.maxRisk}
            onChange={(e) => onChange({ ...filters, maxRisk: e.target.value })}
            className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-white focus:outline-none focus:border-primary"
          >
            <option value="">All</option>
            <option value="1">1 - Very Low</option>
            <option value="2">2 - Low</option>
            <option value="3">3 - Medium</option>
            <option value="4">4 - High</option>
            <option value="5">5 - Very High</option>
          </select>
        </div>

        {/* Assets */}
        <div>
          <label className="text-sm text-gray-400 block mb-2">Assets</label>
          <input
            type="text"
            value={filters.assets}
            onChange={(e) => onChange({ ...filters, assets: e.target.value })}
            className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-white focus:outline-none focus:border-primary"
            placeholder="BTC,ETH,SOL"
          />
        </div>
      </div>

      {/* Sort options */}
      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-dark-border">
        <span className="text-sm text-gray-400">Sort by:</span>
        <div className="flex gap-2">
          {[
            { value: 'spread', label: 'Spread' },
            { value: 'apy', label: 'APY' },
            { value: 'risk', label: 'Risk' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() =>
                onChange({
                  ...filters,
                  sortBy: option.value,
                  sortOrder: filters.sortBy === option.value && filters.sortOrder === 'desc' ? 'asc' : 'desc',
                })
              }
              className={`px-3 py-1.5 rounded text-sm transition ${
                filters.sortBy === option.value
                  ? 'bg-primary text-white'
                  : 'bg-dark-bg text-gray-400 hover:text-white'
              }`}
            >
              {option.label}
              {filters.sortBy === option.value && (
                <span className="ml-1">{filters.sortOrder === 'asc' ? '↑' : '↓'}</span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Main Component
const SpreadOpportunities = ({ onSelectOpportunity }) => {
  const [spreads, setSpreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    minSpread: '',
    minAPY: '',
    maxRisk: '',
    assets: '',
    sortBy: 'apy',
    sortOrder: 'desc',
  });

  // Fetch spreads
  const fetchSpreads = useCallback(async () => {
    try {
      setLoading(true);
      
      const params = {};
      if (filters.minSpread) params.minSpread = parseFloat(filters.minSpread) / 100;
      if (filters.minAPY) params.minAPY = parseFloat(filters.minAPY);
      if (filters.maxRisk) params.maxRisk = parseInt(filters.maxRisk);
      if (filters.assets) params.assets = filters.assets;
      if (filters.sortBy) params.sortBy = filters.sortBy;

      const response = await futuresApi.getSpreads(params);
      
      if (response.data.success) {
        setSpreads(response.data.data);
        setError(null);
      }
    } catch (err) {
      console.error('Error fetching spreads:', err);
      if (err.response?.status === 403) {
        setError('Spread data requires a Pro or Premium subscription');
      } else {
        setError('Failed to fetch spread opportunities');
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchSpreads();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchSpreads, 30000);
    return () => clearInterval(interval);
  }, [fetchSpreads]);

  // Sort spreads
  const sortedSpreads = useMemo(() => {
    const sorted = [...spreads];
    
    sorted.sort((a, b) => {
      let aVal, bVal;
      
      switch (filters.sortBy) {
        case 'spread':
          aVal = a.spread;
          bVal = b.spread;
          break;
        case 'apy':
          aVal = a.estimatedAPY;
          bVal = b.estimatedAPY;
          break;
        case 'risk':
          aVal = a.riskScore;
          bVal = b.riskScore;
          break;
        default:
          aVal = a.spread;
          bVal = b.spread;
      }
      
      return filters.sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });
    
    return sorted;
  }, [spreads, filters.sortBy, filters.sortOrder]);

  // Stats
  const stats = useMemo(() => {
    if (spreads.length === 0) return null;
    
    const opportunities = spreads.filter((s) => s.isOpportunity);
    const avgSpread = spreads.reduce((sum, s) => sum + s.spread, 0) / spreads.length;
    const maxAPY = Math.max(...spreads.map((s) => s.estimatedAPY));
    
    return {
      total: spreads.length,
      opportunities: opportunities.length,
      avgSpread: avgSpread * 100,
      maxAPY,
    };
  }, [spreads]);

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
        <svg className="w-12 h-12 mx-auto text-red-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <p className="text-red-400 mb-4">{error}</p>
        <button
          onClick={fetchSpreads}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">Spread Opportunities</h2>
          <p className="text-gray-400 text-sm">
            Cross-exchange funding rate arbitrage opportunities
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
              showFilters
                ? 'bg-primary text-white'
                : 'bg-dark-card border border-dark-border text-gray-400 hover:text-white'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filters
          </button>
          <button
            onClick={fetchSpreads}
            disabled={loading}
            className="px-4 py-2 bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition flex items-center gap-2 text-sm"
          >
            <svg
              className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-dark-card border border-dark-border rounded-xl p-4">
            <div className="text-xs text-gray-400 mb-1">Total Pairs</div>
            <div className="text-2xl font-bold text-white">{stats.total}</div>
          </div>
          <div className="bg-dark-card border border-green-500/30 rounded-xl p-4">
            <div className="text-xs text-gray-400 mb-1">Opportunities</div>
            <div className="text-2xl font-bold text-green-400">{stats.opportunities}</div>
          </div>
          <div className="bg-dark-card border border-dark-border rounded-xl p-4">
            <div className="text-xs text-gray-400 mb-1">Avg Spread</div>
            <div className="text-2xl font-bold text-white">{stats.avgSpread.toFixed(3)}%</div>
          </div>
          <div className="bg-dark-card border border-primary/30 rounded-xl p-4">
            <div className="text-xs text-gray-400 mb-1">Max APY</div>
            <div className="text-2xl font-bold text-primary">{stats.maxAPY.toFixed(1)}%</div>
          </div>
        </div>
      )}

      {/* Filters */}
      {showFilters && <FilterPanel filters={filters} onChange={setFilters} />}

      {/* Content */}
      {loading && spreads.length === 0 ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
        </div>
      ) : sortedSpreads.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedSpreads.map((spread, index) => (
            <OpportunityCard
              key={`${spread.asset}-${spread.longExchange}-${spread.shortExchange}-${index}`}
              opportunity={spread}
              onClick={onSelectOpportunity}
            />
          ))}
        </div>
      ) : (
        <div className="bg-dark-card border border-dark-border rounded-xl p-8 text-center">
          <svg className="w-12 h-12 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-gray-400">No spread opportunities found</p>
          <p className="text-gray-500 text-sm mt-2">Try adjusting your filters or check back later</p>
        </div>
      )}
    </div>
  );
};

export default SpreadOpportunities;
