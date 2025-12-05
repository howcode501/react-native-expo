import { FlexRow } from '@/components/flex';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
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

// Get screen dimensions
const { height: screenHeight } = Dimensions.get('window');

// Calculate how many comment skeleton items we need
export const calculateCommentsSkeletonCount = () => {
  const headerHeight = 120; // Bottom sheet header area
  const commentItemHeight = 80; // Approximate height of each comment skeleton
  const footerHeight = 100; // Input area
  const availableHeight = screenHeight - headerHeight - footerHeight;
  const minItems = Math.ceil(availableHeight / commentItemHeight);
  return Math.max(minItems, 6); // Ensure at least 6 comment items
};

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

// Individual comment skeleton item
const CommentSkeletonItem = ({ index = 0 }: { index?: number }) => {
  return (
    <View style={{ marginBottom: 16 }}>
      <FlexRow style={{ marginBottom: 12 }}>
        {/* Avatar */}
        <SkeletonBox width={40} height={40} style={{ borderRadius: 20, marginRight: 12 }} index={index} />
        
        <View style={{ flex: 1 }}>
          {/* Username */}
          <SkeletonBox width="45%" height={14} style={{ marginBottom: 6 }} index={index + 1} />
          {/* Timestamp */}
          <SkeletonBox width="25%" height={12} index={index + 2} />
        </View>
        
        {/* Options menu */}
        <SkeletonBox width={20} height={20} style={{ borderRadius: 10 }} index={index + 3} />
      </FlexRow>
      
      {/* Comment content */}
      <View style={{ marginLeft: 52 }}>
        <SkeletonBox width="90%" height={14} style={{ marginBottom: 6 }} index={index + 4} />
        <SkeletonBox width="75%" height={14} style={{ marginBottom: 6 }} index={index + 5} />
        <SkeletonBox width="60%" height={14} style={{ marginBottom: 12 }} index={index + 6} />
        
        {/* Comment actions (like, reply) */}
        <FlexRow>
          <SkeletonBox width={40} height={24} style={{ borderRadius: 12, marginRight: 16 }} index={index + 7} />
          <SkeletonBox width={40} height={24} style={{ borderRadius: 12 }} index={index + 8} />
        </FlexRow>
      </View>
    </View>
  );
};

// Comment with reply skeleton
const CommentWithReplySkeleton = ({ index = 0 }: { index?: number }) => {
  return (
    <View style={{ marginBottom: 16 }}>
      {/* Main comment */}
      <CommentSkeletonItem index={index} />
      
      {/* Reply */}
      <View style={{ marginLeft: 32, marginTop: 8 }}>
        <FlexRow style={{ marginBottom: 12 }}>
          {/* Reply avatar */}
          <SkeletonBox width={32} height={32} style={{ borderRadius: 16, marginRight: 10 }} index={index + 10} />
          
          <View style={{ flex: 1 }}>
            {/* Reply username */}
            <SkeletonBox width="40%" height={12} style={{ marginBottom: 4 }} index={index + 11} />
            {/* Reply timestamp */}
            <SkeletonBox width="20%" height={10} index={index + 12} />
          </View>
          
          {/* Reply options */}
          <SkeletonBox width={16} height={16} style={{ borderRadius: 8 }} index={index + 13} />
        </FlexRow>
        
        {/* Reply content */}
        <View style={{ marginLeft: 42 }}>
          <SkeletonBox width="85%" height={12} style={{ marginBottom: 4 }} index={index + 14} />
          <SkeletonBox width="65%" height={12} style={{ marginBottom: 8 }} index={index + 15} />
          
          {/* Reply actions */}
          <FlexRow>
            <SkeletonBox width={32} height={20} style={{ borderRadius: 10, marginRight: 12 }} index={index + 16} />
            <SkeletonBox width={32} height={20} style={{ borderRadius: 10 }} index={index + 17} />
          </FlexRow>
        </View>
      </View>
    </View>
  );
};

// Main comments skeleton component
export const CommentsSkeleton = () => {
  const skeletonCount = calculateCommentsSkeletonCount();
  
  return (
    <View style={{ 
      flex: 1,
      paddingHorizontal: 16,
      paddingTop: 16,
    }}>
      {Array.from({ length: skeletonCount }, (_, index) => {
        // Mix regular comments and comments with replies for variety
        const isCommentWithReply = index % 3 === 0; // Every 3rd comment has a reply
        
        if (isCommentWithReply) {
          return (
            <CommentWithReplySkeleton 
              key={`comment-with-reply-${index}`} 
              index={index * 20} 
            />
          );
        } else {
          return (
            <CommentSkeletonItem 
              key={`comment-${index}`} 
              index={index * 10} 
            />
          );
        }
      })}
    </View>
  );
};

export default CommentsSkeleton;