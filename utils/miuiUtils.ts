import { Platform } from 'react-native';

/**
 * Detect if the device is running MIUI
 */
export const isMIUI = (): boolean => {
  if (Platform.OS !== 'android') return false;
  
  // Check for MIUI-specific properties
  const userAgent = global.navigator?.userAgent || '';
  return userAgent.includes('MIUI') || userAgent.includes('Xiaomi');
};

/**
 * Get MIUI-specific touch styles
 */
export const getMIUITouchStyle = () => {
  if (!isMIUI()) return {};
  
  return {
    elevation: 1,
    zIndex: 1000,
    position: 'relative' as const,
    overflow: 'visible' as const,
  };
};

/**
 * Get MIUI-specific TouchableOpacity props
 */
export const getMIUITouchableProps = () => {
  if (!isMIUI()) return {};
  
  return {
    activeOpacity: 0.7,
    hitSlop: { top: 10, bottom: 10, left: 10, right: 10 },
    delayPressIn: 0,
    delayPressOut: 0,
    delayLongPress: 0,
  };
};

/**
 * Apply MIUI-specific workarounds globally
 */
export const applyMIUIWorkarounds = () => {
  if (!isMIUI()) return;
  
  console.log('🚨 MIUI detected - applying workarounds');
  
  // Disable MIUI's aggressive touch optimization
  if (global.window) {
    try {
      // @ts-ignore
      global.window.miuiOptimization = false;
    } catch (error) {
      console.log('Could not disable MIUI optimization:', error);
    }
  }
};

export default {
  isMIUI,
  getMIUITouchStyle,
  getMIUITouchableProps,
  applyMIUIWorkarounds,
};