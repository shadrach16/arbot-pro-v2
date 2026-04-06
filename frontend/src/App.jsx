// src/App.js
import React, { Suspense, useEffect, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import { Toaster } from 'react-hot-toast';

// Wagmi & Query Imports
import { createConfig, http, WagmiProvider } from 'wagmi';
import { mainnet, bsc, polygon } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { walletConnect, coinbaseWallet, injected, metaMask } from 'wagmi/connectors';

// Context Providers
import { NetworkProvider } from './context/NetworkContext';
import { AuthProvider } from './context/AuthContext';
import { SubscriptionProvider } from './context/SubscriptionContext';
import { ThemeProvider } from './context/ThemeContext';

// Auth Components
import ProtectedRoute from './components/auth/ProtectedRoute';
import ErrorBoundary from './components/common/ErrorBoundary';
import DashboardLayout from './components/layout/DashboardLayout';

// Existing Components
import HomePage from './components/Home';
import AdminPanel from './pages/AdminPanel';
import SwapPage from './components/SwapPage';
import Portfolio from './pages/Portfolio';
import Airdrop from './pages/Airdrop';
import ComingSoon from './pages/ComingSoon';
import TermsOfService from './pages/TermsOfService';
import PrivacyPolicy from './pages/PrivacyPolicy';
import CookiePolicy from './pages/CookiePolicy';
import NotFound from './pages/NotFound';

// Arbot Pro Pages (lazy-loaded)
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const SignupPage = lazy(() => import('./pages/auth/SignupPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const FuturesPage = lazy(() => import('./pages/FuturesPage'));
const ArbitragePage = lazy(() => import('./pages/ArbitragePage'));
const CalculatorPage = lazy(() => import('./pages/CalculatorPage'));
const ChartsPage = lazy(() => import('./pages/ChartsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const PricingPage = lazy(() => import('./pages/PricingPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const EscrowPage = lazy(() => import('./pages/EscrowPage'));
const TwoFactorPage = lazy(() => import('./pages/TwoFactorPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));

// Configuration
import { API_CONFIG } from './config/config';

// Query Client
const queryClient = new QueryClient();

// Wagmi Configuration
// IMPORTANT: Set REACT_APP_WALLET_CONNECT_PROJECT_ID in your .env file
// Get your project ID from https://cloud.walletconnect.com/
const projectId = process.env.REACT_APP_WALLET_CONNECT_PROJECT_ID;

if (!projectId) {
  console.warn('[WalletConnect] Missing REACT_APP_WALLET_CONNECT_PROJECT_ID - WalletConnect may not work properly');
}

const config = createConfig({
  chains: [mainnet, bsc, polygon],
  connectors: [
    metaMask(),
    walletConnect({
      projectId: projectId,
      metadata: {
        name: 'Arbot Pro',
        description: 'Crypto Arbitrage Trading Platform',
        url: 'https://arbotpro.com',
        icons: ['https://arbotpro.com/logo.png']
      },
      showQrModal: true,
    }),
    coinbaseWallet({ appName: 'Arbot Pro' }),
    injected({ shimDisconnect: false }), 
  ],
  transports: {
    [mainnet.id]: http(),
    [bsc.id]: http(),
    [polygon.id]: http(),
  },
});

function App() {
  /**
   * Token Registry Update
   * Fetches dynamic token list from backend on mount
   */
  useEffect(() => {
    const updateTokenRegistry = async () => {
      try {
        console.log("📄 Fetching Token Registry...");
        const { data } = await axios.get(`${API_CONFIG.backendUrl}/api/admin/registry`);
        
        if (data && (data.ethereum || data.solana || data.bnb || data.polygon)) {
          localStorage.setItem("DYNAMIC_TOKEN_REGISTRY", JSON.stringify(data));
          console.log("✅ Token Registry Updated & Saved to Storage");
          
          // Dispatch event for MultiChainAssetScanner to refresh
          window.dispatchEvent(new Event("REGISTRY_UPDATED"));
        }
      } catch (error) {
        console.error("❌ Failed to fetch token registry:", error);
      }
    };

    updateTokenRegistry();
  }, []);

  const ProtectedLayout = ({ children, requireWallet = false }) => (
    <ProtectedRoute requireWallet={requireWallet}>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SubscriptionProvider>
            <NetworkProvider>
              <ThemeProvider>
                <div className="App bg-[#0d0d12] min-h-screen text-white">
                  <Toaster 
                    position="top-right"
                    toastOptions={{
                      duration: 4000,
                      style: {
                        background: '#1f2937',
                        color: '#fff',
                        border: '1px solid #374151',
                      },
                    }}
                  />
                  <ErrorBoundary>
                    <Suspense
                      fallback={
                        <div className="min-h-screen flex items-center justify-center bg-gray-950">
                          <div className="animate-spin rounded-full h-12 w-12 border-2 border-blue-500 border-t-transparent" />
                        </div>
                      }
                    >
                      <Router>
                        <Routes>
                          {/* Public Routes */}
                          <Route path="/" element={<HomePage />} />
                          <Route path="/swap" element={<SwapPage />} />
                          <Route path="/portfolio" element={<Portfolio />} />
                          <Route path="/airdrop" element={<Airdrop />} />
                          <Route path="/coming-soon" element={<ComingSoon />} />
                          <Route path="/admin" element={<AdminPanel />} />
                          <Route path="/terms" element={<TermsOfService />} />
                          <Route path="/privacy" element={<PrivacyPolicy />} />
                          <Route path="/cookies" element={<CookiePolicy />} />
                          <Route path="/pricing" element={<PricingPage />} />
                          <Route path="/checkout" element={<CheckoutPage />} />

                          {/* Auth Routes */}
                          <Route path="/login" element={<LoginPage />} />
                          <Route path="/signup" element={<SignupPage />} />
                          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                          <Route path="/reset-password" element={<ResetPasswordPage />} />

                          {/* Protected Routes - Arbot Pro */}
                          <Route path="/dashboard" element={
                            <ProtectedLayout>
                              <DashboardPage />
                            </ProtectedLayout>
                          } />
                          <Route path="/futures" element={
                            <ProtectedLayout>
                              <FuturesPage />
                            </ProtectedLayout>
                          } />
                          <Route path="/arbitrage" element={
                            <ProtectedLayout>
                              <ArbitragePage />
                            </ProtectedLayout>
                          } />
                          <Route path="/calculator" element={
                            <ProtectedLayout>
                              <CalculatorPage />
                            </ProtectedLayout>
                          } />
                          <Route path="/charts" element={
                            <ProtectedLayout>
                              <ChartsPage />
                            </ProtectedLayout>
                          } />
                          <Route path="/settings" element={
                            <ProtectedLayout>
                              <SettingsPage />
                            </ProtectedLayout>
                          } />
                          <Route path="/services" element={
                            <ProtectedLayout>
                              <ServicesPage />
                            </ProtectedLayout>
                          } />
                          <Route path="/services/escrow" element={
                            <ProtectedLayout>
                              <EscrowPage />
                            </ProtectedLayout>
                          } />
                          <Route path="/services/2fa" element={
                            <ProtectedLayout>
                              <TwoFactorPage />
                            </ProtectedLayout>
                          } />

                          {/* Not Found */}
                          <Route path="*" element={<NotFound />} />
                        </Routes>
                      </Router>
                    </Suspense>
                  </ErrorBoundary>
                </div>
              </ThemeProvider>
            </NetworkProvider>
          </SubscriptionProvider>
        </AuthProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;