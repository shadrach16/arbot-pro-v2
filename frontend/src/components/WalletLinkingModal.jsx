/**
 * Wallet Linking Modal
 * 
 * Modal for linking wallet to user account with signature verification.
 */

import React, { useState, useEffect } from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { useRequireWallet } from '../hooks/useRequireWallet';

function WalletLinkingModal({ isOpen, onClose, onSuccess }) {
  const { connectors, connect, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const { address, isConnected, connector } = useAccount();
  const { 
    isLinking, 
    linkingError, 
    linkingStep, 
    linkCurrentWallet,
    isCurrentWalletLinked,
  } = useRequireWallet();
  
  const [step, setStep] = useState('connect'); // connect, sign, success, error

  // Reset step when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setStep(isConnected ? 'sign' : 'connect');
    }
  }, [isOpen, isConnected]);

  // Update step based on linking status
  useEffect(() => {
    if (linkingStep === 'complete') {
      setStep('success');
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 2000);
    }
    if (linkingError) {
      setStep('error');
    }
  }, [linkingStep, linkingError, onSuccess, onClose]);

  if (!isOpen) return null;

  const handleConnect = async (connectorId) => {
    const selectedConnector = connectors.find(c => c.id === connectorId);
    if (selectedConnector) {
      connect({ connector: selectedConnector });
    }
  };

  const handleSign = async () => {
    setStep('sign');
    const result = await linkCurrentWallet();
    if (!result.success) {
      setStep('error');
    }
  };

  const handleRetry = () => {
    setStep(isConnected ? 'sign' : 'connect');
  };

  const handleDisconnect = () => {
    disconnect();
    setStep('connect');
  };

  const getStepContent = () => {
    switch (step) {
      case 'connect':
        return (
          <>
            <h2 className="text-xl font-semibold text-white mb-2">Connect Wallet</h2>
            <p className="text-gray-400 mb-6">
              Select your wallet to link it to your Arbot Pro account
            </p>
            <div className="space-y-3">
              {connectors.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleConnect(c.id)}
                  disabled={isConnecting}
                  className="w-full flex items-center gap-3 p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors disabled:opacity-50"
                >
                  {c.icon && (
                    <img src={c.icon} alt={c.name} className="w-8 h-8" />
                  )}
                  <span className="text-white font-medium">{c.name}</span>
                  {isConnecting && (
                    <span className="ml-auto">
                      <svg className="animate-spin h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    </span>
                  )}
                </button>
              ))}
            </div>
          </>
        );

      case 'sign':
        return (
          <>
            <h2 className="text-xl font-semibold text-white mb-2">Verify Ownership</h2>
            <p className="text-gray-400 mb-6">
              Sign a message to verify you own this wallet
            </p>
            
            {/* Connected wallet info */}
            <div className="bg-gray-700 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Connected Wallet</p>
                  <p className="text-white font-mono">
                    {address?.slice(0, 6)}...{address?.slice(-4)}
                  </p>
                </div>
                <button
                  onClick={handleDisconnect}
                  className="text-gray-400 hover:text-white text-sm"
                >
                  Disconnect
                </button>
              </div>
            </div>

            {/* Signing status */}
            {isLinking && (
              <div className="flex items-center justify-center gap-3 mb-6">
                <svg className="animate-spin h-6 w-6 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-gray-300">
                  {linkingStep === 'fetching-nonce' && 'Preparing signature request...'}
                  {linkingStep === 'signing' && 'Please sign the message in your wallet...'}
                  {linkingStep === 'linking' && 'Linking wallet to your account...'}
                </span>
              </div>
            )}

            {!isLinking && (
              <button
                onClick={handleSign}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                Sign Message
              </button>
            )}
          </>
        );

      case 'success':
        return (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">Wallet Linked!</h2>
            <p className="text-gray-400">
              Your wallet has been successfully linked to your account.
            </p>
          </div>
        );

      case 'error':
        return (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">Linking Failed</h2>
            <p className="text-red-400 mb-6">
              {linkingError || 'An error occurred while linking your wallet.'}
            </p>
            <button
              onClick={handleRetry}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Try Again
            </button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-gray-800 rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Step indicator */}
        {(step === 'connect' || step === 'sign') && (
          <div className="flex justify-center mb-6">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${step === 'connect' ? 'bg-blue-500' : 'bg-green-500'}`} />
              <div className="w-8 h-0.5 bg-gray-600" />
              <div className={`w-3 h-3 rounded-full ${step === 'sign' ? 'bg-blue-500' : 'bg-gray-600'}`} />
            </div>
          </div>
        )}

        {getStepContent()}
      </div>
    </div>
  );
}

export default WalletLinkingModal;
