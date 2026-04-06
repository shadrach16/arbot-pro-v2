/**
 * Auth Context
 * 
 * Provides authentication state and methods throughout the app.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, walletApi, setTokens, clearTokens, isAuthenticated as checkAuth } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [walletLinking, setWalletLinking] = useState(false);

  // Load user on mount if we have a refresh token
  useEffect(() => {
    const initAuth = async () => {
      if (localStorage.getItem('refreshToken')) {
        try {
          const response = await authApi.me();
          setUser(response.data.data.user);
        } catch (error) {
          console.error('Auth init error:', error);
          clearTokens();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const signup = useCallback(async (email, password, displayName) => {
    setError(null);
    try {
      const response = await authApi.signup({ email, password, displayName });
      const { user, accessToken, refreshToken } = response.data.data;
      setTokens(accessToken, refreshToken);
      setUser(user);
      return { success: true, user };
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Signup failed';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const login = useCallback(async (email, password) => {
    setError(null);
    try {
      const response = await authApi.login({ email, password });
      const data = response.data.data;
      
      // Check if 2FA is required
      if (data.requires2FA) {
        return { success: true, requires2FA: true, partialToken: data.partialToken };
      }
      
      const { user, accessToken, refreshToken } = data;
      setTokens(accessToken, refreshToken);
      setUser(user);
      return { success: true, user };
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Login failed';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const loginWithGoogle = useCallback(async (idToken) => {
    setError(null);
    try {
      const response = await authApi.googleLogin(idToken);
      const data = response.data.data;

      const { user, accessToken, refreshToken } = data;
      setTokens(accessToken, refreshToken);
      setUser(user);
      return { success: true, user };
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Google login failed';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    clearTokens();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const response = await authApi.me();
      setUser(response.data.data.user);
      return response.data.data;
    } catch (error) {
      console.error('Refresh user error:', error);
      return null;
    }
  }, []);

  // Wallet Linking Methods
  const linkWallet = useCallback(async (address, signature, message, chain = 'evm', nonce = null, chainId = 1) => {
    setError(null);
    setWalletLinking(true);
    try {
      const response = await walletApi.link({
        address,
        signature,
        message,
        chain,
        nonce,
        chainId,
      });
      
      // Refresh user data to get updated wallets
      await refreshUser();
      
      return { success: true, wallet: response.data.data.wallet };
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Failed to link wallet';
      setError(message);
      return { success: false, error: message };
    } finally {
      setWalletLinking(false);
    }
  }, [refreshUser]);

  const unlinkWallet = useCallback(async (walletId) => {
    setError(null);
    try {
      await walletApi.unlink(walletId);
      
      // Refresh user data to get updated wallets
      await refreshUser();
      
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Failed to unlink wallet';
      setError(message);
      return { success: false, error: message };
    }
  }, [refreshUser]);

  const getWalletNonce = useCallback(async (address) => {
    try {
      const response = await walletApi.getNonce(address);
      return response.data.data;
    } catch (error) {
      console.error('Get wallet nonce error:', error);
      return null;
    }
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    setError(null);
    try {
      await authApi.changePassword(currentPassword, newPassword);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.error?.message || 'Failed to change password';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    hasWallet: user?.wallets?.length > 0,
    walletLinking,
    primaryWallet: user?.wallets?.find(w => w.isPrimary) || user?.wallets?.[0] || null,
    wallets: user?.wallets || [],
    signup,
    login,
    loginWithGoogle,
    logout,
    refreshUser,
    linkWallet,
    unlinkWallet,
    getWalletNonce,
    changePassword,
    clearError: () => setError(null),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
