/**
 * Crypto Checkout Modal
 * 
 * Multi-stage modal that guides users through crypto payment for subscriptions.
 * Supports both direct wallet transfers and manual payment verification.
 * Integrates with background scanning when wallet is connected.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useAccount, useSendTransaction, useChainId, useSwitchChain, useWaitForTransactionReceipt, useWriteContract } from 'wagmi';
import { parseEther, parseUnits, encodeFunctionData } from 'viem';
import { useSubscription } from '../context/SubscriptionContext';
import ConnectWalletModal from './ConnectWalletModal';
import { 
  Wallet, Loader2, CheckCircle2, XCircle, Clock, Copy, ExternalLink, 
  AlertCircle, ArrowRight, RefreshCw, Shield, Zap
} from 'lucide-react';

// Chain configurations for display and transactions
const CHAIN_CONFIG = {
  ethereum: { 
    name: 'Ethereum', 
    symbol: 'ETH', 
    explorer: 'https://etherscan.io/tx/',
    chainId: 1,
    color: 'bg-blue-500'
  },
  bsc: { 
    name: 'BNB Chain', 
    symbol: 'BNB', 
    explorer: 'https://bscscan.com/tx/',
    chainId: 56,
    color: 'bg-yellow-500'
  },
  polygon: { 
    name: 'Polygon', 
    symbol: 'MATIC', 
    explorer: 'https://polygonscan.com/tx/',
    chainId: 137,
    color: 'bg-purple-500'
  },
  arbitrum: { 
    name: 'Arbitrum', 
    symbol: 'ETH', 
    explorer: 'https://arbiscan.io/tx/',
    chainId: 42161,
    color: 'bg-blue-400'
  },
  base: { 
    name: 'Base', 
    symbol: 'ETH', 
    explorer: 'https://basescan.org/tx/',
    chainId: 8453,
    color: 'bg-blue-600'
  },
};

// Token configurations with contract addresses
const TOKEN_CONFIG = {
  USDC: {
    decimals: 6,
    contracts: {
      ethereum: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      polygon: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174',
      bsc: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
      arbitrum: '0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8',
      base: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    }
  },
  USDT: {
    decimals: 6,
    contracts: {
      ethereum: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      polygon: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
      bsc: '0x55d398326f99059fF775485246999027B3197955',
      arbitrum: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
    }
  },
  ETH: { decimals: 18, isNative: true },
  BNB: { decimals: 18, isNative: true },
  MATIC: { decimals: 18, isNative: true },
};

// ERC20 ABI for transfer
const ERC20_ABI = [
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    outputs: [{ name: '', type: 'bool' }]
  }
];

// Countdown timer component
function CountdownTimer({ expiresAt, onExpire }) {
  const [timeLeft, setTimeLeft] = useState('');
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!expiresAt) return;

    const updateTimer = () => {
      const now = new Date();
      const expiry = new Date(expiresAt);
      const diff = expiry - now;

      if (diff <= 0) {
        setIsExpired(true);
        setTimeLeft('Expired');
        onExpire?.();
        return;
      }

      const minutes = Math.floor(diff / 60000);
      const seconds = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  return (
    <div className={`flex items-center gap-2 ${isExpired ? 'text-red-400' : 'text-yellow-400'}`}>
      <Clock size={16} />
      <span className="font-mono font-bold">{timeLeft}</span>
    </div>
  );
}

// Copy button component
function CopyButton({ text, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg transition-all ${
        copied
          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
          : 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 hover:border-white/20'
      }`}
    >
      {copied ? (
        <>
          <CheckCircle2 size={14} />
          Copied!
        </>
      ) : (
        <>
          <Copy size={14} />
          {label}
        </>
      )}
    </button>
  );
}

// Summary Stage - Shows order details before payment
function SummaryStage({ checkout, plan, onProceed, onCancel, isWalletConnected, onConnectWallet }) {
  const chainInfo = CHAIN_CONFIG[checkout?.chain] || { name: checkout?.chain };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="w-16 h-16 mx-auto bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/20">
          <Zap size={32} className="text-white" />
        </div>
        <h3 className="text-xl font-bold text-white mb-2">
          Upgrade to {plan?.name || checkout?.plan}
        </h3>
        <p className="text-gray-400">Review your order details</p>
      </div>

      {/* Order Details */}
      <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-4 space-y-3">
        <div className="flex justify-between text-gray-300">
          <span>Plan</span>
          <span className="text-white font-medium">{plan?.name || checkout?.plan}</span>
        </div>
        <div className="flex justify-between text-gray-300">
          <span>Period</span>
          <span className="text-white font-medium capitalize">{checkout?.period || 'Monthly'}</span>
        </div>
        <div className="flex justify-between text-gray-300">
          <span>Network</span>
          <span className="flex items-center gap-2 text-white font-medium">
            <span className={`w-2 h-2 rounded-full ${chainInfo.color || 'bg-gray-500'}`} />
            {chainInfo.name}
          </span>
        </div>
        <hr className="border-white/10" />
        <div className="flex justify-between items-center">
          <span className="text-gray-300 text-lg">Total</span>
          <div className="text-right">
            <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              {checkout?.tokenAmount} {checkout?.token}
            </span>
            <p className="text-gray-500 text-sm">≈ ${checkout?.usdAmount} USD</p>
          </div>
        </div>
      </div>

      {/* Time Warning */}
      <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="text-yellow-400 flex-shrink-0 mt-0.5" size={20} />
        <p className="text-yellow-400/90 text-sm">
          Price is locked for <strong>10 minutes</strong>. Complete your payment before the timer expires to secure this rate.
        </p>
      </div>

      {/* Wallet Status */}
      {!isWalletConnected && (
        <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                <Wallet size={20} className="text-gray-400" />
              </div>
              <div>
                <p className="text-white font-medium">Connect Wallet</p>
                <p className="text-gray-500 text-sm">Pay directly from your wallet</p>
              </div>
            </div>
            <button
              onClick={onConnectWallet}
              className="px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-lg text-sm font-medium hover:bg-emerald-500/30 transition-colors border border-emerald-500/30"
            >
              Connect
            </button>
          </div>
        </div>
      )}

      {isWalletConnected && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
            <CheckCircle2 size={20} className="text-emerald-400" />
          </div>
          <div>
            <p className="text-emerald-400 font-medium">Wallet Connected</p>
            <p className="text-emerald-400/70 text-sm">Ready for direct payment</p>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl transition-colors font-medium border border-white/10"
        >
          Cancel
        </button>
        <button
          onClick={onProceed}
          className="flex-1 py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white rounded-xl transition-all font-semibold shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
        >
          Continue
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

// Payment Stage - Shows payment instructions and wallet transfer option
function PaymentStage({ 
  checkout, 
  onVerify, 
  onCancel, 
  onExpire, 
  isWalletConnected, 
  onConnectWallet,
  onDirectTransfer,
  isTransferring,
  transferError
}) {
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(isWalletConnected ? 'wallet' : 'manual');
  const chainInfo = CHAIN_CONFIG[checkout?.chain] || { name: checkout?.chain };

  const handleManualSubmit = () => {
    if (!txHash.trim()) {
      setError('Please enter the transaction hash');
      return;
    }
    if (!txHash.match(/^0x[a-fA-F0-9]{64}$/)) {
      setError('Invalid transaction hash format');
      return;
    }
    onVerify(txHash);
  };

  return (
    <div className="space-y-6">
      {/* Header with Timer */}
      <div className="text-center">
        <h3 className="text-xl font-bold text-white mb-3">Send Payment</h3>
        <div className="flex items-center justify-center">
          <CountdownTimer expiresAt={checkout?.expiresAt} onExpire={onExpire} />
        </div>
      </div>

      {/* Payment Amount */}
      <div className="bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 border border-emerald-500/20 rounded-xl p-6 text-center">
        <p className="text-gray-400 text-sm mb-2">Amount to send</p>
        <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 mb-1">
          {checkout?.tokenAmount} {checkout?.token}
        </div>
        <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
          <span className={`w-2 h-2 rounded-full ${chainInfo.color || 'bg-gray-500'}`} />
          on {chainInfo.name}
        </div>
      </div>

      {/* Payment Method Toggle */}
      <div className="bg-white/5 rounded-xl p-1.5 flex gap-1.5">
        <button
          onClick={() => setPaymentMethod('wallet')}
          className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${
            paymentMethod === 'wallet'
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Wallet size={16} />
          {isWalletConnected ? 'Pay from Wallet' : 'Connect & Pay'}
        </button>
        <button
          onClick={() => setPaymentMethod('manual')}
          className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${
            paymentMethod === 'manual'
              ? 'bg-white/10 text-white border border-white/20'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Copy size={16} />
          Manual Transfer
        </button>
      </div>

      {/* Wallet Payment Method */}
      {paymentMethod === 'wallet' && (
        <div className="space-y-4">
          {!isWalletConnected ? (
            <div className="bg-white/5 rounded-xl p-6 text-center">
              <div className="w-16 h-16 mx-auto bg-white/10 rounded-2xl flex items-center justify-center mb-4">
                <Wallet size={28} className="text-gray-400" />
              </div>
              <h4 className="text-white font-semibold mb-2">Connect Your Wallet</h4>
              <p className="text-gray-400 text-sm mb-4">
                Connect your wallet to pay directly with one click
              </p>
              <button
                onClick={onConnectWallet}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white rounded-xl font-semibold transition-all shadow-lg shadow-emerald-500/20"
              >
                Connect Wallet
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Shield size={20} className="text-emerald-400" />
                  <span className="text-emerald-400 font-medium">Secure Direct Transfer</span>
                </div>
                <p className="text-gray-400 text-sm">
                  Click the button below to send {checkout?.tokenAmount} {checkout?.token} directly from your connected wallet. 
                  The transaction will be verified automatically.
                </p>
              </div>

              {transferError && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-3">
                  <AlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={18} />
                  <p className="text-red-400 text-sm">{transferError}</p>
                </div>
              )}

              <button
                onClick={onDirectTransfer}
                disabled={isTransferring}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 disabled:from-gray-600 disabled:to-gray-600 text-white rounded-xl font-semibold transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-3"
              >
                {isTransferring ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Processing Transaction...
                  </>
                ) : (
                  <>
                    <Wallet size={20} />
                    Pay {checkout?.tokenAmount} {checkout?.token}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Manual Payment Method */}
      {paymentMethod === 'manual' && (
        <div className="space-y-4">
          {/* Payment Address */}
          <div className="bg-white/5 rounded-xl p-4 space-y-3">
            <label className="text-gray-400 text-sm font-medium">Send to this address:</label>
            <div className="flex gap-2 items-center">
              <code className="flex-1 bg-gray-900/50 p-3 rounded-lg text-white text-sm font-mono break-all border border-white/10">
                {checkout?.paymentWallet}
              </code>
              <CopyButton text={checkout?.paymentWallet} />
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-white/5 rounded-xl p-4 space-y-3">
            <h4 className="text-white font-medium flex items-center gap-2">
              <AlertCircle size={16} className="text-yellow-400" />
              Instructions
            </h4>
            <ol className="text-gray-400 text-sm space-y-2 list-decimal list-inside">
              <li>Open your wallet (MetaMask, Trust Wallet, etc.)</li>
              <li>Send exactly <span className="text-emerald-400 font-semibold">{checkout?.tokenAmount} {checkout?.token}</span></li>
              <li>Make sure you're on <span className="text-cyan-400 font-semibold">{chainInfo.name}</span></li>
              <li>Copy the transaction hash after sending</li>
              <li>Paste it below to verify your payment</li>
            </ol>
          </div>

          {/* Transaction Hash Input */}
          <div className="space-y-2">
            <label className="text-gray-400 text-sm font-medium">Transaction Hash:</label>
            <input
              type="text"
              value={txHash}
              onChange={(e) => { setTxHash(e.target.value); setError(''); }}
              placeholder="0x..."
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder-gray-500 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/20 font-mono text-sm"
            />
            {error && (
              <p className="text-red-400 text-sm flex items-center gap-2">
                <AlertCircle size={14} />
                {error}
              </p>
            )}
          </div>

          <button
            onClick={handleManualSubmit}
            disabled={!txHash.trim()}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 disabled:from-gray-700 disabled:to-gray-700 disabled:cursor-not-allowed text-white rounded-xl font-semibold transition-all shadow-lg shadow-emerald-500/20"
          >
            Verify Payment
          </button>
        </div>
      )}

      {/* Cancel Button */}
      <button
        onClick={onCancel}
        className="w-full py-3 bg-white/5 hover:bg-white/10 text-gray-400 rounded-xl transition-colors font-medium border border-white/10"
      >
        Cancel
      </button>
    </div>
  );
}

// Verifying Stage
function VerifyingStage() {
  return (
    <div className="text-center py-12 space-y-6">
      <div className="relative w-20 h-20 mx-auto">
        <div className="absolute inset-0 border-4 border-emerald-500/30 rounded-full" />
        <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
      <div>
        <h3 className="text-xl font-bold text-white mb-2">
          Verifying Payment
        </h3>
        <p className="text-gray-400">
          Please wait while we confirm your transaction on the blockchain...
        </p>
      </div>
      <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
        <Shield size={16} />
        Secure verification in progress
      </div>
    </div>
  );
}

// Success Stage
function SuccessStage({ checkout, plan, onClose }) {
  const chainInfo = CHAIN_CONFIG[checkout?.chain] || {};

  return (
    <div className="text-center py-8 space-y-6">
      <div className="w-24 h-24 mx-auto bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/30">
        <CheckCircle2 size={48} className="text-white" />
      </div>
      <div>
        <h3 className="text-2xl font-bold text-white mb-2">
          Payment Successful! 🎉
        </h3>
        <p className="text-gray-400">
          Welcome to <span className="text-emerald-400 font-semibold">{plan?.name || checkout?.plan}</span>! 
          <br />Your subscription is now active.
        </p>
      </div>

      {checkout?.txHash && chainInfo.explorer && (
        <a
          href={`${chainInfo.explorer}${checkout.txHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          View transaction on {chainInfo.name}
          <ExternalLink size={16} />
        </a>
      )}

      <button
        onClick={onClose}
        className="w-full py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white rounded-xl font-semibold transition-all shadow-lg shadow-emerald-500/20"
      >
        Start Using Premium Features
      </button>
    </div>
  );
}

// Failed Stage
function FailedStage({ error, onRetry, onCancel }) {
  return (
    <div className="text-center py-8 space-y-6">
      <div className="w-20 h-20 mx-auto bg-red-500/20 rounded-full flex items-center justify-center">
        <XCircle size={40} className="text-red-400" />
      </div>
      <div>
        <h3 className="text-xl font-bold text-white mb-2">
          Payment Failed
        </h3>
        <p className="text-gray-400">
          {error || 'We could not verify your payment. Please try again.'}
        </p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl transition-colors font-medium border border-white/10"
        >
          Cancel
        </button>
        <button
          onClick={onRetry}
          className="flex-1 py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
        >
          <RefreshCw size={18} />
          Try Again
        </button>
      </div>
    </div>
  );
}

// Expired Stage
function ExpiredStage({ onRestart, onCancel }) {
  return (
    <div className="text-center py-8 space-y-6">
      <div className="w-20 h-20 mx-auto bg-yellow-500/20 rounded-full flex items-center justify-center">
        <Clock size={40} className="text-yellow-400" />
      </div>
      <div>
        <h3 className="text-xl font-bold text-white mb-2">
          Session Expired
        </h3>
        <p className="text-gray-400">
          The payment session has expired. Please start a new checkout to get an updated price.
        </p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl transition-colors font-medium border border-white/10"
        >
          Cancel
        </button>
        <button
          onClick={onRestart}
          className="flex-1 py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
        >
          <RefreshCw size={18} />
          Start New Checkout
        </button>
      </div>
    </div>
  );
}

// Main Modal Component
export default function CryptoCheckoutModal({ isOpen, onClose, plan, selectedToken, selectedChain, period = 'monthly' }) {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync, isPending: isSendPending } = useSendTransaction();
  const { writeContractAsync, isPending: isWritePending } = useWriteContract();
  
  const {
    checkoutStatus,
    activeCheckout,
    checkoutError,
    initiateCheckout,
    verifyPayment,
    cancelCheckout,
    CHECKOUT_STATUS,
    plans,
  } = useSubscription();

  const [stage, setStage] = useState('summary');
  const [localCheckout, setLocalCheckout] = useState(null);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [transferError, setTransferError] = useState(null);
  const [pendingTxHash, setPendingTxHash] = useState(null);
  const [isTransferring, setIsTransferring] = useState(false);

  // Wait for transaction receipt
  const { isLoading: isWaitingTx, isSuccess: isTxConfirmed } = useWaitForTransactionReceipt({
    hash: pendingTxHash,
    enabled: !!pendingTxHash,
  });

  // Get plan details - ensure plans is an array before calling find
  const planDetails = useMemo(() => {
    const plansArray = Array.isArray(plans) ? plans : [];
    return plansArray.find(p => p.id === plan) || { id: plan, name: plan };
  }, [plans, plan]);

  // Start checkout when modal opens
  useEffect(() => {
    if (isOpen && !activeCheckout && checkoutStatus === CHECKOUT_STATUS.IDLE) {
      handleStartCheckout();
    }
  }, [isOpen]);

  // Update stage based on checkout status
  useEffect(() => {
    switch (checkoutStatus) {
      case CHECKOUT_STATUS.CREATING:
        setStage('loading');
        break;
      case CHECKOUT_STATUS.AWAITING_PAYMENT:
        setStage('payment');
        if (activeCheckout) setLocalCheckout(activeCheckout);
        break;
      case CHECKOUT_STATUS.VERIFYING:
        setStage('verifying');
        break;
      case CHECKOUT_STATUS.SUCCESS:
        setStage('success');
        break;
      case CHECKOUT_STATUS.FAILED:
        setStage('failed');
        break;
      case CHECKOUT_STATUS.EXPIRED:
        setStage('expired');
        break;
      default:
        break;
    }
  }, [checkoutStatus, activeCheckout, CHECKOUT_STATUS]);

  // Handle transaction confirmation
  useEffect(() => {
    if (isTxConfirmed && pendingTxHash) {
      handleVerify(pendingTxHash);
      setPendingTxHash(null);
      setIsTransferring(false);
    }
  }, [isTxConfirmed, pendingTxHash]);

  const handleStartCheckout = async () => {
    try {
      const checkout = await initiateCheckout(plan, selectedToken, selectedChain, period);
      setLocalCheckout(checkout);
      setStage('summary');
    } catch (error) {
      console.error('Checkout error:', error);
    }
  };

  const handleProceedToPayment = () => {
    setStage('payment');
  };

  const handleVerify = async (txHash) => {
    try {
      await verifyPayment(localCheckout?.checkoutId, txHash);
    } catch (error) {
      console.error('Verify error:', error);
    }
  };

  const handleDirectTransfer = async () => {
    if (!isConnected || !localCheckout) return;
    
    setTransferError(null);
    setIsTransferring(true);
    
    try {
      const checkout = localCheckout;
      const token = checkout.token;
      const chain = checkout.chain;
      const amount = checkout.tokenAmount;
      const targetWallet = checkout.paymentWallet;
      
      const chainConfig = CHAIN_CONFIG[chain];
      const tokenConfig = TOKEN_CONFIG[token];
      
      if (!chainConfig || !tokenConfig) {
        throw new Error('Unsupported token or chain');
      }

      // Switch chain if needed
      if (chainId !== chainConfig.chainId) {
        try {
          await switchChainAsync({ chainId: chainConfig.chainId });
        } catch (err) {
          throw new Error(`Please switch to ${chainConfig.name} network`);
        }
      }

      let txHash;

      if (tokenConfig.isNative) {
        // Native token transfer (ETH, BNB, MATIC)
        const amountInWei = parseEther(amount.toString());
        
        txHash = await sendTransactionAsync({
          to: targetWallet,
          value: amountInWei,
        });
      } else {
        // ERC20 token transfer
        const tokenAddress = tokenConfig.contracts[chain];
        if (!tokenAddress) {
          throw new Error(`${token} not supported on ${chainConfig.name}`);
        }

        const amountInUnits = parseUnits(amount.toString(), tokenConfig.decimals);
        
        // Use writeContract for ERC20 transfers
        txHash = await writeContractAsync({
          address: tokenAddress,
          abi: ERC20_ABI,
          functionName: 'transfer',
          args: [targetWallet, amountInUnits],
        });
      }

      if (txHash) {
        setPendingTxHash(txHash);
        setStage('verifying');
      }
    } catch (error) {
      console.error('Transfer error:', error);
      let errorMessage = 'Transaction failed. Please try again.';
      
      if (error.message?.includes('rejected') || error.message?.includes('denied')) {
        errorMessage = 'Transaction was rejected by user';
      } else if (error.message?.includes('insufficient')) {
        errorMessage = 'Insufficient balance for this transaction';
      } else if (error.message?.includes('switch')) {
        errorMessage = error.message;
      }
      
      setTransferError(errorMessage);
      setIsTransferring(false);
    }
  };

  const handleCancel = () => {
    cancelCheckout();
    setLocalCheckout(null);
    setPendingTxHash(null);
    setTransferError(null);
    setIsTransferring(false);
    onClose();
  };

  const handleExpire = () => {
    setStage('expired');
  };

  const handleRetry = () => {
    setTransferError(null);
    setIsTransferring(false);
    setStage('payment');
  };

  const handleRestart = () => {
    cancelCheckout();
    setLocalCheckout(null);
    setPendingTxHash(null);
    setTransferError(null);
    setIsTransferring(false);
    handleStartCheckout();
  };

  const handleConnectWallet = () => {
    setShowConnectModal(true);
  };

  if (!isOpen) return null;

  const checkout = localCheckout || activeCheckout;
  const transferInProgress = isTransferring || isSendPending || isWritePending || isWaitingTx;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          onClick={handleCancel}
        />

        {/* Modal */}
        <div className="relative bg-[#0f0f14] rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 max-h-[90vh] overflow-y-auto border border-white/10">
          {/* Close button */}
          <button
            onClick={handleCancel}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <XCircle size={18} />
          </button>

          {/* Content based on stage */}
          {stage === 'loading' && (
            <div className="text-center py-12">
              <div className="relative w-16 h-16 mx-auto mb-4">
                <div className="absolute inset-0 border-4 border-emerald-500/30 rounded-full" />
                <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              </div>
              <p className="text-gray-400">Creating checkout session...</p>
            </div>
          )}

          {stage === 'summary' && checkout && (
            <SummaryStage
              checkout={checkout}
              plan={planDetails}
              onProceed={handleProceedToPayment}
              onCancel={handleCancel}
              isWalletConnected={isConnected}
              onConnectWallet={handleConnectWallet}
            />
          )}

          {stage === 'payment' && checkout && (
            <PaymentStage
              checkout={checkout}
              onVerify={handleVerify}
              onCancel={handleCancel}
              onExpire={handleExpire}
              isWalletConnected={isConnected}
              onConnectWallet={handleConnectWallet}
              onDirectTransfer={handleDirectTransfer}
              isTransferring={transferInProgress}
              transferError={transferError}
            />
          )}

          {stage === 'verifying' && <VerifyingStage />}

          {stage === 'success' && (
            <SuccessStage
              checkout={{ ...checkout, txHash: pendingTxHash || checkout?.txHash }}
              plan={planDetails}
              onClose={handleCancel}
            />
          )}

          {stage === 'failed' && (
            <FailedStage
              error={checkoutError}
              onRetry={handleRetry}
              onCancel={handleCancel}
            />
          )}

          {stage === 'expired' && (
            <ExpiredStage
              onRestart={handleRestart}
              onCancel={handleCancel}
            />
          )}
        </div>
      </div>

      {/* Connect Wallet Modal */}
      <ConnectWalletModal
        isOpen={showConnectModal}
        onClose={() => setShowConnectModal(false)}
      />
    </>
  );
}

export { CryptoCheckoutModal };
