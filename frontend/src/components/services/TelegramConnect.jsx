/**
 * TelegramConnect
 * 
 * Connects Telegram account to Arbot Pro alerts.
 */

import React, { useEffect, useState } from 'react';
import { telegramApi } from '../../services/api';

// Bot username from environment or default
const TELEGRAM_BOT_USERNAME = import.meta.env.VITE_TELEGRAM_BOT_USERNAME || 'ArbotProBot';

function TelegramConnect() {
  const [status, setStatus] = useState({ connected: false });
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const loadStatus = async () => {
    try {
      const response = await telegramApi.getStatus();
      setStatus(response.data.data || { connected: false });
    } catch {
      setStatus({ connected: false });
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleVerify = async () => {
    if (!code || code.length !== 6) {
      setMessage('Please enter the 6-digit code from the bot.');
      return;
    }
    setLoading(true);
    setMessage('');
    try {
      await telegramApi.verifyCode(code);
      setCode('');
      await loadStatus();
      setMessage('Telegram connected successfully.');
    } catch (error) {
      setMessage(error.response?.data?.error?.message || 'Failed to verify code.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);
    setMessage('');
    try {
      await telegramApi.disconnect();
      await loadStatus();
      setMessage('Telegram disconnected.');
    } catch (error) {
      setMessage(error.response?.data?.error?.message || 'Failed to disconnect.');
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async () => {
    setLoading(true);
    setMessage('');
    try {
      await telegramApi.sendTest();
      setMessage('Test notification sent.');
    } catch (error) {
      setMessage(error.response?.data?.error?.message || 'Failed to send test notification.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
      <h3 className="text-lg font-semibold text-white">Telegram Alerts</h3>
      <p className="text-sm text-gray-400 mt-1">Connect your Telegram to receive real-time alerts.</p>

      <div className="mt-4 space-y-4">
        {!status.connected ? (
          <>
            <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-4">
              <p className="text-sm text-gray-300">Step 1: Open Telegram and message the bot:</p>
              <p className="text-blue-400 font-semibold">@{TELEGRAM_BOT_USERNAME}</p>
              <p className="text-sm text-gray-300 mt-3">Step 2: Send <span className="text-white">/connect</span> to get your 6-digit code.</p>
              <p className="text-sm text-gray-300 mt-2">Step 3: Enter the code below to link your account.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit code"
                className="flex-1 px-4 py-3 rounded-lg bg-gray-800 border border-gray-700 text-white"
              />
              <button
                type="button"
                onClick={handleVerify}
                disabled={loading}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify'}
              </button>
            </div>
          </>
        ) : (
          <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-4 space-y-2">
            <p className="text-sm text-gray-300">Connected as:</p>
            <p className="text-white font-semibold">@{status.username || 'telegram-user'}</p>
            <p className="text-xs text-gray-500">Connected: {new Date(status.connectedAt).toLocaleString()}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              <button
                type="button"
                onClick={handleTest}
                disabled={loading}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg disabled:opacity-50"
              >
                Send Test
              </button>
              <button
                type="button"
                onClick={handleDisconnect}
                disabled={loading}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg disabled:opacity-50"
              >
                Disconnect
              </button>
            </div>
          </div>
        )}

        {message && <p className="text-sm text-amber-400">{message}</p>}
      </div>
    </div>
  );
}

export default TelegramConnect;
