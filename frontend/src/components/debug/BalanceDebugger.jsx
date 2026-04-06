// src/components/debug/BalanceDebugger.jsx
import React, { useState } from 'react';
import { useAccount, useChainId } from 'wagmi';
import { useNetworkManager } from '../../context/NetworkContext';
import { useTokenBalance } from '../../hooks/useTokenBalance';
import { Bug, X, RefreshCw } from 'lucide-react';

/**
 * Balance Debugger Component
 * Add this temporarily to your SwapInterface to debug balance issues
 * 
 * Usage in SwapInterface.jsx:
 * import BalanceDebugger from './debug/BalanceDebugger';
 * 
 * // Add before the return statement
 * <BalanceDebugger fromToken={fromToken} toToken={toToken} />
 */
const BalanceDebugger = ({ fromToken, toToken }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { activeNetwork, getCurrentNetwork } = useNetworkManager();
  
  const { data: fromBalance, isLoading: fromLoading, error: fromError } = useTokenBalance(fromToken, activeNetwork);
  const { data: toBalance, isLoading: toLoading, error: toError } = useTokenBalance(toToken, activeNetwork);

  const currentNetwork = getCurrentNetwork();

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-50 bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-full shadow-lg transition-all"
        title="Debug Balances"
      >
        <Bug size={20} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 bg-[#1e1e24] border border-purple-500 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in">
      {/* Header */}
      <div className="bg-purple-600 p-3 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white font-bold">
          <Bug size={18} />
          Balance Debugger
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-white hover:bg-purple-700 p-1 rounded transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 max-h-[600px] overflow-y-auto text-xs font-mono">
        {/* Wallet Info */}
        <div className="mb-4 p-3 bg-[#27262c] rounded-lg">
          <h3 className="text-purple-400 font-bold mb-2">Wallet Info</h3>
          <div className="space-y-1 text-gray-300">
            <div>Connected: <span className={isConnected ? 'text-green-400' : 'text-red-400'}>{isConnected ? 'Yes' : 'No'}</span></div>
            <div>Address: <span className="text-blue-400">{address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'None'}</span></div>
            <div>Chain ID: <span className="text-yellow-400">{chainId || 'Unknown'}</span></div>
            <div>Active Network: <span className="text-green-400">{activeNetwork}</span></div>
            <div>Network Label: <span className="text-green-400">{currentNetwork?.label}</span></div>
          </div>
        </div>

        {/* Phantom Wallet Check */}
        <div className="mb-4 p-3 bg-[#27262c] rounded-lg">
          <h3 className="text-purple-400 font-bold mb-2">Phantom Wallet</h3>
          <div className="space-y-1 text-gray-300">
            <div>Detected: <span className={window.phantom ? 'text-green-400' : 'text-red-400'}>{window.phantom ? 'Yes' : 'No'}</span></div>
            <div>Ethereum: <span className={window.phantom?.ethereum ? 'text-green-400' : 'text-red-400'}>{window.phantom?.ethereum ? 'Yes' : 'No'}</span></div>
            <div>Solana: <span className={window.phantom?.solana ? 'text-green-400' : 'text-red-400'}>{window.phantom?.solana ? 'Yes' : 'No'}</span></div>
            {window.solana?.publicKey && (
              <div>SOL Address: <span className="text-blue-400">{window.solana.publicKey.toString().slice(0, 6)}...</span></div>
            )}
          </div>
        </div>

        {/* FROM Token */}
        <div className="mb-4 p-3 bg-[#27262c] rounded-lg">
          <h3 className="text-purple-400 font-bold mb-2">FROM Token: {fromToken.symbol}</h3>
          <div className="space-y-1 text-gray-300">
            <div>Address: <span className="text-blue-400 break-all">{fromToken.address || 'native'}</span></div>
            <div>Network: <span className="text-yellow-400">{fromToken.network || activeNetwork}</span></div>
            <div>Loading: <span className={fromLoading ? 'text-yellow-400' : 'text-green-400'}>{fromLoading ? 'Yes' : 'No'}</span></div>
            
            {fromError && (
              <div className="text-red-400">
                Error: {fromError.message}
              </div>
            )}
            
            {fromBalance ? (
              <>
                <div>Balance (Raw): <span className="text-green-400">{fromBalance.value?.toString() || 'N/A'}</span></div>
                <div>Balance (Formatted): <span className="text-green-400 font-bold">{fromBalance.formatted || '0'}</span></div>
                <div>Decimals: <span className="text-blue-400">{fromBalance.decimals}</span></div>
                <div>Symbol: <span className="text-yellow-400">{fromBalance.symbol}</span></div>
              </>
            ) : (
              <div className="text-gray-500">No balance data</div>
            )}
          </div>
        </div>

        {/* TO Token */}
        <div className="mb-4 p-3 bg-[#27262c] rounded-lg">
          <h3 className="text-purple-400 font-bold mb-2">TO Token: {toToken.symbol}</h3>
          <div className="space-y-1 text-gray-300">
            <div>Address: <span className="text-blue-400 break-all">{toToken.address || 'native'}</span></div>
            <div>Network: <span className="text-yellow-400">{toToken.network || activeNetwork}</span></div>
            <div>Loading: <span className={toLoading ? 'text-yellow-400' : 'text-green-400'}>{toLoading ? 'Yes' : 'No'}</span></div>
            
            {toError && (
              <div className="text-red-400">
                Error: {toError.message}
              </div>
            )}
            
            {toBalance ? (
              <>
                <div>Balance (Raw): <span className="text-green-400">{toBalance.value?.toString() || 'N/A'}</span></div>
                <div>Balance (Formatted): <span className="text-green-400 font-bold">{toBalance.formatted || '0'}</span></div>
                <div>Decimals: <span className="text-blue-400">{toBalance.decimals}</span></div>
                <div>Symbol: <span className="text-yellow-400">{toBalance.symbol}</span></div>
              </>
            ) : (
              <div className="text-gray-500">No balance data</div>
            )}
          </div>
        </div>

        {/* Network Mismatch Warning */}
        {isConnected && chainId !== currentNetwork?.id && (
          <div className="p-3 bg-red-500/20 border border-red-500 rounded-lg">
            <div className="text-red-400 font-bold">⚠ Network Mismatch!</div>
            <div className="text-red-300 text-xs mt-1">
              Your wallet is on Chain ID {chainId}, but the app expects Chain ID {currentNetwork?.id} ({currentNetwork?.name})
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-4 p-3 bg-[#27262c] rounded-lg">
          <h3 className="text-purple-400 font-bold mb-2">Quick Checks</h3>
          <div className="space-y-2 text-gray-300 text-xs">
            <div>✓ Check if Phantom shows POL balance in wallet</div>
            <div>✓ Ensure you're on Polygon network in Phantom</div>
            <div>✓ Verify POL token address matches your token</div>
            <div>✓ Check browser console for errors</div>
            <div>✓ Try switching networks back and forth</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BalanceDebugger;