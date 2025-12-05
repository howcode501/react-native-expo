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

// Post header skeleton
const PostHeaderSkeleton = ({ index = 0 }: { index?: number }) => {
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

// Post content skeleton
const PostContentSkeleton = ({ index = 0 }: { index?: number }) => {
  return (
    <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
      {/* Text content lines */}
      <SkeletonBox width="95%" height={16} style={{ marginBottom: 8 }} index={index} />
      <SkeletonBox width="85%" height={16} style={{ marginBottom: 8 }} index={index + 1} />
      <SkeletonBox width="70%" height={16} style={{ marginBottom: 16 }} index={index + 2} />
      
      {/* Media placeholder */}
      <SkeletonBox width="100%" height={200} style={{ borderRadius: 12 }} index={index + 3} />
    </View>
  );
};

// Post footer skeleton (likes, comments, etc.)
const PostFooterSkeleton = ({ index = 0 }: { index?: number }) => {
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

// Main post preview skeleton component
export const PostPreviewSkeleton = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{ 
      backgroundColor: colors.backgroundColor, 
      paddingVertical: 16,
      minHeight: 400
    }}>
      <PostHeaderSkeleton index={0} />
      <PostContentSkeleton index={10} />
      <PostFooterSkeleton index={20} />
    </View>
  );
};

export default PostPreviewSkeleton;