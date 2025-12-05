import * as Network from 'expo-network';

/**
 * Network connectivity and server accessibility checker for app startup
 */

export interface NetworkStatus {
  hasInternetConnection: boolean;
  isServerAccessible: boolean;
  networkType?: string;
  error?: string;
}

const SERVER_BASE_URL = 'https://devapi.huddle.am/api/v1';
const CONNECTIVITY_CHECK_ENDPOINT = '/feedback/get_policies/'; // Lightweight endpoint for server check
const SERVER_CHECK_TIMEOUT = 8000; // 8 seconds timeout for server check
const RETRY_ATTEMPTS = 2;
const RETRY_DELAY = 1000; // 1 second between retries

/**
 * Check if device has internet connectivity
 */
export const checkInternetConnectivity = async (): Promise<boolean> => {
  try {
    const networkState = await Network.getNetworkStateAsync();
    
    
    // Both connected and internet reachable should be true
    const hasConnection = networkState.isConnected === true && 
                         networkState.isInternetReachable === true;
    
    return hasConnection;
  } catch (error) {
    console.error('❌ Error checking internet connectivity:', error);
    return false;
  }
};

/**
 * Check if server is accessible with retry logic
 */
export const checkServerAccessibility = async (): Promise<boolean> => {
  
  for (let attempt = 1; attempt <= RETRY_ATTEMPTS; attempt++) {
    try {
      
      // Create a simple fetch request with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), SERVER_CHECK_TIMEOUT);
      
      const response = await fetch(`${SERVER_BASE_URL}${CONNECTIVITY_CHECK_ENDPOINT}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      console.log(`📡 Server response: ${response.status} ${response.statusText}`);
      
      // Server is accessible if we get any HTTP response (even 401/403 is fine - means server is up)
      const isAccessible = response.status < 500; // 5xx means server issues, anything else means server is reachable
      
      if (isAccessible) {
        console.log('✅ Server accessibility: Available');
        return true;
      } else {
        console.log(`⚠️ Server returned ${response.status}, trying again...`);
      }
      
    } catch (error: any) {
      console.log(`❌ Server check attempt ${attempt} failed:`, error.message);
      
      // If it's the last attempt, return false
      if (attempt === RETRY_ATTEMPTS) {
        console.log('❌ Server accessibility: Not available after all attempts');
        return false;
      }
      
      // Wait before retry
      console.log(`⏳ Waiting ${RETRY_DELAY}ms before retry...`);
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
    }
  }
  
  return false;
};

/**
 * Comprehensive network status check
 */
export const checkNetworkStatus = async (): Promise<NetworkStatus> => {
  console.log('🔍 Network: Starting comprehensive network check...');
  
  try {
    // Step 1: Check internet connectivity
    const hasInternetConnection = await checkInternetConnectivity();
    
    if (!hasInternetConnection) {
      console.log('🚫 Network check result: No internet connection');
      return {
        hasInternetConnection: false,
        isServerAccessible: false,
        error: 'No internet connection'
      };
    }
    
    // Step 2: Check server accessibility
    const isServerAccessible = await checkServerAccessibility();
    
    // Get network type for debugging
    const networkState = await Network.getNetworkStateAsync();
    
    const result: NetworkStatus = {
      hasInternetConnection: true,
      isServerAccessible,
      networkType: networkState.type?.toString(),
      error: isServerAccessible ? undefined : 'Server not accessible'
    };
    
    console.log('🎯 Network check result:', result);
    return result;
    
  } catch (error: any) {
    console.error('❌ Network check failed:', error);
    return {
      hasInternetConnection: false,
      isServerAccessible: false,
      error: error.message || 'Network check failed'
    };
  }
};

/**
 * Lightweight server ping for maintenance page detection
 */
export const pingServer = async (): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout for ping
    
    const response = await fetch(`${SERVER_BASE_URL}/ping`, {
      method: 'HEAD', // Lightweight HEAD request
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    console.log('🏥 Server ping failed, server might be in maintenance');
    return false;
  }
};