import { clearAllSecureData } from '@/utils/secureStoreUtil';
import { Router } from 'expo-router';

/**
 * Handles logout and navigation to login screen
 * Clears all authentication tokens and navigates to registration
 * @param router - Expo router instance
 * @param reason - Optional reason for logout (for logging)
 */
export const handleAuthFailure = async (router: Router, reason?: string) => {
  try {
    
    // Clear all stored authentication tokens
    await clearAllSecureData();
    
    // Navigate to registration/login screen
    router.replace("/(registration)");
    
    return true;
  } catch (error) {
    console.error('❌ Error during auth failure handling:', error);
    // Still navigate even if token clearing fails
    router.replace("/(registration)");
    return false;
  }
};

/**
 * Checks if an error is authentication-related (401/403)
 * @param error - Error object to check
 * @returns boolean indicating if error is auth-related
 */
export const isAuthError = (error: any): boolean => {
  return (
    error?.response?.status === 401 ||
    error?.response?.status === 403 ||
    error?.name === 'AuthenticationError' ||
    error?.payload?.isAuthError === true ||
    error?.payload?.status === 401 ||
    error?.payload?.status === 403
  );
};