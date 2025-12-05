import { STORAGE } from '@/constants/keys/storage';
import { postRefreshToken } from '../../axios/services/tokenSevice';
import { getTokenSecure, saveTokenSecure } from '../../utils/secureStoreUtil';

// Mutex to prevent multiple simultaneous refresh attempts
let isRefreshing = false;
let refreshPromise: Promise<void> | null = null;

/**
 * Validates if access token exists and refresh if needed
 * Used on app startup to ensure valid authentication
 */
export const validateAndRefreshTokens = async (): Promise<boolean> => {
  try {
    const accessToken = await getTokenSecure(STORAGE.secureAccessToken);
    const refreshToken = await getTokenSecure(STORAGE.secureRefreshToken);

    // No tokens at all - user needs to login
    if (!refreshToken) {
      return false;
    }

    // No access token but have refresh - try to refresh
    if (!accessToken) {
      await checkRefreshToken();
      return true;
    }

    // Both tokens exist - assume valid for now
    // The axios interceptor will handle refresh if access token is expired
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Refreshes tokens using refresh token with mutex protection
 */
export const checkRefreshToken = async (): Promise<void> => {
  // If already refreshing, wait for the existing promise
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }

  // Start new refresh process
  isRefreshing = true;
  refreshPromise = performTokenRefresh();

  try {
    await refreshPromise;
  } finally {
    isRefreshing = false;
    refreshPromise = null;
  }
};

/**
 * Performs the actual token refresh
 */
const performTokenRefresh = async (): Promise<void> => {
  try {
    const refreshToken = await getTokenSecure(STORAGE.secureRefreshToken);
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await postRefreshToken(refreshToken);
    const { access, refresh } = response.data;

    if (!access) {
      throw new Error('No access token in refresh response');
    }

    // Save new access token
    await saveTokenSecure(STORAGE.secureAccessToken, access);

    // Save new refresh token if provided
    if (refresh) {
      await saveTokenSecure(STORAGE.secureRefreshToken, refresh);
    }
  } catch (err: any) {
    // If refresh token is invalid (401/403), clear all tokens
    if (err.response?.status === 401 || err.response?.status === 403) {
      const { clearAllSecureData } = await import('@/utils/secureStoreUtil');
      await clearAllSecureData();
      
      const authError = new Error('Refresh token expired - please login again');
      authError.name = 'AuthenticationError';
      throw authError;
    }
    throw err;
  }
};
