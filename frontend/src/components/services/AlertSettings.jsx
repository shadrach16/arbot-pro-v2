/**
 * AlertSettings
 * 
 * Configure notification thresholds and quiet hours.
 */

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { alertsApi } from '../../services/api';

const EXCHANGES = ['binance', 'bybit'];
const NETWORKS = ['ethereum', 'bsc', 'polygon', 'arbitrum', 'base'];

function AlertSettings() {
  const [settings, setSettings] = useState(null);
  const [originalSettings, setOriginalSettings] = useState(null);
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const isDirty = useRef(false);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await alertsApi.getSettings();
        setSettings(response.data.data);
        setOriginalSettings(response.data.data);
        isDirty.current = false;
      } catch {
        setStatus('Failed to load alert settings.');
      }
    };
    load();
  }, []);

  // Track dirty state
  const updateSettings = useCallback((updater) => {
    setSettings(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      isDirty.current = true;
      return next;
    });
  }, []);

  const handleSave = async () => {
    if (!settings || saving) return;
    setSaving(true);
    setStatus('');
    try {
      await alertsApi.updateSettings(settings);
      setOriginalSettings(settings);
      isDirty.current = false;
      setStatus('Saved successfully');
      setTimeout(() => setStatus(''), 2000);
    } catch {
      setStatus('Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const toggleExchange = (exchange) => {
    updateSettings((prev) => {
      const exchanges = new Set(prev.fundingAlerts.exchanges || []);
      if (exchanges.has(exchange)) exchanges.delete(exchange);
      else exchanges.add(exchange);
      return { ...prev, fundingAlerts: { ...prev.fundingAlerts, exchanges: Array.from(exchanges) } };
    });
  };

  const toggleNetwork = (network) => {
    updateSettings((prev) => {
      const networks = new Set(prev.arbitrageAlerts.networks || []);
      if (networks.has(network)) networks.delete(network);
      else networks.add(network);
      return { ...prev, arbitrageAlerts: { ...prev.arbitrageAlerts, networks: Array.from(networks) } };
    });
  };

  if (!settings) {
    return (
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <p className="text-gray-400">Loading alert settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white">Alert Settings</h3>
        <p className="text-sm text-gray-400">Configure your alert thresholds and quiet hours.</p>
      </div>

      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6 space-y-6">
        <div>
          <h4 className="text-white font-semibold mb-2">Channels</h4>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-gray-300">
              <input
                type="checkbox"
                checked={settings.telegramEnabled}
                onChange={() => setSettings(s => ({ ...s, telegramEnabled: !s.telegramEnabled }))}
              />
              Telegram
            </label>
            <label className="flex items-center gap-2 text-gray-300">
              <input
                type="checkbox"
                checked={settings.emailEnabled}
                onChange={() => setSettings(s => ({ ...s, emailEnabled: !s.emailEnabled }))}
              />
              Email
            </label>
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-2">Funding Alerts</h4>
          <label className="flex items-center gap-2 text-gray-300">
            <input
              type="checkbox"
              checked={settings.fundingAlerts.enabled}
              onChange={() => setSettings(s => ({ ...s, fundingAlerts: { ...s.fundingAlerts, enabled: !s.fundingAlerts.enabled } }))}
            />
            Enable funding alerts
          </label>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400">Spread threshold (%)</label>
              <input
                type="number"
                value={settings.fundingAlerts.spreadThreshold}
                onChange={(e) => setSettings(s => ({ ...s, fundingAlerts: { ...s.fundingAlerts, spreadThreshold: Number(e.target.value) } }))}
                className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Notify before funding (minutes, comma-separated)</label>
              <input
                type="text"
                value={settings.fundingAlerts.notifyBeforeFunding.join(',')}
                onChange={(e) => {
                  const values = e.target.value.split(',').map(v => Number(v.trim())).filter(v => !Number.isNaN(v));
                  setSettings(s => ({ ...s, fundingAlerts: { ...s.fundingAlerts, notifyBeforeFunding: values } }));
                }}
                className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
              />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xs text-gray-400 mb-2">Exchanges</p>
            <div className="flex flex-wrap gap-2">
              {EXCHANGES.map(exchange => (
                <button
                  key={exchange}
                  type="button"
                  onClick={() => toggleExchange(exchange)}
                  className={`px-3 py-1 rounded-full text-xs ${settings.fundingAlerts.exchanges.includes(exchange) ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400'}`}
                >
                  {exchange}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-2">Arbitrage Alerts</h4>
          <label className="flex items-center gap-2 text-gray-300">
            <input
              type="checkbox"
              checked={settings.arbitrageAlerts.enabled}
              onChange={() => setSettings(s => ({ ...s, arbitrageAlerts: { ...s.arbitrageAlerts, enabled: !s.arbitrageAlerts.enabled } }))}
            />
            Enable arbitrage alerts
          </label>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400">Spread threshold (%)</label>
              <input
                type="number"
                value={settings.arbitrageAlerts.spreadThreshold}
                onChange={(e) => setSettings(s => ({ ...s, arbitrageAlerts: { ...s.arbitrageAlerts, spreadThreshold: Number(e.target.value) } }))}
                className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Min profit (USD)</label>
              <input
                type="number"
                value={settings.arbitrageAlerts.minProfit}
                onChange={(e) => setSettings(s => ({ ...s, arbitrageAlerts: { ...s.arbitrageAlerts, minProfit: Number(e.target.value) } }))}
                className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
              />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xs text-gray-400 mb-2">Networks</p>
            <div className="flex flex-wrap gap-2">
              {NETWORKS.map(network => (
                <button
                  key={network}
                  type="button"
                  onClick={() => toggleNetwork(network)}
                  className={`px-3 py-1 rounded-full text-xs ${settings.arbitrageAlerts.networks.includes(network) ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400'}`}
                >
                  {network}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-2">Price Alerts</h4>
          <label className="flex items-center gap-2 text-gray-300">
            <input
              type="checkbox"
              checked={settings.priceAlerts.enabled}
              onChange={() => setSettings(s => ({ ...s, priceAlerts: { ...s.priceAlerts, enabled: !s.priceAlerts.enabled } }))}
            />
            Enable price alerts
          </label>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400">Change threshold (%)</label>
              <input
                type="number"
                value={settings.priceAlerts.changeThreshold}
                onChange={(e) => setSettings(s => ({ ...s, priceAlerts: { ...s.priceAlerts, changeThreshold: Number(e.target.value) } }))}
                className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Assets (comma-separated)</label>
              <input
                type="text"
                value={settings.priceAlerts.assets.join(',')}
                onChange={(e) => setSettings(s => ({ ...s, priceAlerts: { ...s.priceAlerts, assets: e.target.value.split(',').map(v => v.trim()).filter(Boolean) } }))}
                className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
              />
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-white font-semibold mb-2">Quiet Hours</h4>
          <label className="flex items-center gap-2 text-gray-300">
            <input
              type="checkbox"
              checked={settings.quietHours.enabled}
              onChange={() => setSettings(s => ({ ...s, quietHours: { ...s.quietHours, enabled: !s.quietHours.enabled } }))}
            />
            Enable quiet hours
          </label>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-gray-400">Start</label>
              <input
                type="time"
                value={settings.quietHours.start}
                onChange={(e) => setSettings(s => ({ ...s, quietHours: { ...s.quietHours, start: e.target.value } }))}
                className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">End</label>
              <input
                type="time"
                value={settings.quietHours.end}
                onChange={(e) => setSettings(s => ({ ...s, quietHours: { ...s.quietHours, end: e.target.value } }))}
                className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400">Timezone</label>
              <input
                type="text"
                value={settings.quietHours.timezone}
                onChange={(e) => setSettings(s => ({ ...s, quietHours: { ...s.quietHours, timezone: e.target.value } }))}
                className="w-full mt-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
                placeholder="UTC"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="text-xs text-gray-400 flex items-center gap-4">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !isDirty.current}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
        <span>{status}</span>
      </div>
    </div>
  );
}

export default AlertSettings;
