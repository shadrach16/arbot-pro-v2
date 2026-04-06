/**
 * useSubscription Hook
 * 
 * Custom hook for subscription state and feature gating.
 */

import { useSubscription as useSubscriptionContext } from '../context/SubscriptionContext';

export function useSubscription() {
  return useSubscriptionContext();
}

export default useSubscription;
