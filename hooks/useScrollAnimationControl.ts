import { useRef } from 'react';
import { runOnJS, useSharedValue } from 'react-native-reanimated';

/**
 * Hook for controlling animations during scroll
 * Disables animations while scrolling for better performance
 * 
 * IMPORTANT: Uses runOnJS to avoid Reanimated worklet warnings
 * Refs cannot be modified directly in worklets - must use runOnJS bridge
 */
export const useScrollAnimationControl = () => {
  const isScrolling = useSharedValue(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // JS function to handle scroll end with timeout
  // This runs on JS thread and can safely modify refs
  const handleScrollEnd = () => {
    // Clear previous timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    // Mark as not scrolling after 150ms of inactivity
    scrollTimeoutRef.current = setTimeout(() => {
      isScrolling.value = false;
    }, 150);
  };

  const onScrollStart = () => {
    'worklet';
    isScrolling.value = true;
  };

  const onScrollEnd = () => {
    'worklet';
    // CRITICAL: Use runOnJS to call the JS function that modifies the ref
    // Without this, Reanimated throws "Tried to modify key `current`" warning
    runOnJS(handleScrollEnd)();
  };

  return {
    isScrolling,
    onScrollStart,
    onScrollEnd,
  };
};

