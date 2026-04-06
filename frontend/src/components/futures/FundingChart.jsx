import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { futuresApi } from '../../services/api';

// Time period options
const TIME_PERIODS = [
  { value: '24h', label: '24H', hours: 24 },
  { value: '7d', label: '7D', hours: 168 },
  { value: '30d', label: '30D', hours: 720 },
  { value: '90d', label: '90D', hours: 2160 },
];

// Exchange colors
const EXCHANGE_COLORS = {
  binance: '#F0B90B',
  bybit: '#F7931A',
  okx: '#3B82F6',
  dydx: '#8B5CF6',
};

// Custom tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-dark-card border border-dark-border rounded-lg p-3 shadow-lg">
      <p className="text-gray-400 text-xs mb-2">
        {new Date(label).toLocaleString()}
      </p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2 text-sm">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          ></div>
          <span className="text-gray-300 capitalize">{entry.dataKey}:</span>
          <span
            className={`font-mono font-medium ${
              entry.value >= 0 ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {(entry.value * 100).toFixed(4)}%
          </span>
        </div>
      ))}
    </div>
  );
};

// Stats Card
const StatsCard = ({ label, value, change, changeType }) => {
  const changeColor = changeType === 'positive' ? 'text-green-400' : changeType === 'negative' ? 'text-red-400' : 'text-gray-400';

  return (
    <div className="bg-dark-bg rounded-lg p-3">
      <div className="text-xs text-gray-400 mb-1">{label}</div>
      <div className="text-lg font-bold text-white">{value}</div>
      {change !== undefined && (
        <div className={`text-xs ${changeColor}`}>
          {change > 0 ? '+' : ''}{change.toFixed(2)}%
        </div>
      )}
    </div>
  );
};

const FundingChart = ({ symbol: propSymbol, exchanges: propExchanges }) => {
  const [symbol, setSymbol] = useState(propSymbol || 'BTCUSDT');
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  const [selectedExchanges, setSelectedExchanges] = useState(propExchanges || ['binance', 'bybit']);
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [symbolSearch, setSymbolSearch] = useState('');

  // Available symbols
  const [availableSymbols, setAvailableSymbols] = useState([
    'BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT',
    'DOGEUSDT', 'ADAUSDT', 'AVAXUSDT', 'DOTUSDT', 'LINKUSDT',
  ]);

  // Fetch historical data
  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const period = TIME_PERIODS.find((p) => p.value === selectedPeriod);
      const limit = Math.ceil(period.hours / 8); // 8-hour funding intervals

      const response = await futuresApi.getHistory(symbol, {
        period: selectedPeriod,
        limit,
        exchanges: selectedExchanges.join(','),
      });

      if (response.data.success) {
        // Process data for chart
        const processed = processHistoryData(response.data.data);
        setHistoryData(processed);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
      if (err.response?.status === 403) {
        setError('Historical data requires a Pro or Premium subscription');
      } else {
        setError('Failed to fetch historical data');
      }
    } finally {
      setLoading(false);
    }
  }, [symbol, selectedPeriod, selectedExchanges]);

  // Process history data for multi-exchange chart
  const processHistoryData = (data) => {
    if (!data || !Array.isArray(data)) return [];

    // Group by timestamp
    const timeMap = new Map();

    data.forEach((item) => {
      const time = new Date(item.timestamp || item.fundingTime).getTime();
      if (!timeMap.has(time)) {
        timeMap.set(time, { timestamp: time });
      }
      const entry = timeMap.get(time);
      entry[item.exchange] = parseFloat(item.fundingRate);
    });

    // Convert to array and sort by time
    return Array.from(timeMap.values()).sort((a, b) => a.timestamp - b.timestamp);
  };

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Calculate stats
  const stats = useMemo(() => {
    if (historyData.length === 0) return null;

    const statsPerExchange = {};

    selectedExchanges.forEach((exchange) => {
      const rates = historyData
        .filter((d) => d[exchange] !== undefined)
        .map((d) => d[exchange]);

      if (rates.length > 0) {
        const avg = rates.reduce((sum, r) => sum + r, 0) / rates.length;
        const max = Math.max(...rates);
        const min = Math.min(...rates);
        const latest = rates[rates.length - 1];
        const first = rates[0];
        const change = first !== 0 ? ((latest - first) / Math.abs(first)) * 100 : 0;

        statsPerExchange[exchange] = {
          avg,
          max,
          min,
          latest,
          change,
        };
      }
    });

    return statsPerExchange;
  }, [historyData, selectedExchanges]);

  // Toggle exchange
  const toggleExchange = (exchange) => {
    setSelectedExchanges((prev) =>
      prev.includes(exchange)
        ? prev.filter((e) => e !== exchange)
        : [...prev, exchange]
    );
  };

  // Handle symbol change
  const handleSymbolChange = (newSymbol) => {
    setSymbol(newSymbol.toUpperCase());
    setSymbolSearch('');
  };

  // Filter symbols
  const filteredSymbols = useMemo(() => {
    if (!symbolSearch) return availableSymbols;
    const search = symbolSearch.toUpperCase();
    return availableSymbols.filter((s) => s.includes(search));
  }, [availableSymbols, symbolSearch]);

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
        <svg className="w-12 h-12 mx-auto text-red-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <p className="text-red-400 mb-4">{error}</p>
        <button
          onClick={fetchHistory}
          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-dark-card border border-dark-border rounded-xl">
      {/* Header */}
      <div className="p-4 border-b border-dark-border">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Symbol selector */}
            <div className="relative">
              <input
                type="text"
                value={symbolSearch || symbol}
                onChange={(e) => setSymbolSearch(e.target.value)}
                onFocus={() => setSymbolSearch('')}
                className="w-32 px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-white font-medium focus:outline-none focus:border-primary"
                placeholder="BTCUSDT"
              />
              {symbolSearch && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-dark-card border border-dark-border rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                  {filteredSymbols.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSymbolChange(s)}
                      className="w-full px-3 py-2 text-left text-gray-300 hover:bg-dark-bg hover:text-white transition"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <h2 className="text-lg font-bold text-white">Funding Rate History</h2>
          </div>

          {/* Period selector */}
          <div className="flex items-center gap-2">
            {TIME_PERIODS.map((period) => (
              <button
                key={period.value}
                onClick={() => setSelectedPeriod(period.value)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  selectedPeriod === period.value
                    ? 'bg-primary text-white'
                    : 'bg-dark-bg text-gray-400 hover:text-white'
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>
        </div>

        {/* Exchange toggles */}
        <div className="flex items-center gap-3 mt-4">
          <span className="text-sm text-gray-400">Exchanges:</span>
          {['binance', 'bybit'].map((exchange) => (
            <button
              key={exchange}
              onClick={() => toggleExchange(exchange)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition ${
                selectedExchanges.includes(exchange)
                  ? 'bg-dark-bg text-white'
                  : 'text-gray-500 hover:text-gray-400'
              }`}
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: selectedExchanges.includes(exchange)
                    ? EXCHANGE_COLORS[exchange]
                    : '#4B5563',
                }}
              ></div>
              <span className="capitalize">{exchange}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="p-4 border-b border-dark-border">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {selectedExchanges.map((exchange) => {
              const exchangeStats = stats[exchange];
              if (!exchangeStats) return null;

              return (
                <React.Fragment key={exchange}>
                  <StatsCard
                    label={`${exchange.charAt(0).toUpperCase() + exchange.slice(1)} Avg`}
                    value={`${(exchangeStats.avg * 100).toFixed(4)}%`}
                    change={exchangeStats.change}
                    changeType={exchangeStats.change > 0 ? 'positive' : 'negative'}
                  />
                </React.Fragment>
              );
            })}
            {selectedExchanges.length === 2 && stats[selectedExchanges[0]] && stats[selectedExchanges[1]] && (
              <>
                <StatsCard
                  label="Avg Spread"
                  value={`${(Math.abs(stats[selectedExchanges[0]].avg - stats[selectedExchanges[1]].avg) * 100).toFixed(4)}%`}
                />
                <StatsCard
                  label="Data Points"
                  value={historyData.length}
                />
              </>
            )}
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="p-4">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
          </div>
        ) : historyData.length > 0 ? (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={historyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={(ts) => {
                  const date = new Date(ts);
                  if (selectedPeriod === '24h') {
                    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  }
                  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
                }}
                stroke="#9CA3AF"
                fontSize={12}
              />
              <YAxis
                tickFormatter={(v) => `${(v * 100).toFixed(3)}%`}
                stroke="#9CA3AF"
                fontSize={12}
                domain={['auto', 'auto']}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => (
                  <span className="text-gray-300 capitalize">{value}</span>
                )}
              />
              <ReferenceLine y={0} stroke="#6B7280" strokeDasharray="5 5" />
              {selectedExchanges.map((exchange) => (
                <Line
                  key={exchange}
                  type="monotone"
                  dataKey={exchange}
                  name={exchange}
                  stroke={EXCHANGE_COLORS[exchange]}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <svg className="w-12 h-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p>No historical data available</p>
            <p className="text-sm">Try selecting a different symbol or time period</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-dark-border">
        <p className="text-xs text-gray-500 text-center">
          Funding rates are settled every 8 hours (00:00, 08:00, 16:00 UTC)
        </p>
      </div>
    </div>
  );
};

export default FundingChart;
