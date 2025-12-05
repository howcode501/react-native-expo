import { setNotificationToken } from '@/axios/services/pushNotificationService';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { Platform } from 'react-native';

// Configure how notifications are handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldSetBadge: true,
    shouldPlaySound: true,
    shouldShowList: true,
  }),
});

export interface PushNotificationData {
  notif_id: string;
  type: string;
  object_info: string;
}

const BACKGROUND_NOTIFICATION_TASK = 'BACKGROUND-NOTIFICATION-TASK';

// Define background task for handling notifications when app is backgrounded/terminated
TaskManager.defineTask<Notifications.NotificationTaskPayload>(BACKGROUND_NOTIFICATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error('❌ Background notification task error:', error);
    return;
  }

  // Handle background notification
  
  // Store notification data for processing when app opens
  // This will be handled by the notification response listener
  // when the app is opened from the notification
});

export class PushNotificationService {
  private static expoPushToken: string | null = null;
  private static isRegistered = false;

  /**
   * Register for push notifications and get token
   */
  static async registerForPushNotifications(): Promise<string | null> {
    let token: string | null = null;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
        sound: 'default',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.warn('Failed to get push token for push notification!');
        return null;
      }

      try {
        const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
        if (!projectId) {
          throw new Error('Project ID not found');
        }
        
        const pushTokenData = await Notifications.getExpoPushTokenAsync({
          projectId,
        });
        
        token = pushTokenData.data;
        this.expoPushToken = token;
      } catch (e) {
        console.error('❌ Error getting push token:', e);
        return null;
      }
    } else {
      console.warn('Must use physical device for Push Notifications');
      return null;
    }

    return token;
  }

  /**
   * Send token to backend
   */
  static async sendTokenToBackend(token?: string): Promise<boolean> {
    try {
      const tokenToSend = token || this.expoPushToken;
      if (!tokenToSend) {
        console.warn('⚠️ No push token available to send to backend');
        return false;
      }

      await setNotificationToken(tokenToSend);
      return true;
    } catch (error) {
      console.error('❌ Failed to send push token to backend:', error);
      return false;
    }
  }

  /**
   * Initialize push notifications (register and send token)
   */
  static async initialize(): Promise<boolean> {
    try {
      if (this.isRegistered) {
        // If already registered, just send token to backend
        return await this.sendTokenToBackend();
      }

      const token = await this.registerForPushNotifications();
      if (token) {
        const success = await this.sendTokenToBackend(token);
        if (success) {
          this.isRegistered = true;
          
          // Register background task for handling notifications
          try {
            await Notifications.registerTaskAsync(BACKGROUND_NOTIFICATION_TASK);
          } catch (taskError) {
            // Background task registration may fail in development mode
          }
        }
        return success;
      }
      
      return false;
    } catch (error) {
      console.error('❌ Failed to initialize push notifications:', error);
      return false;
    }
  }

  /**
   * Parse notification data for navigation
   */
  static parseNotificationData(data: any): {
    feed_type: string;
    id: string;
    type: string;
  } | null {
    try {
      if (!data?.object_info || !data?.type) {
        return null;
      }

      // Parse object_info: "post#1735" -> feed_type="post", id="1735"
      const [feed_type, id] = data.object_info.split('#');
      
      if (!feed_type || !id) {
        return null;
      }

      return {
        feed_type,
        id,
        type: data.type
      };
    } catch (error) {
      console.error('❌ Error parsing notification data:', error);
      return null;
    }
  }

  /**
   * Clear notification from system tray
   */
  static async clearNotification(notificationId?: string): Promise<void> {
    try {
      if (notificationId) {
        await Notifications.dismissNotificationAsync(notificationId);
      } else {
        // Clear all notifications if no specific ID provided
        await Notifications.dismissAllNotificationsAsync();
      }
    } catch (error) {
      console.error('❌ Error clearing notification:', error);
    }
  }

  /**
   * Get current expo push token
   */
  static getCurrentToken(): string | null {
    return this.expoPushToken;
  }

  /**
   * Reset registration status (useful for logout scenarios)
   */
  static reset(): void {
    const wasRegistered = this.isRegistered;
    this.isRegistered = false;
    this.expoPushToken = null;
    
    // Unregister background task (only if it was registered)
    if (wasRegistered) {
      Notifications.unregisterTaskAsync(BACKGROUND_NOTIFICATION_TASK).catch(error => {
        console.warn('⚠️ Failed to unregister background notification task:', error);
      });
    }
  }
}