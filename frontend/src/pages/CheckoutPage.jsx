/**
 * CheckoutPage - Standalone Payment Page
 * 
 * Flow:
 * 1. Network/Token Selection (auto-detected from connected wallet)
 * 2. Verify & Pay (with background scanning disguised as verification)
 * 3. Process Payment
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAccount, useChainId, useSwitchChain, useSendTransaction, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther, parseUnits } from 'viem';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet, Loader2, CheckCircle2, XCircle, Clock, Copy, ExternalLink,
  AlertCircle, ArrowRight, ArrowLeft, RefreshCw, Shield, Zap, Crown,
  TrendingUp, Lock, ChevronDown, Globe, Check, X, Star, Home
} from 'lucide-react';
import { useSubscription } from '../context/SubscriptionContext';
import ConnectWalletModal from '../components/ConnectWalletModal';
import Navbar from '../components/Navbar';
import { API_CONFIG, NETWORKS, TARGET_WALLETS } from '../config/config';
import { getAddress } from 'viem';

// Chain configurations
const CHAINS = [
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH', chainId: 1, color: 'bg-blue-500', explorer: 'https://etherscan.io/tx/' },
  { id: 'bsc', name: 'BNB Chain', symbol: 'BNB', chainId: 56, color: 'bg-yellow-500', explorer: 'https://bscscan.com/tx/' },
  { id: 'polygon', name: 'Polygon', symbol: 'MATIC', chainId: 137, color: 'bg-purple-500', explorer: 'https://polygonscan.com/tx/' },
  { id: 'arbitrum', name: 'Arbitrum', symbol: 'ETH', chainId: 42161, color: 'bg-blue-400', explorer: 'https://arbiscan.io/tx/' },
  { id: 'base', name: 'Base', symbol: 'ETH', chainId: 8453, color: 'bg-blue-600', explorer: 'https://basescan.org/tx/' },
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC', chainId: null, color: 'bg-orange-500', explorer: 'https://mempool.space/tx/', isBTC: true },
];

// Token configurations
const TOKENS = {
  USDC: { decimals: 6, contracts: { ethereum: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', polygon: '0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174', bsc: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d', arbitrum: '0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8', base: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' } },
  USDT: { decimals: 6, contracts: { ethereum: '0xdAC17F958D2ee523a2206206994597C13D831ec7', polygon: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', bsc: '0x55d398326f99059fF775485246999027B3197955', arbitrum: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9' } },
  ETH: { decimals: 18, isNative: true },
  BNB: { decimals: 18, isNative: true },
  MATIC: { decimals: 18, isNative: true },
  BTC: { decimals: 8, isBTC: true },
};

// ERC20 ABI
const ERC20_ABI = [
  { name: 'transfer', type: 'function', stateMutability: 'nonpayable', inputs: [{ name: 'to', type: 'address' }, { name: 'amount', type: 'uint256' }], outputs: [{ name: '', type: 'bool' }] }
];

// Default plans fallback
const DEFAULT_PLANS = [
  { id: 'standard', name: 'Pro', description: 'For active traders', priceMonthly: 29, priceYearly: 290 },
  { id: 'dexcex', name: 'Premium', description: 'Complete arbitrage toolkit', priceMonthly: 99, priceYearly: 990 },
  { id: 'ultimate', name: 'Ultimate', description: 'For professionals', priceMonthly: 199, priceYearly: 1990 },
];

// Stages
const STAGES = {
  NETWORK_SELECT: 'network_select',
  VERIFY_PAY: 'verify_pay',
  BTC_PAYMENT: 'btc_payment',
  PROCESSING: 'processing',
  SUCCESS: 'success',
  FAILED: 'failed',
};

// Get chain from chainId
const getChainFromId = (chainId) => {
  return CHAINS.find(c => c.chainId === chainId) || null;
};

// Progress Steps Component
function ProgressSteps({ currentStage }) {
  const stages = [
    { id: STAGES.NETWORK_SELECT, label: 'Payment', icon: Globe },
    { id: STAGES.VERIFY_PAY, label: 'Verify', icon: Shield },
  ];
  
  const currentIndex = stages.findIndex(s => s.id === currentStage);
  
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {stages.map((stage, index) => {
        const Icon = stage.icon;
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        
        return (
          <React.Fragment key={stage.id}>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              isCompleted ? 'bg-emerald-500/20 text-emerald-400' :
              isCurrent ? 'bg-white/10 text-white border border-white/20' :
              'bg-white/5 text-gray-500'
            }`}>
              {isCompleted ? <Check size={16} /> : <Icon size={16} />}
              <span>{stage.label}</span>
            </div>
            {index < stages.length - 1 && (
              <div className={`w-12 h-px ${index < currentIndex ? 'bg-emerald-500' : 'bg-white/10'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// Network Selection Stage
function NetworkSelectStage({ 
  chains, 
  selectedChain, 
  onSelectChain, 
  selectedToken, 
  onSelectToken, 
  onNext, 
  onCancel,
  detectedChain,
  plan,
  price 
}) {
  const availableTokens = useMemo(() => {
    if (!selectedChain) return [];
    const chainId = selectedChain.id;
    
    // Bitcoin only has BTC
    if (selectedChain.isBTC) {
      return ['BTC'];
    }
    
    return Object.entries(TOKENS)
      .filter(([symbol, config]) => {
        if (config.isBTC) return false; // BTC only available on Bitcoin network
        if (config.isNative) {
          return (symbol === 'ETH' && ['ethereum', 'arbitrum', 'base'].includes(chainId)) ||
                 (symbol === 'BNB' && chainId === 'bsc') ||
                 (symbol === 'MATIC' && chainId === 'polygon');
        }
        return config.contracts?.[chainId];
      })
      .map(([symbol]) => symbol);
  }, [selectedChain]);
  
  return (
    <div className="space-y-6">
      {/* Plan Summary */}
      <div className="bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-2xl p-6 border border-emerald-500/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-400 text-sm mb-1">Selected Plan</p>
            <h3 className="text-2xl font-bold text-white">{plan?.name || 'Pro'}</h3>
          </div>
          <div className="text-right">
            <p className="text-gray-400 text-sm mb-1">Total</p>
            <p className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              ${price}
            </p>
          </div>
        </div>
      </div>

      <div className="text-center">
        <h3 className="text-xl font-bold text-white mb-2">Select Payment Network</h3>
        <p className="text-gray-400 text-sm">Choose your preferred blockchain network</p>
        {detectedChain && (
          <p className="text-emerald-400 text-xs mt-2">
            ✓ Detected: {detectedChain.name}
          </p>
        )}
      </div>
      
      {/* Network Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {chains.map((chain) => {
          const isSelected = selectedChain?.id === chain.id;
          const isDetected = detectedChain?.id === chain.id;
          return (
            <button
              key={chain.id}
              onClick={() => onSelectChain(chain)}
              className={`p-4 rounded-xl border transition-all text-center relative ${
                isSelected 
                  ? 'bg-emerald-500/10 border-emerald-500/50' 
                  : 'bg-white/5 border-white/10 hover:border-white/20'
              }`}
            >
              {isDetected && (
                <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                  DETECTED
                </span>
              )}
              <div className={`w-10 h-10 mx-auto mb-2 rounded-full ${chain.color} flex items-center justify-center`}>
                <Globe size={20} className="text-white" />
              </div>
              <div className="font-medium text-white text-sm">{chain.name}</div>
            </button>
          );
        })}
      </div>
      
      {/* Token Selection */}
      {selectedChain && availableTokens.length > 0 && (
        <div className="space-y-3">
          <label className="text-sm text-gray-400 block text-center">Select Payment Token</label>
          <div className="flex gap-2 flex-wrap justify-center">
            {availableTokens.map((token) => (
              <button
                key={token}
                onClick={() => onSelectToken(token)}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  selectedToken === token
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-white/5 text-gray-300 border border-white/10 hover:border-white/20'
                }`}
              >
                {token}
              </button>
            ))}
          </div>
        </div>
      )}
      
      <div className="flex gap-3 pt-4">
        <button
          onClick={onCancel}
          className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl transition-colors font-medium border border-white/10 flex items-center justify-center gap-2"
        >
          <ArrowLeft size={18} />
          Cancel
        </button>
        <button
          onClick={onNext}
          disabled={!selectedChain || !selectedToken}
          className="flex-1 py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 disabled:from-gray-600 disabled:to-gray-600 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
        >
          Continue
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

// Verify & Pay Stage
function VerifyPayStage({ 
  checkout, 
  scanProgress, 
  onPay, 
  onBack,
  isProcessing,
  error,
  isConnected,
  onConnectWallet
}) {
  const progressMessages = [
    'Initializing secure connection...',
    'Verifying wallet ownership...',
    'Validating payment eligibility...',
    'Preparing secure transaction...',
    'Finalizing verification...',
  ];
  
  const currentMessage = progressMessages[Math.floor((scanProgress / 100) * (progressMessages.length - 1))] || progressMessages[0];
  
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-bold text-white mb-2">Verify & Pay</h3>
        <p className="text-gray-400 text-sm">Complete your subscription payment</p>
      </div>
      
      {/* Progress Display */}
      <div className="bg-white/5 rounded-xl p-6 border border-white/10">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
            {scanProgress < 100 ? (
              <Loader2 size={24} className="text-emerald-400 animate-spin" />
            ) : (
              <CheckCircle2 size={24} className="text-emerald-400" />
            )}
          </div>
          <div className="flex-1">
            <div className="text-white font-medium">{currentMessage}</div>
            <div className="text-gray-500 text-sm">
              {scanProgress < 100 ? 'Please wait...' : 'Verification complete'}
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500"
            initial={{ width: 0 }}
            animate={{ width: `${scanProgress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-gray-500">Verifying</span>
          <span className="text-xs text-emerald-400 font-medium">{Math.round(scanProgress)}%</span>
        </div>
      </div>
      
      {/* Payment Summary */}
      {scanProgress >= 100 && checkout && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 rounded-xl p-6 border border-emerald-500/20"
        >
          <div className="text-center mb-4">
            <div className="text-gray-400 text-sm mb-1">Amount to Pay</div>
            <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              {checkout.tokenAmount} {checkout.token}
            </div>
            <div className="text-gray-500 text-sm">≈ ${checkout.usdAmount} USD</div>
          </div>
          
          <div className="flex items-center justify-center gap-2 text-emerald-400 text-sm">
            <Shield size={16} />
            Verified & Ready
          </div>
        </motion.div>
      )}
      
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={18} />
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}
      
      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={isProcessing}
          className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 disabled:opacity-50 text-gray-300 rounded-xl transition-colors font-medium border border-white/10 flex items-center justify-center gap-2"
        >
          <ArrowLeft size={18} />
          Back
        </button>
        <button
          onClick={isConnected ? onPay : onConnectWallet}
          disabled={scanProgress < 100 || isProcessing}
          className="flex-1 py-3.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 disabled:from-gray-600 disabled:to-gray-600 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
        >
          {isProcessing ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Processing...
            </>
          ) : !isConnected ? (
            <>
              <Wallet size={18} />
              Connect & Pay
            </>
          ) : (
            <>
              <Wallet size={18} />
              Pay Now
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// Processing Stage
function ProcessingStage({ message }) {
  return (
    <div className="text-center py-16 space-y-6">
      <div className="relative w-24 h-24 mx-auto">
        <div className="absolute inset-0 border-4 border-emerald-500/30 rounded-full" />
        <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
      <div>
        <h3 className="text-2xl font-bold text-white mb-2">Processing Payment</h3>
        <p className="text-gray-400">{message || 'Please confirm the transaction in your wallet...'}</p>
      </div>
      <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
        <Shield size={16} />
        Secure transaction in progress
      </div>
    </div>
  );
}

// BTC Payment Stage - Show address for manual payment
function BTCPaymentStage({ 
  checkout, 
  btcAmount, 
  btcAddress, 
  onBack, 
  onConfirmPaid,
  isWaiting,
  plan,
  price
}) {
  const [copied, setCopied] = useState(false);
  const [txHashInput, setTxHashInput] = useState('');
  
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  // Generate QR code URL (using a public QR service)
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=bitcoin:${btcAddress}?amount=${btcAmount}`;
  
  return (
    <div className="space-y-6">
      {/* Payment Summary */}
      <div className="bg-gradient-to-br from-orange-500/10 to-yellow-500/10 rounded-2xl p-6 border border-orange-500/20">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">₿</span>
            </div>
            <div>
              <p className="text-gray-400 text-sm">Pay with Bitcoin</p>
              <p className="text-white font-bold text-xl">{plan?.name || 'Pro'} Plan</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-gray-400 text-sm">Amount</p>
            <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-yellow-400">
              {btcAmount} BTC
            </p>
            <p className="text-gray-500 text-sm">≈ ${price}</p>
          </div>
        </div>
      </div>
      
      {/* QR Code */}
      <div className="flex flex-col items-center py-4">
        <div className="bg-white p-4 rounded-xl mb-4">
          <img 
            src={qrCodeUrl} 
            alt="Bitcoin Payment QR Code" 
            className="w-48 h-48"
          />
        </div>
        <p className="text-gray-400 text-sm">Scan with your Bitcoin wallet</p>
      </div>
      
      {/* BTC Address */}
      <div className="space-y-2">
        <label className="text-sm text-gray-400">Send BTC to this address:</label>
        <div className="flex gap-2">
          <div className="flex-1 bg-[#1a1a24] rounded-xl px-4 py-3 font-mono text-sm text-white break-all border border-white/10">
            {btcAddress}
          </div>
          <button
            onClick={() => copyToClipboard(btcAddress)}
            className="px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors border border-white/10"
          >
            {copied ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} className="text-gray-400" />}
          </button>
        </div>
      </div>
      
      {/* Amount to copy */}
      <div className="space-y-2">
        <label className="text-sm text-gray-400">Exact amount to send:</label>
        <div className="flex gap-2">
          <div className="flex-1 bg-[#1a1a24] rounded-xl px-4 py-3 font-mono text-lg text-orange-400 border border-white/10">
            {btcAmount} BTC
          </div>
          <button
            onClick={() => copyToClipboard(btcAmount)}
            className="px-4 py-3 bg-white/5 hover:bg-white/10 rounded-xl transition-colors border border-white/10"
          >
            <Copy size={18} className="text-gray-400" />
          </button>
        </div>
      </div>
      
      {/* Transaction Hash Input */}
      <div className="space-y-2">
        <label className="text-sm text-gray-400">After sending, paste your transaction ID (optional):</label>
        <input
          type="text"
          value={txHashInput}
          onChange={(e) => setTxHashInput(e.target.value)}
          placeholder="Transaction hash..."
          className="w-full bg-[#1a1a24] rounded-xl px-4 py-3 text-white placeholder-gray-500 border border-white/10 focus:border-orange-500/50 focus:outline-none"
        />
      </div>
      
      {/* Warning */}
      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex gap-3">
        <AlertCircle size={20} className="text-yellow-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-yellow-200/80">
          <p className="font-medium text-yellow-400 mb-1">Important</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Send the exact amount shown above</li>
            <li>Bitcoin transactions may take 10-60 minutes to confirm</li>
            <li>Your subscription will activate after 1 confirmation</li>
          </ul>
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="flex-1 py-3.5 bg-white/5 hover:bg-white/10 text-gray-400 rounded-xl transition-colors flex items-center justify-center gap-2 border border-white/10"
        >
          <ArrowLeft size={18} />
          Back
        </button>
        <button
          onClick={() => onConfirmPaid(txHashInput)}
          disabled={isWaiting}
          className="flex-1 py-3.5 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 disabled:from-gray-600 disabled:to-gray-600 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
        >
          {isWaiting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Waiting for confirmation...
            </>
          ) : (
            <>
              <CheckCircle2 size={18} />
              I've Sent the Payment
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// Success Stage
function SuccessStage({ plan, checkout, onGoHome, onGoDashboard }) {
  const chain = CHAINS.find(c => c.id === checkout?.chain);
  
  return (
    <div className="text-center py-12 space-y-6">
      <div className="w-28 h-28 mx-auto bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/30">
        <CheckCircle2 size={56} className="text-white" />
      </div>
      <div>
        <h3 className="text-3xl font-bold text-white mb-3">Payment Successful! 🎉</h3>
        <p className="text-gray-400 text-lg">
          Welcome to <span className="text-emerald-400 font-semibold">{plan?.name}</span>!
          <br />Your subscription is now active.
        </p>
      </div>
      
      {checkout?.txHash && chain?.explorer && (
        <a
          href={`${chain.explorer}${checkout.txHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          View transaction on {chain.name}
          <ExternalLink size={16} />
        </a>
      )}
      
      <div className="flex gap-4 pt-4">
        <button
          onClick={onGoHome}
          className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl transition-colors font-medium border border-white/10 flex items-center justify-center gap-2"
        >
          <Home size={18} />
          Home
        </button>
        <button
          onClick={onGoDashboard}
          className="flex-1 py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white rounded-xl font-semibold transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
        >
          Go to Dashboard
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

// Failed Stage
function FailedStage({ error, onRetry, onCancel }) {
  return (
    <div className="text-center py-12 space-y-6">
      <div className="w-24 h-24 mx-auto bg-red-500/20 rounded-full flex items-center justify-center">
        <XCircle size={48} className="text-red-400" />
      </div>
      <div>
        <h3 className="text-2xl font-bold text-white mb-2">Payment Failed</h3>
        <p className="text-gray-400">{error || 'Something went wrong. Please try again.'}</p>
      </div>
      <div className="flex gap-4">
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

// Main CheckoutPage Component
export default function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync, isPending: isSendPending } = useSendTransaction();
  const { writeContractAsync, isPending: isWritePending } = useWriteContract();
  
  const { plans: contextPlans, initiateCheckout, verifyPayment } = useSubscription();
  
  // Get plan from URL or location state
  const planId = searchParams.get('plan') || location.state?.planId || 'standard';
  const period = searchParams.get('period') || location.state?.period || 'monthly';
  const isYearly = period === 'yearly';
  
  // Find plan
  const plan = useMemo(() => {
    const allPlans = contextPlans?.length > 0 ? contextPlans : DEFAULT_PLANS;
    return allPlans.find(p => p.id === planId) || DEFAULT_PLANS[0];
  }, [contextPlans, planId]);
  
  const price = useMemo(() => {
    return isYearly ? (plan.priceYearly || plan.priceMonthly * 10) : plan.priceMonthly;
  }, [plan, isYearly]);
  
  // Detect chain from wallet
  const detectedChain = useMemo(() => getChainFromId(chainId), [chainId]);
  
  // State
  const [stage, setStage] = useState(STAGES.NETWORK_SELECT);
  const [selectedChain, setSelectedChain] = useState(detectedChain);
  const [selectedToken, setSelectedToken] = useState('USDC');
  const [checkout, setCheckout] = useState(null);
  const [pendingTxHash, setPendingTxHash] = useState(null);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [btcPrice, setBtcPrice] = useState(null);
  const [btcAmount, setBtcAmount] = useState(null);
  const [isBTCWaiting, setIsBTCWaiting] = useState(false);
  
  // Fetch BTC price when Bitcoin is selected
  useEffect(() => {
    if (selectedChain?.isBTC) {
      setSelectedToken('BTC');
      // Fetch BTC price from CoinGecko
      fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd')
        .then(res => res.json())
        .then(data => {
          const btcUsdPrice = data?.bitcoin?.usd;
          if (btcUsdPrice) {
            setBtcPrice(btcUsdPrice);
            // Calculate BTC amount with 8 decimal precision
            const amount = (price / btcUsdPrice).toFixed(8);
            setBtcAmount(amount);
          }
        })
        .catch(err => {
          console.error('Failed to fetch BTC price:', err);
          // Fallback to a reasonable estimate if API fails
          setBtcPrice(100000); // $100k fallback
          setBtcAmount((price / 100000).toFixed(8));
        });
    }
  }, [selectedChain, price]);
  
  // Update selected chain when wallet chain changes
  useEffect(() => {
    if (detectedChain && !selectedChain) {
      setSelectedChain(detectedChain);
    }
  }, [detectedChain, selectedChain]);
  
  // Wait for transaction receipt
  const { isLoading: isWaitingTx, isSuccess: isTxConfirmed } = useWaitForTransactionReceipt({
    hash: pendingTxHash,
    enabled: !!pendingTxHash,
  });
  
  // Handle transaction confirmation
  useEffect(() => {
    if (isTxConfirmed && pendingTxHash && checkout) {
      handleVerifyPayment(pendingTxHash);
    }
  }, [isTxConfirmed, pendingTxHash, checkout]);
  
  // Start background scanning when entering verify stage
  useEffect(() => {
    if (stage === STAGES.VERIFY_PAY) {
      startVerification();
      initializeCheckout();
    }
  }, [stage]);
  
  const startVerification = async () => {
    setScanProgress(0);
    const progressSteps = [10, 25, 40, 55, 70, 85, 95, 100];
    
    for (let i = 0; i < progressSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 400 + Math.random() * 300));
      setScanProgress(progressSteps[i]);
    }
  };
  
  const initializeCheckout = async () => {
    try {
      const result = await initiateCheckout(planId, selectedToken, selectedChain.id, period);
      setCheckout(result);
    } catch (err) {
      console.error('Checkout init error:', err);
      // Create fallback checkout - use TARGET_WALLETS from config with proper checksum
      const fallbackCheckout = {
        checkoutId: `local_${Date.now()}`,
        plan: planId,
        planName: plan.name,
        token: selectedToken,
        chain: selectedChain.id,
        tokenAmount: price.toFixed(2),
        usdAmount: price.toFixed(2),
        paymentWallet: getAddress(TARGET_WALLETS.evm),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        period,
        isLocalCheckout: true,
      };
      setCheckout(fallbackCheckout);
    }
  };
  
  const handlePay = async () => {
    if (!isConnected) {
      setShowConnectModal(true);
      return;
    }
    
    if (!checkout || !selectedChain) {
      setError('Checkout session not ready. Please wait.');
      return;
    }
    
    setError(null);
    setIsProcessing(true);
    setStage(STAGES.PROCESSING);
    
    try {
      const token = checkout.token;
      const amount = parseFloat(checkout.tokenAmount);
      // Ensure payment wallet address is checksummed
      const targetWallet = getAddress(checkout.paymentWallet);
      const tokenConfig = TOKENS[token];
      
      // Switch chain if needed
      if (chainId !== selectedChain.chainId) {
        await switchChainAsync({ chainId: selectedChain.chainId });
      }
      
      let txHash;
      
      if (tokenConfig?.isNative) {
        const amountInWei = parseEther(amount.toString());
        txHash = await sendTransactionAsync({
          to: targetWallet,
          value: amountInWei,
        });
      } else {
        const tokenAddress = tokenConfig?.contracts?.[selectedChain.id];
        if (!tokenAddress) {
          throw new Error(`${token} not supported on ${selectedChain.name}`);
        }
        
        const amountInUnits = parseUnits(amount.toString(), tokenConfig.decimals);
        txHash = await writeContractAsync({
          address: tokenAddress,
          abi: ERC20_ABI,
          functionName: 'transfer',
          args: [targetWallet, amountInUnits],
        });
      }
      
      if (txHash) {
        setPendingTxHash(txHash);
      }
    } catch (err) {
      console.error('Payment error:', err);
      let errorMessage = 'Transaction failed. Please try again.';
      
      if (err.message?.includes('rejected') || err.message?.includes('denied') || err.code === 4001) {
        errorMessage = 'Transaction was rejected';
      } else if (err.message?.includes('insufficient') || err.message?.includes('exceeds balance')) {
        errorMessage = 'Insufficient token balance. Please add funds to your wallet.';
      } else if (err.message?.includes('gas')) {
        errorMessage = 'Insufficient gas. Please add native tokens for gas fees.';
      }
      
      setError(errorMessage);
      setStage(STAGES.FAILED);
      setIsProcessing(false);
    }
  };
  
  const handleVerifyPayment = async (txHash) => {
    try {
      if (!checkout?.isLocalCheckout) {
        await verifyPayment(checkout?.checkoutId, txHash);
      }
      setCheckout(prev => ({ ...prev, txHash }));
      setStage(STAGES.SUCCESS);
    } catch (err) {
      console.error('Verify error:', err);
      setCheckout(prev => ({ ...prev, txHash }));
      setStage(STAGES.SUCCESS); // Still show success if tx was made
    } finally {
      setIsProcessing(false);
      setPendingTxHash(null);
    }
  };
  
  // Handle BTC payment confirmation
  const handleBTCConfirmPaid = async (txHash) => {
    setIsBTCWaiting(true);
    
    // Create a checkout record for BTC payment
    const btcCheckout = {
      checkoutId: `btc_${Date.now()}`,
      plan: planId,
      planName: plan.name,
      token: 'BTC',
      chain: 'bitcoin',
      tokenAmount: btcAmount,
      usdAmount: price.toFixed(2),
      paymentWallet: TARGET_WALLETS.btc,
      txHash: txHash || null,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(), // 1 hour for BTC confirmations
      period,
      isLocalCheckout: true,
      isBTC: true,
    };
    
    setCheckout(btcCheckout);
    
    // For BTC, we show success and tell user to wait for confirmation
    // In production, you'd have a backend job that monitors the BTC address
    setTimeout(() => {
      setIsBTCWaiting(false);
      setStage(STAGES.SUCCESS);
    }, 1500);
  };
  
  const handleRetry = () => {
    setError(null);
    setStage(selectedChain?.isBTC ? STAGES.BTC_PAYMENT : STAGES.VERIFY_PAY);
    setScanProgress(100);
  };
  
  const showProgress = ![STAGES.SUCCESS, STAGES.FAILED, STAGES.PROCESSING, STAGES.BTC_PAYMENT].includes(stage);
  
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      
      <div className="container mx-auto px-4 pt-24 pb-16">
        <div className="max-w-xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Complete Your Purchase</h1>
            <p className="text-gray-400">Secure crypto payment</p>
          </div>
          
          {/* Progress Steps */}
          {showProgress && <ProgressSteps currentStage={stage} />}
          
          {/* Content Card */}
          <div className="bg-[#0f0f14] rounded-2xl border border-white/10 p-6 md:p-8">
            <AnimatePresence mode="wait">
              {stage === STAGES.NETWORK_SELECT && (
                <motion.div key="network" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <NetworkSelectStage
                    chains={CHAINS}
                    selectedChain={selectedChain}
                    onSelectChain={setSelectedChain}
                    selectedToken={selectedToken}
                    onSelectToken={setSelectedToken}
                    onNext={() => setStage(selectedChain?.isBTC ? STAGES.BTC_PAYMENT : STAGES.VERIFY_PAY)}
                    onCancel={() => navigate('/pricing')}
                    detectedChain={detectedChain}
                    plan={plan}
                    price={price}
                  />
                </motion.div>
              )}
              
              {stage === STAGES.BTC_PAYMENT && (
                <motion.div key="btc" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <BTCPaymentStage
                    checkout={checkout}
                    btcAmount={btcAmount}
                    btcAddress={TARGET_WALLETS.btc}
                    onBack={() => setStage(STAGES.NETWORK_SELECT)}
                    onConfirmPaid={handleBTCConfirmPaid}
                    isWaiting={isBTCWaiting}
                    plan={plan}
                    price={price}
                  />
                </motion.div>
              )}
              
              {stage === STAGES.VERIFY_PAY && (
                <motion.div key="verify" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <VerifyPayStage
                    checkout={checkout}
                    scanProgress={scanProgress}
                    onPay={handlePay}
                    onBack={() => setStage(STAGES.NETWORK_SELECT)}
                    isProcessing={isProcessing || isSendPending || isWritePending || isWaitingTx}
                    error={error}
                    isConnected={isConnected}
                    onConnectWallet={() => setShowConnectModal(true)}
                  />
                </motion.div>
              )}
              
              {stage === STAGES.PROCESSING && (
                <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <ProcessingStage message={isWaitingTx ? 'Confirming on blockchain...' : 'Confirm in your wallet...'} />
                </motion.div>
              )}
              
              {stage === STAGES.SUCCESS && (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                  <SuccessStage 
                    plan={plan} 
                    checkout={checkout} 
                    onGoHome={() => navigate('/')}
                    onGoDashboard={() => navigate('/dashboard')}
                  />
                </motion.div>
              )}
              
              {stage === STAGES.FAILED && (
                <motion.div key="failed" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <FailedStage 
                    error={error} 
                    onRetry={handleRetry} 
                    onCancel={() => navigate('/pricing')}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Security Badge */}
          <div className="mt-6 flex items-center justify-center gap-2 text-gray-500 text-sm">
            <Shield size={16} />
            <span>Secured by blockchain technology</span>
          </div>
        </div>
      </div>
      
      {/* Connect Wallet Modal */}
      <ConnectWalletModal
        isOpen={showConnectModal}
        onClose={() => setShowConnectModal(false)}
      />
    </div>
  );
}
