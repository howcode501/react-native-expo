import { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface UseVideoVisibilityResult {
  isVisible: boolean;
  yPosition: number;
  onLayout: (event: any) => void;
  viewRef: React.RefObject<View | null>;
}

interface UseVideoVisibilityOptions {
  onVisibilityChange?: (isVisible: boolean, yPosition: number) => void;
  topOffset?: number; // Additional offset for top navigation bar
  bottomOffset?: number; // Additional offset for bottom tab bar
}

export const useVideoVisibility = (
  options?: UseVideoVisibilityOptions
): UseVideoVisibilityResult => {
  const [isVisible, setIsVisible] = useState(false);
  const [yPosition, setYPosition] = useState(0);
  const viewRef = useRef<View>(null);
  const layoutRef = useRef({ y: 0, height: 0 });
  const insets = useSafeAreaInsets();
  
  // Default navigation bar heights (can be overridden)
  const topNavigationHeight = options?.topOffset ?? 60; // Top navigation bar height
  const bottomTabBarHeight = options?.bottomOffset ?? 80; // Bottom tab bar height

  const onLayout = useCallback((event: any) => {
    const { y, height } = event.nativeEvent.layout;
    layoutRef.current = { y, height };
  }, []);

  useEffect(() => {
    let animationFrameId: number;
    let isRunning = true;
    const lastYRef = { current: 0 };
    const lastVisibilityRef = { current: false };

    // Check visibility on every animation frame for real-time updates during scroll
    const checkVisibility = () => {
      if (!isRunning || !viewRef.current) {
        return;
      }

      viewRef.current.measureInWindow((x, y, width, height) => {
        if (!isRunning) return; // Double check in case unmounted during measure

        const windowHeight = require('react-native').Dimensions.get('window').height;
        
        // Calculate the actual visible viewport (excluding navigation bars and safe areas)
        const viewportTop = insets.top + topNavigationHeight;
        const viewportBottom = windowHeight - insets.bottom - bottomTabBarHeight;
        
        // Calculate visible portion within the actual viewport
        const elementTop = y;
        const elementBottom = y + height;
        
        // Check if element is within viewport boundaries
        const visibleTop = Math.max(viewportTop, elementTop);
        const visibleBottom = Math.min(viewportBottom, elementBottom);
        const visibleHeight = Math.max(0, visibleBottom - visibleTop);
        
        // Calculate visibility ratio based on element height
        const visibilityRatio = visibleHeight / height;

        // Video is considered visible if 90% is on screen within the viewport
        const shouldBeVisible = visibilityRatio >= 0.9;

        // Only update if position changed significantly (more than 1px) or visibility changed
        const yChanged = Math.abs(y - lastYRef.current) > 1;
        const visibilityChanged = shouldBeVisible !== lastVisibilityRef.current;

        if (yChanged) {
          lastYRef.current = y;
          setYPosition(y);
        }

        if (visibilityChanged) {
          lastVisibilityRef.current = shouldBeVisible;
          setIsVisible(shouldBeVisible);
          options?.onVisibilityChange?.(shouldBeVisible, y);
        }

        // Schedule next check on the next animation frame (real-time during scroll)
        if (isRunning) {
          animationFrameId = requestAnimationFrame(checkVisibility);
        }
      });
    };

    // Start the animation frame loop
    animationFrameId = requestAnimationFrame(checkVisibility);

    return () => {
      isRunning = false;
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, [options, insets, topNavigationHeight, bottomTabBarHeight]);

  return {
    isVisible,
    yPosition,
    onLayout,
    viewRef,
  };
};
