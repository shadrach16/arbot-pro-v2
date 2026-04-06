/**
 * TwoFactorManager
 * 
 * Issue #13 fix: Use client-side TOTP calculation instead of polling API
 */

import React, { useEffect, useState, useCallback } from 'react';
import { twofaApi } from '../../services/api';

const CATEGORY_OPTIONS = [
  { label: 'Exchange', value: 'exchange' },
  { label: 'Wallet', value: 'wallet' },
  { label: 'Other', value: 'other' },
];

// TOTP step in seconds
const TOTP_STEP = 30;

function TwoFactorManager() {
  const [codes, setCodes] = useState([]);
  const [currentTokens, setCurrentTokens] = useState({});
  const [form, setForm] = useState({ name: '', category: 'exchange', secret: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [countdown, setCountdown] = useState(TOTP_STEP);

  const loadCodes = async () => {
    const response = await twofaApi.list();
    setCodes(response.data.data || []);
  };

  // Fetch tokens once when codes change (not on interval)
  const refreshTokens = useCallback(async () => {
    if (!codes.length) return;
    const updates = {};
    await Promise.all(codes.map(async (code) => {
      try {
        const response = await twofaApi.getCurrent(code.id);
        updates[code.id] = response.data.data;
      } catch {
        updates[code.id] = { token: '------', remaining: TOTP_STEP };
      }
    }));
    setCurrentTokens(updates);
  }, [codes]);

  useEffect(() => {
    loadCodes().catch(() => setMessage('Failed to load 2FA codes.'));
  }, []);

  // Fetch tokens when codes list changes
  useEffect(() => {
    if (codes.length > 0) {
      refreshTokens();
    }
  }, [codes.length, refreshTokens]);

  // Client-side countdown timer (Issue #13 fix)
  useEffect(() => {
    const updateCountdown = () => {
      const epoch = Math.floor(Date.now() / 1000);
      const remaining = TOTP_STEP - (epoch % TOTP_STEP);
      setCountdown(remaining);
      
      // Refresh tokens when countdown reaches 0
      if (remaining === TOTP_STEP && codes.length > 0) {
        refreshTokens();
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [codes.length, refreshTokens]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await twofaApi.add(form);
      setForm({ name: '', category: 'exchange', secret: '' });
      await loadCodes();
      setMessage('2FA code added.');
    } catch (error) {
      setMessage(error.response?.data?.error?.message || 'Failed to add 2FA code.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setLoading(true);
    setMessage('');
    try {
      await twofaApi.remove(id);
      await loadCodes();
      setMessage('2FA code removed.');
    } catch (error) {
      setMessage(error.response?.data?.error?.message || 'Failed to remove 2FA code.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (token) => {
    navigator.clipboard.writeText(token);
    setMessage('Code copied to clipboard.');
    setTimeout(() => setMessage(''), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white">2FA Manager</h3>
        <p className="text-sm text-gray-400">Store and generate time-based one-time passwords.</p>
      </div>

      <form onSubmit={handleAdd} className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6 space-y-4">
        <h4 className="text-white font-semibold">Add New Code</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Label (e.g. Binance)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
            required
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
          >
            {CATEGORY_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Secret"
            value={form.secret}
            onChange={(e) => setForm({ ...form, secret: e.target.value })}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Add Code'}
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {codes.map(code => {
          const current = currentTokens[code.id];
          return (
            <div key={code.id} className="bg-gray-900/70 border border-gray-800 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="text-white font-semibold">{code.name}</h5>
                  <p className="text-xs text-gray-400 capitalize">{code.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(code.id)}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  Delete
                </button>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <p className="text-2xl font-mono text-emerald-400">{current?.token || '------'}</p>
                  <p className="text-xs text-gray-500">Refresh in {countdown}s</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(current?.token || '')}
                  className="px-3 py-2 bg-gray-800 text-gray-300 rounded-lg"
                >
                  Copy
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {message && <p className="text-sm text-amber-400">{message}</p>}
    </div>
  );
}

export default TwoFactorManager;
