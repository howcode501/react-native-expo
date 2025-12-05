import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { handleDeepLinkNavigation } from '@/utils/navigationUtils';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAppSelector } from './redux/useRedux';
import { useCrypto } from './useCripto';
import { getNavigationState, useNavigationState } from './useNavigationState';

export const useDeepLinking = () => {
  const router = useRouter();
  const { decryptData } = useCrypto();
  const { navigationState, setPendingDeepLink, processPendingDeepLink, clearPendingDeepLink } = useNavigationState();
  const user = useAppSelector(selectUser);

  const handleDeepLink = (url: string, isInitialUrl = false) => {
    try {
      // Parse the URL
      const parsed = Linking.parse(url);
      
      // Check if it's our share URL (both https and custom scheme)
      if (parsed.hostname === 'share.huddle.am' || parsed.scheme === 'huddle') {
        const { type, id } = parsed.queryParams as { type?: string; id?: string };
        if (type && id) {
          // Decrypt the ID
          const decryptedId = decryptData(id);
          
          if (decryptedId) {
            // Check if navigation is ready
            const navState = getNavigationState();
            
            if (!navState.isReady || !navState.initialRouteDetermined) {
              // Navigation not ready, store the deep link for later processing
              setPendingDeepLink(url);
              return;
            }
            
            
            // Use enhanced navigation that fixes back button issues
            if (type === 'profile') {
              // Handle profile navigation specially
              if (user?.id && user.id.toString() === decryptedId) {
                router.push('/(main)/(profile)/userProfile/UserProfile');
              } else {
                const timestamp = Date.now();
                router.push({
                  pathname: '/(main)/anotherUserProfile/AnotherUserProfile',
                  params: {
                    id: decryptedId,
                    key: `${decryptedId}-${timestamp}` // Force new instance for deep links
                  }
                });
              }
            } else {
              // Use enhanced navigation for preview pages
              handleDeepLinkNavigation(type, decryptedId);
            }
            
            // Clear any pending deep link since we processed this one
            clearPendingDeepLink();
          } else {
          }
        } else {
        }
      } else {
      }
    } catch (error) {
    }
  };

  // Process pending deep links when navigation becomes ready
  useEffect(() => {
    if (navigationState.isReady && navigationState.initialRouteDetermined) {
      processPendingDeepLink(handleDeepLink);
    }
  }, [navigationState.isReady, navigationState.initialRouteDetermined]);

  useEffect(() => {
    // Handle URL when app is opened from a link (cold start)
    const getInitialURL = async () => {
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          handleDeepLink(initialUrl, true);
        }
      } catch (error) {
      }
    };

    // Handle URL when app is already running (warm start)
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url, false);
    });

    getInitialURL();

    // Cleanup
    return () => {
      subscription?.remove();
    };
  }, []);

  return { handleDeepLink };
};