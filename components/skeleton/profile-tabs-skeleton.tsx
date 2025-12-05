import { FlexRow } from '@/components/flex';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withRepeat,
    withSequence,
    withTiming
} from 'react-native-reanimated';

// Individual skeleton component with shimmer animation
const SkeletonBox = ({ 
  width, 
  height, 
  style = {},
  index = 0
}: { 
  width: number | string; 
  height: number; 
  style?: any;
  index?: number;
}) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  
  // Create animation values for wave effect
  const shimmerTranslateX = useSharedValue(-200);
  const pulseValue = useSharedValue(0.7);
  
  useEffect(() => {
    // Shimmer wave animation
    shimmerTranslateX.value = withDelay(
      index * 100,
      withRepeat(
        withSequence(
          withTiming(200, { duration: 1000, easing: Easing.linear }),
          withTiming(-200, { duration: 0 })
        ),
        -1,
        false
      )
    );
    
    // Pulse animation
    pulseValue.value = withDelay(
      index * 50,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.7, { duration: 800, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );
  }, [index, shimmerTranslateX, pulseValue]);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerTranslateX.value }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: pulseValue.value,
  }));

  return (
    <Animated.View 
      style={[
        {
          width,
          height,
          backgroundColor: colors.disabledBorderColor,
          borderRadius: 4,
          overflow: 'hidden',
        },
        style,
        pulseStyle
      ]}
    >
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: colors.textColor,
            opacity: 0.1,
          },
          shimmerStyle,
        ]}
      />
    </Animated.View>
  );
};

// Post skeleton for profile tabs
export const ProfileTabPostSkeleton = ({ index = 0 }: { index?: number }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{
      backgroundColor: colors.boxBackgroundColor,
      marginHorizontal: 16,
      marginVertical: 5,
      borderRadius: 12,
      padding: 16,
      gap: 12,
    }}>
      {/* Post header */}
      <FlexRow justifyContent="space-between" alignItems="center">
        <FlexRow style={{ gap: 10 }} alignItems="center">
          {/* Avatar */}
          <SkeletonBox width={40} height={40} style={{ borderRadius: 20 }} index={index} />
          <View style={{ gap: 4 }}>
            {/* Name */}
            <SkeletonBox width={120} height={16} index={index + 1} />
            {/* Time */}
            <SkeletonBox width={80} height={12} index={index + 2} />
          </View>
        </FlexRow>
        {/* Menu button */}
        <SkeletonBox width={30} height={30} style={{ borderRadius: 15 }} index={index + 3} />
      </FlexRow>

      {/* Post content */}
      <View style={{ gap: 6 }}>
        <SkeletonBox width="100%" height={16} index={index + 4} />
        <SkeletonBox width="85%" height={16} index={index + 5} />
        <SkeletonBox width="70%" height={16} index={index + 6} />
      </View>

      {/* Post image placeholder */}
      <SkeletonBox width="100%" height={180} style={{ borderRadius: 8 }} index={index + 7} />

      {/* Post actions */}
      <FlexRow justifyContent="space-between" style={{ paddingTop: 8 }}>
        <FlexRow style={{ gap: 20 }}>
          <SkeletonBox width={60} height={30} style={{ borderRadius: 15 }} index={index + 8} />
          <SkeletonBox width={60} height={30} style={{ borderRadius: 15 }} index={index + 9} />
          <SkeletonBox width={60} height={30} style={{ borderRadius: 15 }} index={index + 10} />
        </FlexRow>
        <SkeletonBox width={30} height={30} style={{ borderRadius: 15 }} index={index + 11} />
      </FlexRow>
    </View>
  );
};

// Question skeleton for profile tabs
export const ProfileTabQuestionSkeleton = ({ index = 0 }: { index?: number }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{
      backgroundColor: colors.boxBackgroundColor,
      marginHorizontal: 16,
      marginVertical: 5,
      borderRadius: 12,
      padding: 16,
      gap: 12,
    }}>
      {/* Question header */}
      <FlexRow justifyContent="space-between" alignItems="center">
        <FlexRow style={{ gap: 10 }} alignItems="center">
          {/* Avatar */}
          <SkeletonBox width={40} height={40} style={{ borderRadius: 20 }} index={index} />
          <View style={{ gap: 4 }}>
            {/* Name */}
            <SkeletonBox width={120} height={16} index={index + 1} />
            {/* Time */}
            <SkeletonBox width={80} height={12} index={index + 2} />
          </View>
        </FlexRow>
        {/* Menu button */}
        <SkeletonBox width={30} height={30} style={{ borderRadius: 15 }} index={index + 3} />
      </FlexRow>

      {/* Question title */}
      <View style={{ gap: 6 }}>
        <SkeletonBox width="100%" height={20} index={index + 4} />
        <SkeletonBox width="75%" height={20} index={index + 5} />
      </View>

      {/* Question description */}
      <View style={{ gap: 6 }}>
        <SkeletonBox width="100%" height={16} index={index + 6} />
        <SkeletonBox width="90%" height={16} index={index + 7} />
        <SkeletonBox width="65%" height={16} index={index + 8} />
      </View>

      {/* Question image placeholder */}
      <SkeletonBox width="100%" height={180} style={{ borderRadius: 8 }} index={index + 9} />

      {/* Question actions (upvote/downvote/answers) */}
      <FlexRow justifyContent="space-between" style={{ paddingTop: 8 }}>
        <FlexRow style={{ gap: 20 }}>
          <FlexRow style={{ gap: 8 }}>
            <SkeletonBox width={30} height={30} style={{ borderRadius: 15 }} index={index + 10} />
            <SkeletonBox width={40} height={16} index={index + 11} />
          </FlexRow>
          <FlexRow style={{ gap: 8 }}>
            <SkeletonBox width={30} height={30} style={{ borderRadius: 15 }} index={index + 12} />
            <SkeletonBox width={40} height={16} index={index + 13} />
          </FlexRow>
          <SkeletonBox width={80} height={30} style={{ borderRadius: 15 }} index={index + 14} />
        </FlexRow>
        <SkeletonBox width={30} height={30} style={{ borderRadius: 15 }} index={index + 15} />
      </FlexRow>
    </View>
  );
};

// Repost skeleton for profile tabs (similar to post but with repost indicator)
export const ProfileTabRepostSkeleton = ({ index = 0 }: { index?: number }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{
      backgroundColor: colors.boxBackgroundColor,
      marginHorizontal: 16,
      marginVertical: 5,
      borderRadius: 12,
      padding: 16,
      gap: 12,
    }}>
      {/* Repost indicator */}
      <FlexRow style={{ gap: 8 }} alignItems="center">
        <SkeletonBox width={16} height={16} style={{ borderRadius: 8 }} index={index} />
        <SkeletonBox width={100} height={14} index={index + 1} />
      </FlexRow>

      {/* Post header */}
      <FlexRow justifyContent="space-between" alignItems="center">
        <FlexRow style={{ gap: 10 }} alignItems="center">
          {/* Avatar */}
          <SkeletonBox width={40} height={40} style={{ borderRadius: 20 }} index={index + 2} />
          <View style={{ gap: 4 }}>
            {/* Name */}
            <SkeletonBox width={120} height={16} index={index + 3} />
            {/* Time */}
            <SkeletonBox width={80} height={12} index={index + 4} />
          </View>
        </FlexRow>
        {/* Menu button */}
        <SkeletonBox width={30} height={30} style={{ borderRadius: 15 }} index={index + 5} />
      </FlexRow>

      {/* Post content */}
      <View style={{ gap: 6 }}>
        <SkeletonBox width="100%" height={16} index={index + 6} />
        <SkeletonBox width="85%" height={16} index={index + 7} />
        <SkeletonBox width="70%" height={16} index={index + 8} />
      </View>

      {/* Post image placeholder */}
      <SkeletonBox width="100%" height={180} style={{ borderRadius: 8 }} index={index + 9} />

      {/* Post actions */}
      <FlexRow justifyContent="space-between" style={{ paddingTop: 8 }}>
        <FlexRow style={{ gap: 20 }}>
          <SkeletonBox width={60} height={30} style={{ borderRadius: 15 }} index={index + 10} />
          <SkeletonBox width={60} height={30} style={{ borderRadius: 15 }} index={index + 11} />
          <SkeletonBox width={60} height={30} style={{ borderRadius: 15 }} index={index + 12} />
        </FlexRow>
        <SkeletonBox width={30} height={30} style={{ borderRadius: 15 }} index={index + 13} />
      </FlexRow>
    </View>
  );
};

// Container component for profile tab skeletons
export const ProfileTabsSkeleton = ({ 
  type, 
  count = 3 
}: { 
  type: 'posts' | 'questions' | 'reposts'; 
  count?: number; 
}) => {
  const getSkeletonComponent = () => {
    switch (type) {
      case 'posts':
        return ProfileTabPostSkeleton;
      case 'questions':
        return ProfileTabQuestionSkeleton;
      case 'reposts':
        return ProfileTabRepostSkeleton;
      default:
        return ProfileTabPostSkeleton;
    }
  };

  const SkeletonComponent = getSkeletonComponent();

  return (
    <View style={{ paddingVertical: 8 }}>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonComponent key={`${type}-skeleton-${index}`} index={index * 16} />
      ))}
    </View>
  );
};