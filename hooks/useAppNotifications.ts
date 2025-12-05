import { useAppSelector } from '@/hooks/redux/useRedux';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { handleDeepLinkNavigation } from '@/utils/navigationUtils';
import { PushNotificationService } from '@/utils/pushNotificationService';
import * as Linking from 'expo-linking';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { useCrypto } from './useCripto';
import { getNavigationState, useNavigationState } from './useNavigationState';

export const useAppNotifications = () => {
  // Always call hooks in the same order
  const { navigationState, setPendingDeepLink, processPendingDeepLink, clearPendingDeepLink } = useNavigationState();
  const user = useAppSelector(selectUser);
  const { decryptData } = useCrypto();
  const notificationListener = useRef<Notifications.Subscription | null>(null);
  const responseListener = useRef<Notifications.Subscription | null>(null);

  // Deep linking handler
  const handleDeepLink = (url: string, isInitialUrl = false) => {
    try {
      const parsed = Linking.parse(url);
      
      if (parsed.hostname === 'share.huddle.am' || parsed.scheme === 'huddle') {
        const { type, id } = parsed.queryParams as { type?: string; id?: string };
        if (type && id) {
          const decryptedId = decryptData(id);
          
          if (decryptedId) {
            const navState = getNavigationState();
            
            if (!navState.isReady || !navState.initialRouteDetermined) {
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
                    key: `${decryptedId}-${timestamp}`
                  }
                });
              }
            } else {
              // Use enhanced navigation for preview pages
              handleDeepLinkNavigation(type, decryptedId);
            }
            
            clearPendingDeepLink();
          }
        }
      }
    } catch (error) {
      // Handle error silently
    }
  };

  // Push notification navigation handler - matches notifications screen logic exactly
  const handleNotificationNavigation = (parsedData: any, notificationId?: string) => {
    const { feed_type, id, type, comment_id, reply_id, answer_id, repost_id, from_user } = parsedData;
    const numericId = parseInt(id);

    if (notificationId) {
      PushNotificationService.clearNotification(notificationId);
    }

    switch (type) {
      case "saved_conf/commented":
        router.push({
          pathname: "/conf-preview",
          params: { confId: numericId, commentId: comment_id },
        });
        break;
      case "saved_conf/replied":
        router.push({
          pathname: "/conf-preview",
          params: { confId: numericId, replyId: reply_id },
        });
        break;
      case "saved_conf/reposted":
        router.push({
          pathname: "/post_preview",
          params: { postId: repost_id, feed_type: "repost" },
        });
        break;
      case "saved_conf_reaction/liked":
        router.push({ 
          pathname: "/conf-preview", 
          params: { confId: numericId } 
        });
        break;
      case "question/answered":
        router.push({
          pathname: "/question-preview",
          params: { 
            questionId: numericId, 
            answerId: answer_id,
            openQuestionAnswers: "true" 
          },
        });
        break;
      case "question/replied":
        router.push({
          pathname: "/question-preview",
          params: { 
            questionId: numericId, 
            replyId: reply_id,
            openQuestionAnswers: "true" 
          },
        });
        break;
      case "rate_reaction/question_upvoted":
      case "rate_reaction/question_downvoted":
        router.push({
          pathname: "/question-preview",
          params: { questionId: numericId },
        });
        break;
      case "rate_reaction/answer_upvoted":
      case "rate_reaction/answer_downvoted":
        router.push({
          pathname: "/question-preview",
          params: { 
            questionId: numericId, 
            answerId: answer_id,
            openQuestionAnswers: "true" 
          },
        });
        break;
      case "post/commented":
        router.push({
          pathname: "/post_preview",
          params: { postId: numericId, feed_type: "post", openComments: "true" },
        });
        break;
      case "post/replied":
        router.push({
          pathname: "/post_preview",
          params: { postId: numericId, feed_type: "post", openComments: "true" },
        });
        break;
      case "like_reaction/post":
      case "like_reaction/comment":
        router.push({
          pathname: "/post_preview",
          params: { postId: numericId, feed_type },
        });
        break;
      case "repost/created":
      case "like_reaction/reply":
        router.push({
          pathname: "/post_preview",
          params: { postId: numericId, feed_type: "repost" },
        });
        break;
      case "repost/commented":
      case "repost/replied":
        router.push({
          pathname: "/post_preview",
          params: { postId: numericId, feed_type: "repost", openComments: "true" },
        });
        break;
      case "friend_system/accepted":
        // Check if it's the current user's ID
        if (user?.id && user.id === from_user?.id) {
          // Navigate to own profile
          router.push("/(main)/(profile)/userProfile/UserProfile");
        } else {
          // Navigate to other user's profile
          const timestamp = Date.now();
          router.push({
            pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
            params: { 
              id: from_user?.id?.toString() || id.toString(),
              key: `${from_user?.id || id}-${timestamp}` 
            },
          });
        }
        break;
      case "user_tag/tagged_post_post":
      case "user_tag/tagged_post_commented_post":
      case "user_tag/tagged_post_liked_post":
      case "user_tag/tagged_post_reposted_post":
        router.push({
          pathname: "/post_preview",
          params: { 
            postId: numericId, 
            feed_type: "post",
            ...(comment_id && { commentId: comment_id })
          },
        });
        break;
      case "user_tag/tagged_repost_repost":
      case "user_tag/tagged_post_commented_repost":
      case "user_tag/tagged_post_liked_repost":
      case "user_tag/tagged_post_reposted_repost":
        router.push({
          pathname: "/post_preview",
          params: { 
            postId: numericId,
            feed_type: "repost",
            ...(comment_id && { commentId: comment_id })
          },
        });
        break;
      case "user_tag/tagged_conf_conf":
      case "user_tag/tagged_post_commented_conf":
      case "user_tag/tagged_post_liked_conf":
      case "user_tag/tagged_post_reposted_conf":
        router.push({
          pathname: "/conf-preview",
          params: { confId: numericId, commentId: comment_id },
        });
        break;
      case "friend_system/sent":
        router.push("/(main)/network");
        break;
      case "user_tag/tagged_question_question":
      case "user_tag/tagged_post_commented_question":
      case "user_tag/tagged_post_liked_question":
      case "user_tag/tagged_post_reposted_question":
        router.push({
          pathname: "/question-preview",
          params: { questionId: numericId },
        });
        break;
      default:
        break;
    }
  };

  // Handle notification response
  const handleNotificationResponse = (response: Notifications.NotificationResponse) => {
    const data = response.notification.request.content.data;
    const parsedData = PushNotificationService.parseNotificationData(data);
    
    if (parsedData) {
      const navState = getNavigationState();
      
      if (!navState.isReady || !navState.initialRouteDetermined) {
        setTimeout(() => {
          handleNotificationNavigation(parsedData, response.notification.request.identifier);
        }, 1000);
      } else {
        handleNotificationNavigation(parsedData, response.notification.request.identifier);
      }
    }
  };

  // Initialize push notifications
  useEffect(() => {
    if (navigationState.isReady && navigationState.isAuthenticated && user) {
      PushNotificationService.initialize();
    }
  }, [navigationState.isReady, navigationState.isAuthenticated, user]);

  // Set up deep linking
  useEffect(() => {
    if (navigationState.isReady && navigationState.initialRouteDetermined) {
      processPendingDeepLink(handleDeepLink);
    }
  }, [navigationState.isReady, navigationState.initialRouteDetermined]);

  useEffect(() => {
    const getInitialURL = async () => {
      try {
        const initialUrl = await Linking.getInitialURL();
        if (initialUrl) {
          handleDeepLink(initialUrl, true);
        }
      } catch (error) {
        // Handle error silently
      }
    };

    const subscription = Linking.addEventListener('url', ({ url }) => {
      handleDeepLink(url, false);
    });

    getInitialURL();

    return () => {
      subscription?.remove();
    };
  }, []);

  // Set up notification listeners
  useEffect(() => {
    const handleNotificationReceived = (notification: Notifications.Notification) => {
      // Handle foreground notifications if needed
    };

    notificationListener.current = Notifications.addNotificationReceivedListener(handleNotificationReceived);
    responseListener.current = Notifications.addNotificationResponseReceivedListener(handleNotificationResponse);

    Notifications.getLastNotificationResponseAsync().then(response => {
      if (response && navigationState.isAuthenticated && user) {
        handleNotificationResponse(response);
      }
    });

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

  // Reset on logout
  useEffect(() => {
    if (!navigationState.isAuthenticated || !user) {
      PushNotificationService.reset();
    }
  }, [navigationState.isAuthenticated, user]);

  return {
    sendTokenToBackend: PushNotificationService.sendTokenToBackend,
    getCurrentToken: PushNotificationService.getCurrentToken,
    handleDeepLink,
  };
};