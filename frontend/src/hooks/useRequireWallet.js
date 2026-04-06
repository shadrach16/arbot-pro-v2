/**
 * useRequireWallet Hook
 * 
 * Hook that requires wallet connection before proceeding.
 * Shows wallet connect modal if not connected.
 * Handles wallet linking with signature verification.
 */

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import { useAccount, useSignMessage } from 'wagmi';

export function useRequireWallet() {
  const { user, hasWallet, linkWallet, getWalletNonce, walletLinking, refreshUser } = useAuth();
  const { address, isConnected, chainId } = useAccount();
  const { signMessageAsync } = useSignMessage();
  
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isLinking, setIsLinking] = useState(false);
  const [linkingError, setLinkingError] = useState(null);
  const [linkingStep, setLinkingStep] = useState('idle'); // idle, fetching-nonce, signing, linking, complete

  useEffect(() => {
    setIsChecking(false);
  }, [user]);

  // Check if current connected wallet is linked
  const isCurrentWalletLinked = useCallback(() => {
    if (!address || !user?.wallets) return false;
    return user.wallets.some(w => w.address.toLowerCase() === address.toLowerCase());
  }, [address, user]);

  const checkWallet = useCallback(() => {
    if (!hasWallet) {
      setShowConnectModal(true);
      return false;
    }
    return true;
  }, [hasWallet]);

  const closeModal = useCallback(() => {
    setShowConnectModal(false);
    setLinkingError(null);
    setLinkingStep('idle');
  }, []);

  // Link the currently connected wallet
  const linkCurrentWallet = useCallback(async () => {
    if (!isConnected || !address) {
      setLinkingError('Please connect your wallet first');
      return { success: false, error: 'Wallet not connected' };
    }

    if (isCurrentWalletLinked()) {
      return { success: true, message: 'Wallet already linked' };
    }

    setIsLinking(true);
    setLinkingError(null);

    try {
      // Step 1: Get nonce
      setLinkingStep('fetching-nonce');
      const nonceData = await getWalletNonce(address);
      if (!nonceData) {
        throw new Error('Failed to get signing message. Please try again.');
      }

      const { message, nonce, timestamp } = nonceData;

      // Step 2: Request signature
      setLinkingStep('signing');
      let signature;
      try {
        signature = await signMessageAsync({ message });
      } catch (signError) {
        if (signError.name === 'UserRejectedRequestError' || signError.code === 4001) {
          throw new Error('Signature request was rejected. Please try again.');
        }
        throw signError;
      }

      // Step 3: Link wallet
      setLinkingStep('linking');
      const result = await linkWallet(address, signature, message, 'evm', nonce, chainId);

      if (result.success) {
        setLinkingStep('complete');
        await refreshUser();
        return { success: true, wallet: result.wallet };
      } else {
        throw new Error(result.error || 'Failed to link wallet');
      }
    } catch (error) {
      const errorMessage = error.message || 'Failed to link wallet';
      setLinkingError(errorMessage);
      setLinkingStep('idle');
      return { success: false, error: errorMessage };
    } finally {
      setIsLinking(false);
    }
  }, [isConnected, address, chainId, getWalletNonce, signMessageAsync, linkWallet, refreshUser, isCurrentWalletLinked]);

  // Check wallet and link if needed
  const requireWallet = useCallback(async () => {
    // First check if user has any linked wallet
    if (hasWallet) {
      return { success: true, hasWallet: true };
    }

    // If not, show connect modal
    setShowConnectModal(true);
    return { success: false, needsWallet: true };
  }, [hasWallet]);

  // When wallet is connected via modal, auto-link
  useEffect(() => {
    if (showConnectModal && isConnected && address && !isCurrentWalletLinked() && !isLinking) {
      // Auto-start linking when wallet is connected
      linkCurrentWallet();
    }
  }, [showConnectModal, isConnected, address, isCurrentWalletLinked, isLinking, linkCurrentWallet]);

  return {
    hasWallet,
    isChecking,
    showConnectModal,
    checkWallet,
    closeModal,
    wallets: user?.wallets || [],
    primaryWallet: user?.wallets?.find(w => w.isPrimary) || user?.wallets?.[0] || null,
    
    // Enhanced linking features
    isLinking: isLinking || walletLinking,
    linkingError,
    linkingStep,
    isCurrentWalletLinked: isCurrentWalletLinked(),
    connectedAddress: address,
    linkCurrentWallet,
    requireWallet,
  };
}

export default useRequireWallet;
