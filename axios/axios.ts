import axios from 'axios';
// import { API_URL as baseUrl } from "@env";
import { STORAGE } from '@/constants/keys/storage';
import { checkRefreshToken } from '../helpers/splashScreen/checkToken';
import { handleNonVerifiedUserError } from '../utils/errorHandlers';
import { getTokenSecure } from '../utils/secureStoreUtil';

declare module 'axios' {
  export interface AxiosRequestConfig {
    skipAuth?: boolean;
  }
}

const axiosInstance = axios.create({
  baseURL: 'https://devapi.huddle.am/api/v1',
});

axiosInstance.interceptors.request.use(
  async (request) => {
    try {
      // Skip auth for S3 URLs or if explicitly requested
      if (request.skipAuth || request.url?.includes('s3.amazonaws.com')) {
        return request;
      }
      const token = await getTokenSecure(STORAGE.secureAccessToken);

      if (token) {
        request.headers.Authorization = 'Bearer ' + token;
      } else {
      }
    } catch (error) {
    }
    return request;
  },
  (error) => {
    return Promise.reject(error);
  },
);
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Safely log error without causing memory issues
    try {
      const safeErrorInfo = {
        status: error.response?.status,
        statusText: error.response?.statusText,
        url: error.config?.url,
        method: error.config?.method,
        message: error.message,
        // Only log a small portion of the data to avoid memory issues
        data: typeof error.response?.data === 'string' 
          ? error.response.data.substring(0, 500) + (error.response.data.length > 500 ? '...[truncated]' : '')
          : error.response?.data
      };
    } catch (logError) {
    }
    
    const originalRequest = error.config;
    
    // Handle AWS S3 upload errors specifically
    if (error.config?.url?.includes('s3.amazonaws.com')) {
      if (error.response?.status === 403) {
        // Create a more user-friendly error
        const friendlyError = new Error('Image upload temporarily unavailable. Please try again later.');
        friendlyError.name = 'ImageUploadError';
        return Promise.reject(friendlyError);
      }
    }
    
    // Handle 403 errors for non-verified users
    if (error.response && error.response.status === 403) {
      await handleNonVerifiedUserError(error);
    }
    
    if (
      error.response &&
      error.response.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        await checkRefreshToken();
        return axiosInstance(originalRequest);
      } catch (refreshError: any) {
        // If refresh token is also invalid, clear all tokens and reject
        const { clearAllSecureData } = await import('@/utils/secureStoreUtil');
        await clearAllSecureData();
        
        // Create a specific error to indicate auth failure
        const authError = new Error('Authentication failed - please login again');
        authError.name = 'AuthenticationError';
        return Promise.reject(authError);
      }
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
