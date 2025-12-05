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

// Question header skeleton
const QuestionHeaderSkeleton = ({ index = 0 }: { index?: number }) => {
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

// Question content skeleton
const QuestionContentSkeleton = ({ index = 0 }: { index?: number }) => {
  return (
    <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
      {/* Question title */}
      <SkeletonBox width="90%" height={20} style={{ marginBottom: 12 }} index={index} />
      <SkeletonBox width="75%" height={20} style={{ marginBottom: 16 }} index={index + 1} />
      
      {/* Question description */}
      <SkeletonBox width="95%" height={16} style={{ marginBottom: 8 }} index={index + 2} />
      <SkeletonBox width="85%" height={16} style={{ marginBottom: 8 }} index={index + 3} />
      <SkeletonBox width="70%" height={16} style={{ marginBottom: 16 }} index={index + 4} />
      
      {/* Media placeholder */}
      <SkeletonBox width="100%" height={180} style={{ borderRadius: 12 }} index={index + 5} />
    </View>
  );
};

// Question options skeleton (for multiple choice questions)
const QuestionOptionsSkeleton = ({ index = 0 }: { index?: number }) => {
  return (
    <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
      {/* Option 1 */}
      <FlexRow style={{ marginBottom: 12, padding: 12, borderRadius: 8 }}>
        <SkeletonBox width={20} height={20} style={{ borderRadius: 4, marginRight: 12 }} index={index} />
        <SkeletonBox width="70%" height={16} index={index + 1} />
      </FlexRow>
      
      {/* Option 2 */}
      <FlexRow style={{ marginBottom: 12, padding: 12, borderRadius: 8 }}>
        <SkeletonBox width={20} height={20} style={{ borderRadius: 4, marginRight: 12 }} index={index + 2} />
        <SkeletonBox width="60%" height={16} index={index + 3} />
      </FlexRow>
      
      {/* Option 3 */}
      <FlexRow style={{ marginBottom: 12, padding: 12, borderRadius: 8 }}>
        <SkeletonBox width={20} height={20} style={{ borderRadius: 4, marginRight: 12 }} index={index + 4} />
        <SkeletonBox width="80%" height={16} index={index + 5} />
      </FlexRow>
      
      {/* Option 4 */}
      <FlexRow style={{ marginBottom: 12, padding: 12, borderRadius: 8 }}>
        <SkeletonBox width={20} height={20} style={{ borderRadius: 4, marginRight: 12 }} index={index + 6} />
        <SkeletonBox width="55%" height={16} index={index + 7} />
      </FlexRow>
    </View>
  );
};

// Question footer skeleton (answers, votes, etc.)
const QuestionFooterSkeleton = ({ index = 0 }: { index?: number }) => {
  return (
    <View style={{ paddingHorizontal: 16 }}>
      {/* Vote counts */}
      <FlexRow style={{ marginBottom: 16, justifyContent: 'space-between' }}>
        <SkeletonBox width={80} height={32} style={{ borderRadius: 16 }} index={index} />
        <SkeletonBox width={100} height={14} index={index + 1} />
        <SkeletonBox width={80} height={32} style={{ borderRadius: 16 }} index={index + 2} />
      </FlexRow>
      
      {/* Action buttons */}
      <FlexRow style={{ justifyContent: 'space-between' }}>
        <SkeletonBox width={80} height={32} style={{ borderRadius: 16 }} index={index + 3} />
        <SkeletonBox width={60} height={32} style={{ borderRadius: 16 }} index={index + 4} />
        <SkeletonBox width={32} height={32} style={{ borderRadius: 16 }} index={index + 5} />
      </FlexRow>
    </View>
  );
};

// Main question preview skeleton component
export const QuestionPreviewSkeleton = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{ 
      backgroundColor: colors.backgroundColor, 
      paddingVertical: 16,
      minHeight: 500
    }}>
      <QuestionHeaderSkeleton index={0} />
      <QuestionContentSkeleton index={10} />
      <QuestionOptionsSkeleton index={20} />
      <QuestionFooterSkeleton index={30} />
    </View>
  );
};

export default QuestionPreviewSkeleton;