/**
 * Protected Route Component
 * 
 * Wraps routes that require authentication.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROUTES } from '../../utils/constants';

function ProtectedRoute({ children, requireWallet = false }) {
  const { isAuthenticated, hasWallet, loading } = useAuth();
  const location = useLocation();

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  // Redirect to wallet connect if wallet required but not connected
  if (requireWallet && !hasWallet) {
    return <Navigate to={ROUTES.SETTINGS} state={{ connectWallet: true }} replace />;
  }

  return children;
}

export default ProtectedRoute;
