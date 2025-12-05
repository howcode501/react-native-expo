import { useAppSelector } from '@/hooks/redux/useRedux';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { handleDeepLinkNavigation } from '@/utils/navigationUtils';
import { PushNotificationService } from '@/utils/pushNotificationService';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { getNavigationState, useNavigationState } from './useNavigationState';

export const usePushNotifications = () => {
  // Always call hooks in the same order, regardless of conditions
  const { navigationState } = useNavigationState();
  const user = useAppSelector(selectUser);
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  // Track processed notifications to prevent duplicates
  const processedNotifications = useRef<Set<string>>(new Set());

  // Handle notification navigation using enhanced navigation utils
  const handleNotificationNavigation = (parsedData: { feed_type: string; id: string; type: string }, notificationId?: string) => {
    let { feed_type, id, type } = parsedData;
    const numericId = parseInt(id);

    // Prevent duplicate processing of the same notification
    if (notificationId && processedNotifications.current.has(notificationId)) {
      return;
    }

    // Mark notification as processed
    if (notificationId) {
      processedNotifications.current.add(notificationId);
      PushNotificationService.clearNotification(notificationId);
      
      // Clean up old processed notifications (keep only last 50)
      if (processedNotifications.current.size > 50) {
        const array = Array.from(processedNotifications.current);
        processedNotifications.current = new Set(array.slice(-50));
      }
    }

    if (type.startsWith("user_tag/")) {
      type = type + "_" + feed_type;
    }

    // Use enhanced navigation that handles back button properly
    switch (type) {
      case "saved_conf/commented":
        handleDeepLinkNavigation('conf', id.toString(), { confId: numericId });
        break;
      case "saved_conf/replied":
        handleDeepLinkNavigation('conf', id.toString(), { confId: numericId });
        break;
      case "saved_conf/reposted":
        handleDeepLinkNavigation('repost', id.toString(), { 
          postId: numericId, 
          feed_type: "repost" 
        });
        break;
      case "saved_conf_reaction/liked":
        handleDeepLinkNavigation('conf', id.toString(), { confId: numericId });
        break;
      case "question/answered":
        handleDeepLinkNavigation('question', id.toString(), { 
          questionId: numericId, 
          openQuestionAnswers: "true" 
        });
        break;
      case "question/replied":
        handleDeepLinkNavigation('question', id.toString(), { 
          questionId: numericId, 
          openQuestionAnswers: "true" 
        });
        break;
      case "rate_reaction/question_upvoted":
      case "rate_reaction/question_downvoted":
        handleDeepLinkNavigation('question', id.toString(), { questionId: numericId });
        break;
      case "rate_reaction/answer_upvoted":
      case "rate_reaction/answer_downvoted":
        handleDeepLinkNavigation('question', id.toString(), { 
          questionId: numericId, 
          openQuestionAnswers: "true" 
        });
        break;
      case "post/commented":
        handleDeepLinkNavigation('post', id.toString(), { 
          postId: numericId, 
          feed_type: "post", 
          openComments: "true" 
        });
        break;
      case "post/replied":
        handleDeepLinkNavigation('post', id.toString(), { 
          postId: numericId, 
          feed_type: "post", 
          openComments: "true" 
        });
        break;
      case "like_reaction/post":
      case "like_reaction/comment":
        handleDeepLinkNavigation('post', id.toString(), { 
          postId: numericId, 
          feed_type 
        });
        break;
      case "repost/created":
      case "like_reaction/reply":
        handleDeepLinkNavigation('repost', id.toString(), { 
          postId: numericId, 
          feed_type 
        });
        break;
      case "repost/commented":
      case "repost/replied":
        handleDeepLinkNavigation('repost', id.toString(), { 
          postId: numericId, 
          feed_type: "repost", 
          openComments: "true" 
        });
        break;
      case "friend_system/accepted":
        // For friend acceptance, navigate to their profile
        const timestamp = Date.now();
        router.push({
          pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
          params: { 
            id: id.toString(),
            key: `${id}-${timestamp}` 
          },
        });
        break;
      case "friend_system/sent":
        router.push("/(main)/network");
        break;
      // Handle user tag cases
      case "user_tag/tagged_post":
      case "user_tag/tagged_post_commented_post":
      case "user_tag/tagged_post_liked_post":
      case "user_tag/tagged_post_reposted_post":
        handleDeepLinkNavigation('post', id.toString(), { 
          postId: numericId, 
          feed_type: "post" 
        });
        break;
      case "user_tag/tagged_repost":
      case "user_tag/tagged_post_commented_repost":
      case "user_tag/tagged_post_liked_repost":
      case "user_tag/tagged_post_reposted_repost":
        handleDeepLinkNavigation('repost', id.toString(), { 
          postId: numericId, 
          feed_type: "repost" 
        });
        break;
      case "user_tag/tagged_conf":
      case "user_tag/tagged_post_commented_conf":
      case "user_tag/tagged_post_liked_conf":
      case "user_tag/tagged_post_reposted_conf":
        handleDeepLinkNavigation('conf', id.toString(), { confId: numericId });
        break;
      case "user_tag/tagged_question":
      case "user_tag/tagged_post_commented_question":
      case "user_tag/tagged_post_liked_question":
      case "user_tag/tagged_post_reposted_question":
        handleDeepLinkNavigation('question', id.toString(), { questionId: numericId });
        break;
      default:
        break;
    }
  };

  // Handle notification received while app is in foreground
  const handleNotificationReceived = (notification: Notifications.Notification) => {
    // Handle foreground notifications if needed
  };

  // Handle notification response (user tapped on notification)
  const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
    
    const data = response.notification.request.content.data;
    const parsedData = PushNotificationService.parseNotificationData(data);
    
    if (parsedData) {
      const navState = getNavigationState();
      
      if (!navState.isReady || !navState.initialRouteDetermined) {
        // Navigation not ready, wait and retry
        setTimeout(() => {
          handleNotificationNavigation(parsedData, response.notification.request.identifier);
        }, 1000);
      } else {
        handleNotificationNavigation(parsedData, response.notification.request.identifier);
      }
    } else {
      console.warn('⚠️ Failed to parse notification data:', data);
    }
  };

  // Initialize push notifications when navigation is ready and user is authenticated
  useEffect(() => {
    if (navigationState.isReady && navigationState.isAuthenticated && user) {
      PushNotificationService.initialize();
    }
  }, [navigationState.isReady, navigationState.isAuthenticated, user]);

  // Set up notification listeners (always called, no conditional logic)
  useEffect(() => {
    // Always set up listeners, but only handle if user is authenticated
    const handleNotificationReceivedWrapper = (notification: Notifications.Notification) => {
      if (navigationState.isAuthenticated && user) {
        handleNotificationReceived(notification);
      }
    };

    const handleNotificationResponseWrapper = (response: Notifications.NotificationResponse) => {
      if (navigationState.isAuthenticated && user) {
        handleNotificationResponse(response);
      }
    };

    // Set up listeners
    notificationListener.current = Notifications.addNotificationReceivedListener(handleNotificationReceivedWrapper);
    responseListener.current = Notifications.addNotificationResponseReceivedListener(handleNotificationResponseWrapper);

    // Handle notification that opened the app (cold start)
    Notifications.getLastNotificationResponseAsync().then(response => {
      if (response && navigationState.isAuthenticated && user) {
        handleNotificationResponse(response);
      }
    });

    // Handle app state changes
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active' && navigationState.isAuthenticated && user) {
        PushNotificationService.sendTokenToBackend();
      }
    };

    const appStateSubscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
        notificationListener.current = null;
      }
      if (responseListener.current) {
        responseListener.current.remove();
        responseListener.current = null;
      }
      appStateSubscription.remove();
    };
  }, [navigationState.isAuthenticated, user, navigationState.isReady]);

  // Reset push notifications on logout
  useEffect(() => {
    if (!navigationState.isAuthenticated || !user) {
      PushNotificationService.reset();
    }
  }, [navigationState.isAuthenticated, user]);

  return {
    sendTokenToBackend: PushNotificationService.sendTokenToBackend,
    getCurrentToken: PushNotificationService.getCurrentToken,
  };
};