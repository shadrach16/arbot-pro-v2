/**
 * Security Check Component
 * 
 * Displays token security analysis from GoPlus API.
 * Shows honeypot detection, tax rates, owner risks, and overall security score.
 */

import React, { useState, useEffect } from 'react';

// Risk level configuration
const RISK_LEVELS = {
  safe: { label: 'Safe', color: 'text-green-600', bgColor: 'bg-green-50', borderColor: 'border-green-200' },
  low_risk: { label: 'Low Risk', color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
  medium_risk: { label: 'Medium Risk', color: 'text-yellow-600', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' },
  high_risk: { label: 'High Risk', color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200' },
  danger: { label: 'Danger', color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200' },
};

// Security check item configuration
const SECURITY_CHECKS = [
  { key: 'isHoneypot', label: 'Honeypot', icon: '🍯', severity: 'critical' },
  { key: 'hiddenOwner', label: 'Hidden Owner', icon: '👤', severity: 'high' },
  { key: 'canTakeBackOwnership', label: 'Ownership Risk', icon: '⚠️', severity: 'high' },
  { key: 'ownerChangeBalance', label: 'Balance Modifiable', icon: '💰', severity: 'critical' },
  { key: 'isMintable', label: 'Mintable', icon: '🪙', severity: 'medium' },
  { key: 'isProxy', label: 'Proxy Contract', icon: '🔗', severity: 'low' },
  { key: 'selfDestruct', label: 'Self Destruct', icon: '💥', severity: 'critical' },
  { key: 'externalCall', label: 'External Calls', icon: '📞', severity: 'medium' },
  { key: 'isBlacklisted', label: 'Blacklist Function', icon: '🚫', severity: 'high' },
  { key: 'antiWhale', label: 'Anti-Whale', icon: '🐋', severity: 'info' },
  { key: 'tradingCooldown', label: 'Trading Cooldown', icon: '⏰', severity: 'info' },
  { key: 'cannotSellAll', label: 'Cannot Sell All', icon: '🔒', severity: 'high' },
];

// Severity colors
const SEVERITY_COLORS = {
  critical: 'text-red-600 bg-red-100',
  high: 'text-orange-600 bg-orange-100',
  medium: 'text-yellow-600 bg-yellow-100',
  low: 'text-blue-600 bg-blue-100',
  info: 'text-gray-600 bg-gray-100',
};

// Score ring component
function ScoreRing({ score, size = 120 }) {
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = (score / 100) * circumference;
  
  const getColor = (score) => {
    if (score >= 80) return '#10B981';
    if (score >= 60) return '#F59E0B';
    if (score >= 40) return '#F97316';
    return '#EF4444';
  };
  
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor(score)}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-gray-900">{score}</span>
        <span className="text-xs text-gray-500">/ 100</span>
      </div>
    </div>
  );
}

// Tax bar component
function TaxBar({ label, value, threshold = 10 }) {
  const isHigh = value > threshold;
  const barWidth = Math.min(value, 50) * 2; // Cap at 100%
  
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <span className={`font-medium ${isHigh ? 'text-red-600' : 'text-gray-900'}`}>
          {value.toFixed(2)}%
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isHigh ? 'bg-red-500' : value > 5 ? 'bg-yellow-500' : 'bg-green-500'
          }`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
    </div>
  );
}

export default function SecurityCheck({
  address,
  chain = 'ethereum',
  security = null,
  loading = false,
  onCheck,
  compact = false,
}) {
  const [localAddress, setLocalAddress] = useState(address || '');
  const [localChain, setLocalChain] = useState(chain);

  // Update local state when props change
  useEffect(() => {
    if (address) setLocalAddress(address);
    if (chain) setLocalChain(chain);
  }, [address, chain]);

  const handleCheck = () => {
    if (localAddress && onCheck) {
      onCheck(localAddress, localChain);
    }
  };

  // Determine risk level
  const riskLevel = security?.riskLevel || 'unknown';
  const riskConfig = RISK_LEVELS[riskLevel] || RISK_LEVELS.medium_risk;

  // Get active issues
  const activeIssues = SECURITY_CHECKS.filter(check => {
    const value = security?.[check.key];
    return value === true || value === '1' || value === 1;
  });

  // Compact view for signal table
  if (compact) {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border ${riskConfig.bgColor} ${riskConfig.borderColor}`}>
        <ScoreRing score={security?.securityScore || 0} size={36} />
        <div>
          <div className={`text-sm font-medium ${riskConfig.color}`}>
            {riskConfig.label}
          </div>
          {activeIssues.length > 0 && (
            <div className="text-xs text-gray-500">
              {activeIssues.length} issue{activeIssues.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Header with search form */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Token Security Check</h3>
        
        <div className="flex gap-3">
          {/* Chain selector */}
          <select
            value={localChain}
            onChange={(e) => setLocalChain(e.target.value)}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ethereum">Ethereum</option>
            <option value="bsc">BSC</option>
            <option value="polygon">Polygon</option>
            <option value="arbitrum">Arbitrum</option>
            <option value="optimism">Optimism</option>
            <option value="avalanche">Avalanche</option>
            <option value="base">Base</option>
          </select>
          
          {/* Address input */}
          <input
            type="text"
            placeholder="Token contract address..."
            value={localAddress}
            onChange={(e) => setLocalAddress(e.target.value)}
            className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
          />
          
          {/* Check button */}
          <button
            onClick={handleCheck}
            disabled={loading || !localAddress}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Checking...' : 'Check'}
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="p-12 flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="mt-4 text-gray-500">Analyzing contract security...</p>
        </div>
      )}

      {/* Security results */}
      {!loading && security && (
        <div className="p-6">
          {/* Honeypot warning */}
          {security.isHoneypot && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-3xl">🍯</span>
                <div>
                  <h4 className="font-bold text-red-800">HONEYPOT DETECTED</h4>
                  <p className="text-sm text-red-600">
                    This token cannot be sold. Do not interact with this contract.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Main stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Score */}
            <div className="flex flex-col items-center p-4 bg-gray-50 rounded-lg">
              <ScoreRing score={security.securityScore || 0} />
              <div className={`mt-2 px-3 py-1 rounded-full text-sm font-medium ${riskConfig.bgColor} ${riskConfig.color}`}>
                {riskConfig.label}
              </div>
            </div>

            {/* Taxes */}
            <div className="p-4 bg-gray-50 rounded-lg space-y-4">
              <h4 className="font-medium text-gray-900">Token Taxes</h4>
              <TaxBar label="Buy Tax" value={security.buyTax || 0} />
              <TaxBar label="Sell Tax" value={security.sellTax || 0} />
            </div>

            {/* Token info */}
            <div className="p-4 bg-gray-50 rounded-lg space-y-3">
              <h4 className="font-medium text-gray-900">Token Info</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Holders</span>
                  <span className="font-medium">{security.holderCount?.toLocaleString() || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Creator</span>
                  <span className="font-mono text-xs">
                    {security.creatorAddress 
                      ? `${security.creatorAddress.slice(0, 6)}...${security.creatorAddress.slice(-4)}`
                      : 'N/A'
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Open Source</span>
                  <span className={security.isOpenSource ? 'text-green-600' : 'text-red-600'}>
                    {security.isOpenSource ? 'Yes ✓' : 'No ✗'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Security checks */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <h4 className="font-medium text-gray-900">Security Checks</h4>
            </div>
            <div className="divide-y divide-gray-100">
              {SECURITY_CHECKS.map((check) => {
                const value = security[check.key];
                const isActive = value === true || value === '1' || value === 1;
                const isPassed = !isActive;
                
                return (
                  <div 
                    key={check.key}
                    className={`px-4 py-3 flex items-center justify-between ${
                      isActive ? 'bg-red-50' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{check.icon}</span>
                      <span className="text-sm text-gray-700">{check.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isActive && (
                        <span className={`px-2 py-0.5 text-xs font-medium rounded ${SEVERITY_COLORS[check.severity]}`}>
                          {check.severity.toUpperCase()}
                        </span>
                      )}
                      <span className={`text-sm font-medium ${isPassed ? 'text-green-600' : 'text-red-600'}`}>
                        {isPassed ? '✓ Passed' : '✗ Failed'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Warnings */}
          {security.warnings?.length > 0 && (
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-3">Warnings</h4>
              <div className="space-y-2">
                {security.warnings.map((warning, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <span className="text-yellow-600">⚠️</span>
                    <span className="text-sm text-yellow-800">{warning}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!loading && !security && (
        <div className="p-12 text-center text-gray-500">
          <svg className="mx-auto w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <p className="mt-4 font-medium">Enter a token address to check security</p>
          <p className="text-sm">We'll analyze the contract for potential risks</p>
        </div>
      )}
    </div>
  );
}
