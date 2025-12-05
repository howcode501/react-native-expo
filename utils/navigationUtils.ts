import { router } from 'expo-router';
import { AppState } from 'react-native';

// Track app state to detect backgrounded deep links
let appWasBackgrounded = false;
let lastActiveTime = Date.now();

// Set up app state tracking
AppState.addEventListener('change', (nextAppState) => {
  if (nextAppState === 'background' || nextAppState === 'inactive') {
    appWasBackgrounded = true;
    lastActiveTime = Date.now();
  } else if (nextAppState === 'active') {
    // Reset the flag after a short delay to allow for deep link processing
    setTimeout(() => {
      appWasBackgrounded = false;
    }, 1000);
  }
});

/**
 * Handles smart navigation for deep links to ensure proper back navigation
 * When deep linking while app is backgrounded, ensures user can navigate back to feed
 */
export const navigateToPreview = (params: {
  pathname: string;
  params?: Record<string, any>;
  isFromDeepLink?: boolean;
  isAppBackgrounded?: boolean;
}) => {
  const { pathname, params: routeParams, isFromDeepLink = false, isAppBackgrounded = false } = params;

  // If this is a deep link navigation while app was backgrounded,
  // we need to ensure proper navigation stack
  if (isFromDeepLink && isAppBackgrounded) {
    try {
      router.push('/(main)/(home)/feed');
      
      // Then push the preview page so back button works correctly
      setTimeout(() => {
        router.push({
          pathname,
          params: routeParams
        });
      }, 200);
    } catch (error) {
      console.error('❌ Enhanced navigation failed, using fallback:', error);
      // Fallback to direct navigation if there's an issue
      router.push({
        pathname,
        params: routeParams
      });
    }
  } else {
    // Normal navigation - just push directly
    router.push({
      pathname,
      params: routeParams
    });
  }
};

/**
 * Determines if the app was likely backgrounded based on app state tracking
 */
export const isAppLikelyBackgrounded = (): boolean => {
  // Check if app was recently backgrounded (within last 5 seconds)
  const wasRecentlyBackgrounded = appWasBackgrounded && (Date.now() - lastActiveTime < 5000);
  
  if (wasRecentlyBackgrounded) {
  }
  
  return wasRecentlyBackgrounded;
};

/**
 * Enhanced navigation handler that fixes back button issues for deep links
 */
export const handleDeepLinkNavigation = (type: string, id: string, additionalParams?: Record<string, any>) => {
  const isBackgrounded = isAppLikelyBackgrounded();
  
  switch (type) {
    case 'post':
      navigateToPreview({
        pathname: '/post_preview',
        params: {
          postId: id,
          feed_type: 'post',
          ...additionalParams
        },
        isFromDeepLink: true,
        isAppBackgrounded: isBackgrounded
      });
      break;
      
    case 'repost':
      navigateToPreview({
        pathname: '/post_preview',
        params: {
          postId: id,
          feed_type: 'repost',
          ...additionalParams
        },
        isFromDeepLink: true,
        isAppBackgrounded: isBackgrounded
      });
      break;
      
    case 'question':
      navigateToPreview({
        pathname: '/question-preview',
        params: {
          questionId: id,
          ...additionalParams
        },
        isFromDeepLink: true,
        isAppBackgrounded: isBackgrounded
      });
      break;
      
    case 'conf':
      navigateToPreview({
        pathname: '/conf-preview',
        params: {
          confId: id,
          ...additionalParams
        },
        isFromDeepLink: true,
        isAppBackgrounded: isBackgrounded
      });
      break;
      
    case 'profile':
      // Profile navigation doesn't need the same fix since it's a tab navigation
      const timestamp = Date.now();
      router.push({
        pathname: '/(main)/anotherUserProfile/AnotherUserProfile',
        params: {
          id,
          key: `${id}-${timestamp}`,
          ...additionalParams
        }
      });
      break;
      
    default:
      console.log('Unknown deep link type:', type);
  }
};