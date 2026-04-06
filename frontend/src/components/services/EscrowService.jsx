/**
 * EscrowService (MVP)
 */

import React, { useEffect, useState } from 'react';
import { escrowApi } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

function statusBadge(status) {
  const map = {
    pending: 'bg-gray-700 text-gray-300',
    funded: 'bg-blue-600/20 text-blue-300',
    released: 'bg-emerald-600/20 text-emerald-300',
    disputed: 'bg-red-600/20 text-red-300',
    cancelled: 'bg-gray-600/20 text-gray-400',
  };
  return map[status] || 'bg-gray-700 text-gray-300';
}

function EscrowService() {
  const { user } = useAuth();
  const [escrows, setEscrows] = useState([]);
  const [form, setForm] = useState({ amount: '', currency: 'ETH', buyerEmail: '', expiresInHours: 72, notes: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const loadEscrows = async () => {
    const response = await escrowApi.list();
    setEscrows(response.data.data || []);
  };

  useEffect(() => {
    loadEscrows().catch(() => setMessage('Failed to load escrows.'));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await escrowApi.create({
        amount: Number(form.amount),
        currency: form.currency,
        buyerEmail: form.buyerEmail || null,
        expiresInHours: Number(form.expiresInHours),
        notes: form.notes || null,
      });
      setForm({ amount: '', currency: 'ETH', buyerEmail: '', expiresInHours: 72, notes: '' });
      await loadEscrows();
      setMessage('Escrow created.');
    } catch (error) {
      setMessage(error.response?.data?.error?.message || 'Failed to create escrow.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action, escrowId) => {
    setLoading(true);
    setMessage('');
    try {
      await escrowApi[action](escrowId);
      await loadEscrows();
      setMessage('Action completed.');
    } catch (error) {
      setMessage(error.response?.data?.error?.message || 'Failed to update escrow.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white">Escrow Service (MVP)</h3>
        <p className="text-sm text-gray-400">Simulated escrow flow for P2P transactions.</p>
      </div>

      <form onSubmit={handleCreate} className="bg-gray-900/70 border border-gray-800 rounded-2xl p-6 space-y-4">
        <h4 className="text-white font-semibold">Create Escrow</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="number"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
            required
          />
          <input
            type="text"
            placeholder="Currency (e.g. ETH)"
            value={form.currency}
            onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
            required
          />
          <input
            type="email"
            placeholder="Buyer email (optional)"
            value={form.buyerEmail}
            onChange={(e) => setForm({ ...form, buyerEmail: e.target.value })}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
          />
          <input
            type="number"
            placeholder="Expires in hours"
            value={form.expiresInHours}
            onChange={(e) => setForm({ ...form, expiresInHours: e.target.value })}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
          />
        </div>
        <textarea
          placeholder="Notes / terms"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
          rows={3}
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Create Escrow'}
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4">
        {escrows.map(escrow => {
          const isSeller = escrow.seller_id === user?.id;
          const isBuyer = escrow.buyer_id === user?.id;
          return (
            <div key={escrow.escrow_id} className="bg-gray-900/70 border border-gray-800 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold">{escrow.escrow_id}</p>
                  <p className="text-sm text-gray-400">{escrow.amount} {escrow.currency}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded ${statusBadge(escrow.status)}`}>{escrow.status}</span>
              </div>
              <p className="text-xs text-gray-500 mt-2">Expires: {escrow.expires_at ? new Date(escrow.expires_at).toLocaleString() : 'N/A'}</p>

              <div className="flex flex-wrap gap-2 mt-4">
                {isSeller && escrow.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleAction('fund', escrow.escrow_id)}
                    className="px-3 py-2 bg-blue-600 text-white rounded-lg"
                  >
                    Mark Funded
                  </button>
                )}
                {(isSeller || isBuyer) && escrow.status === 'funded' && (
                  <button
                    type="button"
                    onClick={() => handleAction('approve', escrow.escrow_id)}
                    className="px-3 py-2 bg-emerald-600 text-white rounded-lg"
                  >
                    Approve Release
                  </button>
                )}
                {(isSeller || isBuyer) && escrow.status === 'funded' && (
                  <button
                    type="button"
                    onClick={() => handleAction('dispute', escrow.escrow_id)}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg"
                  >
                    Dispute
                  </button>
                )}
                {isSeller && escrow.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleAction('cancel', escrow.escrow_id)}
                    className="px-3 py-2 bg-gray-700 text-white rounded-lg"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {message && <p className="text-sm text-amber-400">{message}</p>}
    </div>
  );
}

export default EscrowService;
