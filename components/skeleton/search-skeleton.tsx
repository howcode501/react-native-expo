
import React, { useEffect } from 'react';
import { Dimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming
} from 'react-native-reanimated';
import { FlexRow } from '@/components/flex';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

// Get screen dimensions
const { height: screenHeight } = Dimensions.get('window');

// Calculate how many skeleton items we need to fill the screen
export const calculateSkeletonCount = () => {
  const headerHeight = 60; // Search input and padding
  const skeletonItemHeight = 180; // Approximate height of each skeleton item (including gap)
  const availableHeight = screenHeight - headerHeight;
  const minItems = Math.ceil(availableHeight / skeletonItemHeight);
  return Math.max(minItems, 4); // Ensure at least 4 items for good effect
};

// Individual skeleton item component with shimmer animation
export const SearchSkeletonItem = ({ index = 0 }: { index?: number }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  
  // Create multiple animation values for wave effect
  const shimmerTranslateX = useSharedValue(-200);
  const pulseValue = useSharedValue(0.7);
  
  useEffect(() => {
    // Shimmer wave animation that moves across the skeleton
    shimmerTranslateX.value = withDelay(
      index * 100, // Reduced stagger delay for many items
      withRepeat(
        withSequence(
          withTiming(200, { duration: 1500, easing: Easing.linear }),
          withDelay(500, withTiming(-200, { duration: 0 }))
        ),
        -1,
        false
      )
    );

    // Subtle pulse animation
    pulseValue.value = withDelay(
      index * 50, // Reduced stagger delay for pulse
      withRepeat(
        withSequence(
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.quad) }),
          withTiming(0.7, { duration: 800, easing: Easing.inOut(Easing.quad) })
        ),
        -1,
        false
      )
    );
  }, [index]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerTranslateX.value }],
    opacity: 0.3,
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseValue.value,
  }));

  const SkeletonBox = ({ 
    width, 
    height, 
    style = {} 
  }: { 
    width: number | string; 
    height: number; 
    style?: any 
  }) => (
    <View style={[
      {
        width,
        height,
        backgroundColor: colors.skeletonColor,
        borderRadius: height / 3,
        overflow: 'hidden',
        position: 'relative',
      },
      style,
    ]}>
      {/* Base skeleton */}
      <Animated.View
        style={[
          {
            width: '100%',
            height: '100%',
            backgroundColor: colors.skeletonColor,
          },
          pulseStyle,
        ]}
      />
      {/* Shimmer overlay */}
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: colorScheme === 'dark' 
              ? 'rgba(255, 255, 255, 0.1)' 
              : 'rgba(255, 255, 255, 0.3)',
            width: 100,
          },
          shimmerStyle,
        ]}
      />
    </View>
  );

  return (
    <View style={{
      width: "100%",
      borderRadius: 20,
      backgroundColor: colors.boxBackgroundColor,
      gap: 15,
      overflow: 'hidden',
    }}>
      {/* Header skeleton */}
      <FlexRow justifyContent={"space-between"} alignItems="center" style={{ paddingHorizontal: 16, paddingTop: 10 }}>
        <FlexRow style={{ gap: 10 }} alignItems={"center"}>
          {/* Avatar skeleton */}
          <SkeletonBox width={44} height={44} style={{ borderRadius: 22 }} />
          <View style={{ gap: 6 }}>
            {/* Name skeleton */}
            <SkeletonBox width={140} height={16} />
            {/* Time skeleton */}
            <SkeletonBox width={90} height={14} />
          </View>
        </FlexRow>
        {/* Arrow button skeleton */}
        <SkeletonBox width={44} height={30} style={{ borderRadius: 6 }} />
      </FlexRow>
      
      {/* Content skeleton */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 8 }}>
        <SkeletonBox width="100%" height={18} />
        <SkeletonBox width="85%" height={18} />
        <SkeletonBox width="70%" height={18} />
      </View>
    </View>
  );
};

// Main search skeleton component that renders multiple skeleton items
export const SearchSkeleton = () => {
  const skeletonCount = calculateSkeletonCount();
  
  return (
    <View style={{ marginTop: 16, gap: 10, paddingHorizontal: 16 }}>
      {Array.from({ length: skeletonCount }).map((_, index) => (
        <SearchSkeletonItem key={`skeleton-${index}`} index={index} />
      ))}
    </View>
  );
};
