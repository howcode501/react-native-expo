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
          withTiming(200, { duration: 1500, easing: Easing.linear }),
          withDelay(300, withTiming(-200, { duration: 0 }))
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

  return (
    <Animated.View 
      style={[
        {
          width,
          height,
          backgroundColor: colors.skeletonColor,
          borderRadius: 8,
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
          },
          shimmerStyle,
        ]}
      />
    </Animated.View>
  );
};

// Repost indicator skeleton
const RepostIndicatorSkeleton = ({ index = 0 }: { index?: number }) => {
  return (
    <FlexRow style={{ marginBottom: 12, paddingHorizontal: 16 }}>
      {/* Repost icon */}
      <SkeletonBox width={16} height={16} style={{ borderRadius: 8, marginRight: 8 }} index={index} />
      {/* "Reposted by" text */}
      <SkeletonBox width="50%" height={14} index={index + 1} />
    </FlexRow>
  );
};

// Repost header skeleton (person who reposted)
const RepostHeaderSkeleton = ({ index = 0 }: { index?: number }) => {
  return (
    <FlexRow style={{ marginBottom: 16, paddingHorizontal: 16 }}>
      {/* Avatar */}
      <SkeletonBox width={44} height={44} style={{ borderRadius: 22, marginRight: 12 }} index={index} />
      
      <View style={{ flex: 1 }}>
        {/* Username */}
        <SkeletonBox width="60%" height={16} style={{ marginBottom: 8 }} index={index + 1} />
        {/* Timestamp */}
        <SkeletonBox width="40%" height={14} index={index + 2} />
      </View>
      
      {/* Options menu */}
      <SkeletonBox width={24} height={24} style={{ borderRadius: 12 }} index={index + 3} />
    </FlexRow>
  );
};

// Original post content skeleton (within repost)
const OriginalPostSkeleton = ({ index = 0 }: { index?: number }) => {
  return (
    <View style={{ 
      marginHorizontal: 16, 
      marginBottom: 16, 
      padding: 16, 
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors[useColorScheme() ?? 'dark'].optionBackgroundColor
    }}>
      {/* Original post header */}
      <FlexRow style={{ marginBottom: 12 }}>
        <SkeletonBox width={32} height={32} style={{ borderRadius: 16, marginRight: 8 }} index={index} />
        <View style={{ flex: 1 }}>
          <SkeletonBox width="50%" height={14} style={{ marginBottom: 4 }} index={index + 1} />
          <SkeletonBox width="30%" height={12} index={index + 2} />
        </View>
      </FlexRow>
      
      {/* Original post content */}
      <SkeletonBox width="90%" height={14} style={{ marginBottom: 6 }} index={index + 3} />
      <SkeletonBox width="80%" height={14} style={{ marginBottom: 6 }} index={index + 4} />
      <SkeletonBox width="60%" height={14} style={{ marginBottom: 12 }} index={index + 5} />
      
      {/* Original post media */}
      <SkeletonBox width="100%" height={160} style={{ borderRadius: 8 }} index={index + 6} />
      
      {/* Original post stats */}
      <FlexRow style={{ marginTop: 12, justifyContent: 'space-between' }}>
        <SkeletonBox width={40} height={12} index={index + 7} />
        <SkeletonBox width={40} height={12} index={index + 8} />
        <SkeletonBox width={40} height={12} index={index + 9} />
      </FlexRow>
    </View>
  );
};

// Repost footer skeleton (likes, comments, etc.)
const RepostFooterSkeleton = ({ index = 0 }: { index?: number }) => {
  return (
    <View style={{ paddingHorizontal: 16 }}>
      {/* Like avatars */}
      <FlexRow style={{ marginBottom: 12 }}>
        <SkeletonBox width={24} height={24} style={{ borderRadius: 12, marginRight: 8 }} index={index} />
        <SkeletonBox width={24} height={24} style={{ borderRadius: 12, marginRight: 8 }} index={index + 1} />
        <SkeletonBox width={24} height={24} style={{ borderRadius: 12, marginRight: 8 }} index={index + 2} />
        <SkeletonBox width="30%" height={14} index={index + 3} />
      </FlexRow>
      
      {/* Action buttons */}
      <FlexRow style={{ justifyContent: 'space-between' }}>
        <SkeletonBox width={60} height={32} style={{ borderRadius: 16 }} index={index + 4} />
        <SkeletonBox width={60} height={32} style={{ borderRadius: 16 }} index={index + 5} />
        <SkeletonBox width={60} height={32} style={{ borderRadius: 16 }} index={index + 6} />
        <SkeletonBox width={32} height={32} style={{ borderRadius: 16 }} index={index + 7} />
      </FlexRow>
    </View>
  );
};

// Main repost preview skeleton component
export const RepostPreviewSkeleton = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{ 
      backgroundColor: colors.backgroundColor, 
      paddingVertical: 16,
      minHeight: 500
    }}>
      <RepostIndicatorSkeleton index={0} />
      <RepostHeaderSkeleton index={10} />
      <OriginalPostSkeleton index={20} />
      <RepostFooterSkeleton index={40} />
    </View>
  );
};

export default RepostPreviewSkeleton;