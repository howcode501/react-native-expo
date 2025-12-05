import { Platform } from 'react-native';

/**
 * Checks if glassmorphism effects should be disabled based on platform and version
 * @returns {boolean} True if glassmorphism should be disabled
 */
export const shouldDisableGlassmorphism = (): boolean => {
  if (Platform.OS === 'ios') {
    // Check iOS version - disable glassmorphism for iOS 17+ due to performance issues
    const iosVersion = Platform.Version as string;
    const majorVersion = parseInt(iosVersion.split('.')[0], 10);
    return majorVersion >= 17;
  }
  
  // For Android and other platforms, glassmorphism is generally fine
  return false;
};

/**
 * Get platform-specific opacity values
 * @param defaultOpacity Default opacity value
 * @returns Adjusted opacity based on platform
 */
export const getPlatformOpacity = (defaultOpacity: number): number => {
  if (shouldDisableGlassmorphism()) {
    return defaultOpacity * 0.5;
  }
  return defaultOpacity;
};

/**
 * Check if current platform supports advanced visual effects
 * @returns {boolean} True if platform supports advanced effects
 */
export const supportsAdvancedEffects = (): boolean => {
  if (Platform.OS === 'ios') {
    const iosVersion = Platform.Version as string;
    const majorVersion = parseInt(iosVersion.split('.')[0], 10);
    return majorVersion >= 13;
  }
  
  if (Platform.OS === 'android') {
    return Platform.Version >= 21; // Android 5.0+
  }
  
  return false;
};