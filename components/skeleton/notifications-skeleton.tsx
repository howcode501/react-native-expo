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

// Calculate how many notification skeleton items we need
export const calculateNotificationSkeletonCount = () => {
  const notificationItemHeight = 80; // Approximate height of each notification
  const availableHeight = screenHeight - 100; // Account for header
  const minItems = Math.ceil(availableHeight / notificationItemHeight);
  return Math.max(minItems, 8); // Ensure at least 8 items to fill screen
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
        withTiming(200, {
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        false
      )
    );

    // Pulse animation
    pulseValue.value = withDelay(
      index * 150,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 800 }),
          withTiming(0.7, { duration: 800 })
        ),
        -1,
        true
      )
    );
  }, [index]);
  
  const shimmerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: shimmerTranslateX.value }],
    };
  });

  const pulseAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: pulseValue.value,
    };
  });
  
  return (
    <Animated.View 
      style={[
        {
          width,
          height,
          backgroundColor: colors.boxBackgroundColor,
          borderRadius: 8,
          overflow: 'hidden',
          position: 'relative',
        },
        style,
        pulseAnimatedStyle
      ]}
    >
      {/* Shimmer overlay */}
      <Animated.View
        style={[
          {
            position: 'absolute',
            top: 0,
            left: -100,
            right: -100,
            bottom: 0,
            backgroundColor: `${colors.textColor}15`,
          },
          shimmerAnimatedStyle,
        ]}
      />
    </Animated.View>
  );
};

// Single notification skeleton item
const NotificationSkeletonItem = ({ index }: { index: number }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View
      style={{
        backgroundColor: colors.backgroundColor,
        padding: 12,
        flexDirection: 'row',
        gap: 12,
        alignItems: 'flex-start',
      }}
    >
      {/* Avatar skeleton */}
      <SkeletonBox 
        width={50} 
        height={50} 
        style={{ borderRadius: 25 }}
        index={index}
      />
      
      {/* Content area */}
      <View style={{ flex: 1, gap: 6 }}>
        {/* Name and time row */}
        <FlexRow justifyContent="space-between" alignItems="center">
          <SkeletonBox 
            width={120} 
            height={16} 
            index={index + 1}
          />
          <SkeletonBox 
            width={35} 
            height={12} 
            index={index + 2}
          />
        </FlexRow>
        
        {/* Content text skeleton */}
        <View style={{ gap: 4 }}>
          <SkeletonBox 
            width="90%" 
            height={14} 
            index={index + 3}
          />
          <SkeletonBox 
            width="70%" 
            height={14} 
            index={index + 4}
          />
        </View>
      </View>
    </View>
  );
};

// Section header skeleton
const NotificationSectionHeaderSkeleton = ({ index }: { index: number }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View
      style={{
        width: "100%",
        paddingVertical: 2,
        backgroundColor: colors.backgroundColor,
        paddingHorizontal: 10,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginVertical: 8,
          gap: 8,
        }}
      >
        <SkeletonBox 
          width={60} 
          height={14} 
          index={index}
        />
        <SkeletonBox 
          width={24} 
          height={24} 
          style={{ borderRadius: 12 }}
          index={index + 1}
        />
      </View>
    </View>
  );
};

// Full notifications skeleton screen
export const NotificationsSkeleton = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const skeletonCount = calculateNotificationSkeletonCount();

  return (
    <View style={{ flex: 1, backgroundColor: colors.backgroundColor }}>
      <View style={{ paddingVertical: 16 }}>
        {/* Generate multiple sections with items */}
        {[0, 1, 2].map((sectionIndex) => (
          <View key={sectionIndex}>
            {/* Section header skeleton */}
            <NotificationSectionHeaderSkeleton index={sectionIndex * 10} />
            
            {/* Section items */}
            {Array.from({ length: Math.floor(skeletonCount / 3) }, (_, itemIndex) => (
              <NotificationSkeletonItem 
                key={`${sectionIndex}-${itemIndex}`}
                index={sectionIndex * 10 + itemIndex}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

// Export individual components for flexibility
export { NotificationSkeletonItem, NotificationSectionHeaderSkeleton };