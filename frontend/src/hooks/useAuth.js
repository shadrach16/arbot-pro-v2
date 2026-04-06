/**
 * useAuth Hook
 * 
 * Custom hook for authentication state and methods.
 * Re-exports from AuthContext for convenience.
 */

import { useAuth as useAuthContext } from '../context/AuthContext';

export function useAuth() {
  return useAuthContext();
}

export default useAuth;
