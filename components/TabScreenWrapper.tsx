import { useFocusEffect } from 'expo-router';
import React, { useCallback } from 'react';
import { View } from 'react-native';

interface TabScreenWrapperProps {
  children: React.ReactNode;
  onFocus?: () => void;
  onBlur?: () => void;
  style?: any;
}

/**
 * Enhanced wrapper component for tab screens to handle iOS black screen issues
 * Coordinates with useIOSTabNavigation hook to prevent memory conflicts
 */
export const TabScreenWrapper: React.FC<TabScreenWrapperProps> = ({
  children,
  onFocus,
  onBlur,
  style
}) => {
  
  useFocusEffect(
    useCallback(() => {
      // Simple focus handling - let React Native manage the lifecycle
      onFocus?.();
      
      return () => {
        // Simple blur handling - immediate cleanup
        onBlur?.();
      };
    }, [onFocus, onBlur])
  );
  
  return (
    <View style={[{ flex: 1 }, style]}>
      {children}
    </View>
  );
};