import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

interface NavigationState {
  isReady: boolean;
  isAuthenticated: boolean | null;
  initialRouteDetermined: boolean;
}

interface PendingDeepLink {
  url: string;
  timestamp: number;
}

let globalNavigationState: NavigationState = {
  isReady: false,
  isAuthenticated: null,
  initialRouteDetermined: false,
};

let pendingDeepLink: PendingDeepLink | null = null;
let stateChangeListeners: Set<(state: NavigationState) => void> = new Set();

export const useNavigationState = () => {
  const [state, setState] = useState<NavigationState>(globalNavigationState);
  const router = useRouter();

  useEffect(() => {
    const listener = (newState: NavigationState) => {
      setState(newState);
    };

    stateChangeListeners.add(listener);

    return () => {
      stateChangeListeners.delete(listener);
    };
  }, []);

  const updateNavigationState = (updates: Partial<NavigationState>) => {
    globalNavigationState = { ...globalNavigationState, ...updates };
    stateChangeListeners.forEach(listener => listener(globalNavigationState));
  };

  const setNavigationReady = (isAuthenticated: boolean) => {
    updateNavigationState({
      isReady: true,
      isAuthenticated,
      initialRouteDetermined: true,
    });
  };

  const setPendingDeepLink = (url: string) => {
    pendingDeepLink = {
      url,
      timestamp: Date.now(),
    };
  };

  const processPendingDeepLink = (handleDeepLink: (url: string) => void) => {
    if (pendingDeepLink && globalNavigationState.isReady && globalNavigationState.initialRouteDetermined) {
      // Only process if the deep link is relatively recent (within 30 seconds)
      const isRecent = Date.now() - pendingDeepLink.timestamp < 30000;
      
      if (isRecent) {
        const url = pendingDeepLink.url;
        pendingDeepLink = null;
        
        // Add a small delay to ensure navigation is fully ready
        setTimeout(() => {
          handleDeepLink(url);
        }, 100);
      } else {
        // Clear expired deep link
        pendingDeepLink = null;
      }
    }
  };

  const clearPendingDeepLink = () => {
    pendingDeepLink = null;
  };

  return {
    navigationState: state,
    setNavigationReady,
    setPendingDeepLink,
    processPendingDeepLink,
    clearPendingDeepLink,
    updateNavigationState,
  };
};

// Export for direct access in hooks
export const getNavigationState = () => globalNavigationState;
export const getPendingDeepLink = () => pendingDeepLink;