import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { futuresApi } from '../../services/api';
import NetworkError from '../common/errors/NetworkError';
import EmptyState from '../common/errors/EmptyState';

const CountdownTimer = ({ targetTime }) => {
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    const updateTimer = () => {
      if (!targetTime) { setTimeLeft('--:--:--'); return; }
      const diff = new Date(targetTime).getTime() - Date.now();
      if (diff <= 0) { setTimeLeft('Now'); return; }
      const h = Math.floor(diff / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`);
    };
    updateTimer();
    const i = setInterval(updateTimer, 1000);
    return () => clearInterval(i);
  }, [targetTime]);
  return <span className="font-mono">{timeLeft}</span>;
};

const RateIndicator = ({ rate }) => {
  const r = parseFloat(rate) * 100;
  return <span className={`font-mono font-medium ${r > 0 ? 'text-green-400' : r < 0 ? 'text-red-400' : 'text-gray-400'}`}>{r > 0 ? '+' : ''}{r.toFixed(4)}%</span>;
};

const APYBadge = ({ apy }) => {
  const a = parseFloat(apy);
  return <span className={`px-2 py-1 rounded text-xs font-medium ${a > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>{a > 0 ? '+' : ''}{a.toFixed(2)}%</span>;
};

const ExchangeBadge = ({ exchange }) => {
  const s = { binance: 'bg-yellow-500/20 text-yellow-400', bybit: 'bg-orange-500/20 text-orange-400', okx: 'bg-blue-500/20 text-blue-400', dydx: 'bg-purple-500/20 text-purple-400' };
  return <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${s[exchange] || 'bg-gray-500/20 text-gray-400'}`}>{exchange}</span>;
};

const FundingScanner = () => {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExchanges, setSelectedExchanges] = useState(['binance', 'bybit']);
  const [sortBy, setSortBy] = useState('fundingRate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showPositiveOnly, setShowPositiveOnly] = useState(false);
  const [showNegativeOnly, setShowNegativeOnly] = useState(false);

  const fetchRates = useCallback(async () => {
    try { 
      setLoading(true); 
      const res = await futuresApi.getFundingRates({ exchanges: selectedExchanges.join(',') }); 
      if (res.data.success) { 
        // Ensure rates is always an array
        const data = res.data.data;
        setRates(Array.isArray(data) ? data : (data?.rates || data?.items || [])); 
        setLastUpdated(new Date()); 
        setError(null); 
      } 
    }
    catch (e) { console.error(e); setError('Failed to fetch'); } finally { setLoading(false); }
  }, [selectedExchanges]);

  useEffect(() => { fetchRates(); const i = setInterval(fetchRates, 30000); return () => clearInterval(i); }, [fetchRates]);

  const filteredRates = useMemo(() => {
    // Ensure rates is an array before spreading
    if (!Array.isArray(rates)) return [];
    let f = [...rates];
    if (searchQuery) { const q = searchQuery.toUpperCase(); f = f.filter(r => r.symbol.includes(q) || r.baseAsset?.includes(q)); }
    if (selectedExchanges.length) f = f.filter(r => selectedExchanges.includes(r.exchange));
    if (showPositiveOnly) f = f.filter(r => parseFloat(r.fundingRate) > 0);
    if (showNegativeOnly) f = f.filter(r => parseFloat(r.fundingRate) < 0);
    f.sort((a, b) => { let av, bv; switch(sortBy) { case 'symbol': return sortOrder === 'asc' ? a.symbol.localeCompare(b.symbol) : b.symbol.localeCompare(a.symbol); case 'fundingRate': av = Math.abs(parseFloat(a.fundingRate)); bv = Math.abs(parseFloat(b.fundingRate)); break; case 'estimatedAPY': av = Math.abs(parseFloat(a.estimatedAPY||0)); bv = Math.abs(parseFloat(b.estimatedAPY||0)); break; case 'nextFundingTime': av = new Date(a.nextFundingTime).getTime(); bv = new Date(b.nextFundingTime).getTime(); break; default: av=0;bv=0; } return sortOrder === 'asc' ? av - bv : bv - av; });
    return f;
  }, [rates, searchQuery, selectedExchanges, sortBy, sortOrder, showPositiveOnly, showNegativeOnly]);

  const toggleExchange = ex => setSelectedExchanges(p => p.includes(ex) ? p.filter(e => e !== ex) : [...p, ex]);
  const handleSort = c => { if (sortBy === c) setSortOrder(p => p === 'asc' ? 'desc' : 'asc'); else { setSortBy(c); setSortOrder('desc'); } };
  const SortIcon = ({ column }) => sortBy !== column ? <span className="text-gray-600 ml-1">↕</span> : <span className="text-primary ml-1">{sortOrder === 'asc' ? '↑' : '↓'}</span>;

  if (error && !rates.length) return <NetworkError onRetry={fetchRates} />;

  return (
    <div className="bg-dark-card rounded-xl border border-dark-border">
      <div className="p-4 border-b border-dark-border">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div><h2 className="text-xl font-bold text-white">Funding Rate Scanner</h2><p className="text-gray-400 text-sm">Real-time funding rates</p></div>
          <div className="flex items-center gap-3">
            {lastUpdated && <span className="text-xs text-gray-500">Updated: {lastUpdated.toLocaleTimeString()}</span>}
            <button onClick={fetchRates} disabled={loading} className="px-3 py-1.5 bg-primary/20 text-primary rounded hover:bg-primary/30 transition flex items-center gap-2 text-sm"><svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>Refresh</button>
          </div>
        </div>
      </div>
      <div className="p-4 border-b border-dark-border bg-dark-bg/50">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex-1 min-w-[200px]"><input type="text" placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full px-3 py-2 bg-dark-bg border border-dark-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary" /></div>
          <div className="flex gap-2">{['binance', 'bybit'].map(ex => <button key={ex} onClick={() => toggleExchange(ex)} className={`px-3 py-2 rounded-lg text-sm font-medium transition capitalize ${selectedExchanges.includes(ex) ? 'bg-primary text-white' : 'bg-dark-bg border border-dark-border text-gray-400 hover:text-white'}`}>{ex}</button>)}</div>
          <div className="flex gap-2">
            <button onClick={() => { setShowPositiveOnly(!showPositiveOnly); setShowNegativeOnly(false); }} className={`px-3 py-2 rounded-lg text-sm transition ${showPositiveOnly ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-dark-bg border border-dark-border text-gray-400 hover:text-white'}`}>Positive</button>
            <button onClick={() => { setShowNegativeOnly(!showNegativeOnly); setShowPositiveOnly(false); }} className={`px-3 py-2 rounded-lg text-sm transition ${showNegativeOnly ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-dark-bg border border-dark-border text-gray-400 hover:text-white'}`}>Negative</button>
          </div>
        </div>
        <div className="flex gap-4 mt-4 text-sm"><span className="text-gray-400">Showing <span className="text-white font-medium">{filteredRates.length}</span> of <span className="text-white font-medium">{rates.length}</span> rates</span></div>
      </div>
      <div className="overflow-x-auto">
        {loading && !rates.length ? <div className="p-8 text-center"><div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div><p className="text-gray-400">Loading...</p></div> : (
          <>
            <div className="hidden md:block">
              <table className="w-full">
                <thead><tr className="text-left text-gray-400 text-sm border-b border-dark-border"><th className="p-4 cursor-pointer hover:text-white" onClick={() => handleSort('symbol')}>Symbol <SortIcon column="symbol" /></th><th className="p-4">Exchange</th><th className="p-4 cursor-pointer hover:text-white" onClick={() => handleSort('fundingRate')}>Funding Rate <SortIcon column="fundingRate" /></th><th className="p-4 cursor-pointer hover:text-white" onClick={() => handleSort('estimatedAPY')}>Est. APY <SortIcon column="estimatedAPY" /></th><th className="p-4 cursor-pointer hover:text-white" onClick={() => handleSort('nextFundingTime')}>Next Funding <SortIcon column="nextFundingTime" /></th><th className="p-4">Mark Price</th></tr></thead>
                <tbody>{filteredRates.map((r, i) => <tr key={`${r.exchange}-${r.symbol}-${i}`} className="border-b border-dark-border hover:bg-dark-bg/50 transition"><td className="p-4"><div className="flex items-center gap-2"><span className="text-white font-medium">{r.symbol}</span>{r.baseAsset && <span className="text-gray-500 text-xs">{r.baseAsset}</span>}</div></td><td className="p-4"><ExchangeBadge exchange={r.exchange} /></td><td className="p-4"><RateIndicator rate={r.fundingRate} /></td><td className="p-4"><APYBadge apy={r.estimatedAPY||0} /></td><td className="p-4 text-gray-300"><CountdownTimer targetTime={r.nextFundingTime} /></td><td className="p-4 text-gray-300 font-mono text-sm">${parseFloat(r.markPrice||0).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:r.markPrice>1?2:6})}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="md:hidden space-y-3 p-4">{filteredRates.map((r, i) => <div key={`${r.exchange}-${r.symbol}-${i}`} className="bg-gray-900/70 border border-gray-800 rounded-xl p-4"><div className="flex items-center justify-between"><div><p className="text-white font-semibold">{r.symbol}</p><p className="text-xs text-gray-500">{r.baseAsset}</p></div><ExchangeBadge exchange={r.exchange} /></div><div className="mt-3 grid grid-cols-2 gap-3 text-sm"><div><p className="text-gray-500">Rate</p><RateIndicator rate={r.fundingRate} /></div><div><p className="text-gray-500">APY</p><APYBadge apy={r.estimatedAPY||0} /></div><div><p className="text-gray-500">Next</p><CountdownTimer targetTime={r.nextFundingTime} /></div><div><p className="text-gray-500">Price</p><span className="text-gray-300 font-mono text-sm">${parseFloat(r.markPrice||0).toLocaleString()}</span></div></div></div>)}</div>
          </>
        )}
        {!loading && !filteredRates.length && <EmptyState title="No funding rates" description="Try adjusting your filters." />}
      </div>
    </div>
  );
};

export default FundingScanner;