import { useEffect, useRef, useState } from 'react';
import { useAccount, useConnect, useConnectors } from 'wagmi';

/**
 * Auto-connect inside mobile wallet dApp browsers.
 *
 * Strategy:
 *  - Android: UA usually contains wallet name → detect, show spinner, auto-connect
 *  - iOS: UA often lacks wallet name and has "Safari/" → detect provider arrival
 *    silently, then set status='provider-ready' so the UI can show a one-tap
 *    "Connect" button (iOS requires user gesture for eth_requestAccounts)
 *  - Regular mobile browser: no provider ever appears → stays idle
 */
export function useAutoConnect() {
  const { isConnected } = useAccount();
  const { connectAsync } = useConnect();
  const connectors = useConnectors();
  const [status, setStatus] = useState('idle');
  // status: idle | detecting | connecting | connected | provider-ready | failed | skipped
  const [error, setError] = useState(null);

  const attempted = useRef(false);
  const connecting = useRef(false); // guards against concurrent doConnect calls
  const connectAsyncRef = useRef(connectAsync);
  const connectorsRef = useRef(connectors);
  connectAsyncRef.current = connectAsync;
  connectorsRef.current = connectors;

  // Single-run mount effect — polls for provider, never re-triggered by re-renders
  useEffect(() => {
    if (attempted.current) return;
    if (typeof window === 'undefined') return;

    const ua = navigator.userAgent || '';
    const isMobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
      (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua));
    if (!isMobile) { setStatus('skipped'); return; }

    const isIOS = /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua));

    // Provider check — covers all major wallet injection points
    const getProvider = () =>
      window.ethereum ||
      window.phantom?.ethereum ||
      window.trustwallet?.ethereum ||
      window.trustWallet?.ethereum ||
      window.okxwallet ||
      window.bitkeep?.ethereum;

    // Named wallet UA patterns (reliable on Android, sometimes works on iOS)
    const isNamedWallet =
      /MetaMaskMobile/i.test(ua) ||
      /CoinbaseWallet/i.test(ua) ||
      /Phantom/i.test(ua) ||
      /OKApp|OKExWallet/i.test(ua) ||
      /BitKeep|Bitget/i.test(ua) ||
      /SafePal/i.test(ua) ||
      /TokenPocket/i.test(ua) ||
      /Trust\s*Wallet|TrustWallet/i.test(ua);

    // WebView UA heuristics (catches wallets that don't put name in UA)
    const isIOSWebView = /iPhone|iPad|iPod/i.test(ua) && /AppleWebKit/i.test(ua) && !/Safari\//i.test(ua);
    const isAndroidWebView = /Android/i.test(ua) && /; wv\)/i.test(ua);
    const knownWalletBrowser = isNamedWallet || isIOSWebView || isAndroidWebView;

    attempted.current = true;

    // Provider already present on load → try to auto-connect
    if (getProvider()) {
      if (isIOS && !knownWalletBrowser) {
        // iOS unknown browser with provider → need user tap
        setStatus('provider-ready');
      } else {
        setStatus('connecting');
        doConnect();
      }
      return;
    }

    // Known wallet browser → show spinner while waiting for late injection
    if (knownWalletBrowser) {
      setStatus('detecting');
    }
    // Unknown mobile browser → status stays 'idle' (no spinner)

    // Poll + event listeners for late-injecting providers
    let done = false;

    const onProviderFound = () => {
      if (done) return;
      done = true;
      clearInterval(poll);
      window.removeEventListener('ethereum#initialized', onProviderFound);

      // Bridge to window.ethereum if needed
      if (!window.ethereum) {
        const alt = getProvider();
        if (alt) window.ethereum = alt;
      }

      if (isIOS && !knownWalletBrowser) {
        // iOS unknown browser: can't auto-connect without gesture
        setStatus('provider-ready');
      } else {
        setStatus('connecting');
        doConnect();
      }
    };

    window.addEventListener('ethereum#initialized', onProviderFound);

    let pollCount = 0;
    const maxPolls = 20; // 20 × 500ms = 10s
    const poll = setInterval(() => {
      pollCount++;
      if (getProvider()) {
        onProviderFound();
      } else if (pollCount >= maxPolls) {
        clearInterval(poll);
        window.removeEventListener('ethereum#initialized', onProviderFound);
        if (knownWalletBrowser) {
          setStatus('failed');
          setError('Wallet not responding. Tap "Connect" to try manually.');
        }
      }
    }, 500);
  }, []); // mount-only

  // Mark connected when wagmi confirms
  useEffect(() => {
    if (isConnected && (status === 'detecting' || status === 'connecting' || status === 'provider-ready')) {
      setStatus('connected');
    }
  }, [isConnected, status]);

  // Called by auto-connect flow OR by the UI's one-tap button (for iOS)
  async function doConnect() {
    if (connecting.current) return; // prevent concurrent calls
    connecting.current = true;
    setError(null);
    setStatus('connecting');

    // Bridge wallet-specific globals to window.ethereum
    if (!window.ethereum) {
      const alt =
        window.phantom?.ethereum ||
        window.trustwallet?.ethereum ||
        window.trustWallet?.ethereum ||
        window.okxwallet ||
        window.bitkeep?.ethereum;
      if (alt) window.ethereum = alt;
    }

    const cRef = connectorsRef.current;
    const injected = cRef.find(c => c.id === 'injected');
    const wc = cRef.find(c => c.id === 'walletConnect');

    const hasProvider = !!(
      window.ethereum || window.phantom?.ethereum ||
      window.trustwallet?.ethereum || window.trustWallet?.ethereum
    );
    const toTry = hasProvider
      ? [injected, wc].filter(Boolean)
      : [wc, injected].filter(Boolean);

    if (toTry.length === 0) {
      setError('No compatible connector found');
      setStatus('failed');
      connecting.current = false;
      return;
    }

    for (const connector of toTry) {
      try {
        await Promise.race([
          connectAsyncRef.current({ connector }),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('timeout')), 6000)
          ),
        ]);
        setStatus('connected');
        connecting.current = false;
        return;
      } catch (err) {
        if (err.code === 4001 || err.message?.includes('rejected') || err.message?.includes('denied')) {
          setStatus('failed');
          connecting.current = false;
          return;
        }
        continue;
      }
    }

    setError('Auto-connect failed. Tap "Connect" to try manually.');
    setStatus('failed');
    connecting.current = false;
  }

  return { status, error, doConnect };
}
