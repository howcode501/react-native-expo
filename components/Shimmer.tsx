// filepath: components/Shimmer.tsx
// Reanimated shimmer implementation for skeleton loading states
// Runs entirely on the UI thread for 60fps performance using pure Reanimated

import React, { useEffect } from 'react';
import { StyleSheet, useColorScheme, View } from 'react-native';
import Animated, {
    cancelAnimation,
    Easing,
    interpolate,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';

interface ShimmerProps {
  width: number;
  height: number;
  borderRadius?: number;
  isActive?: boolean; // Control shimmer animation
}

export const Shimmer: React.FC<ShimmerProps> = ({
  width,
  height,
  borderRadius = 12,
  isActive = true,
}) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const translateX = useSharedValue(0);

  // Shimmer color configuration based on theme
  const shimmerColors =
    colorScheme === 'light'
      ? {
          background: '#F1F3F5',
          shimmerColor: 'rgba(255, 255, 255, 0.55)',
        }
      : {
          background: '#1C1C1E',
          shimmerColor: 'rgba(255, 255, 255, 0.25)',
        };

  // Calculate shimmer gradient width (40-55% of container width)
  const shimmerWidth = width * 0.5;

  // Start shimmer animation on mount, cancel on unmount
  useEffect(() => {
    if (isActive) {
      // Animate shimmer from 0 to 1 with infinite loop
      translateX.value = withRepeat(
        withTiming(1, {
          duration: 1200, // 1.2 seconds per sweep
          easing: Easing.bezier(0.4, 0.0, 0.2, 1), // Smooth ease-in-out
        }),
        -1, // Infinite repeat
        false // Don't reverse
      );
    } else {
      // Stop animation when not active
      cancelAnimation(translateX);
      translateX.value = 0;
    }

    return () => {
      cancelAnimation(translateX);
    };
  }, [isActive, width, translateX]);

  // Animated style for shimmer gradient position
  const animatedStyle = useAnimatedStyle(() => {
    // Interpolate translateX from 0-1 to actual pixel values
    const xPosition = interpolate(
      translateX.value,
      [0, 1],
      [-shimmerWidth, width + shimmerWidth]
    );

    return {
      transform: [{ translateX: xPosition }],
    };
  });

  if (!isActive) {
    // If shimmer is not active, just show the background
    return (
      <View
        style={[
          styles.container,
          {
            width,
            height,
            borderRadius,
            backgroundColor: shimmerColors.background,
          },
        ]}
      />
    );
  }

  return (
    <View
      style={[
        styles.container,
        {
          width,
          height,
          borderRadius,
          backgroundColor: shimmerColors.background,
        },
      ]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
        {/* Shimmer bar using three overlapping views to create gradient effect */}
        <View
          style={{
            width: shimmerWidth,
            height: '100%',
            flexDirection: 'row',
          }}
        >
          {/* Left fade */}
          <View
            style={{
              flex: 1,
              backgroundColor: shimmerColors.shimmerColor,
              opacity: 0,
            }}
          />
          {/* Center bright */}
          <View
            style={{
              flex: 2,
              backgroundColor: shimmerColors.shimmerColor,
              opacity: 1,
            }}
          />
          {/* Right fade */}
          <View
            style={{
              flex: 1,
              backgroundColor: shimmerColors.shimmerColor,
              opacity: 0,
            }}
          />
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});
