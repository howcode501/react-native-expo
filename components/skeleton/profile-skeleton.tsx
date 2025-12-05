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

// Calculate how many post skeleton items we need
export const calculateProfileSkeletonCount = () => {
  const headerHeight = 280; // Profile header area
  const postItemHeight = 200; // Approximate height of each post skeleton
  const availableHeight = screenHeight - headerHeight;
  const minItems = Math.ceil(availableHeight / postItemHeight);
  return Math.max(minItems, 3); // Ensure at least 3 post items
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
};

// Profile header skeleton
export const ProfileHeaderSkeleton = ({ index = 0 }: { index?: number }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{ 
      backgroundColor: colors.boxBackgroundColor,
      paddingTop: 40,
      paddingBottom: 16,
      gap: 20
    }}>
      {/* Profile Image and Info - Centered */}
      <View style={{
        width: "100%",
        alignItems: "center",
        gap: 6,
        marginBottom: 10,
      }}>
        {/* Large centered avatar skeleton */}
        <SkeletonBox width={140} height={140} style={{ borderRadius: 70 }} index={index} />
        
        {/* Centered user info */}
        <View style={{ alignItems: 'center', gap: 6, width: '100%' }}>
          {/* Full name skeleton */}
          <SkeletonBox width="60%" height={20} index={index + 1} />
          {/* Username skeleton */}
          <SkeletonBox width="40%" height={16} index={index + 2} />
        </View>
      </View>

      {/* Information Button */}
      <View style={{ width: "100%", alignItems: "center", marginBottom: 10 }}>
        <SkeletonBox width={120} height={16} style={{ borderRadius: 8 }} index={index + 3} />
      </View>

      {/* Stats section - Posts, Friends, Following */}
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingVertical: 10,
        paddingHorizontal: 20,
      }}>
        {/* Posts count */}
        <View style={{ alignItems: 'center', gap: 5 }}>
          <SkeletonBox width={40} height={18} index={index + 4} />
          <SkeletonBox width={50} height={14} index={index + 5} />
        </View>
        {/* Friends count */}
        <View style={{ alignItems: 'center', gap: 5 }}>
          <SkeletonBox width={40} height={18} index={index + 6} />
          <SkeletonBox width={60} height={14} index={index + 7} />
        </View>
        {/* Following count */}
        <View style={{ alignItems: 'center', gap: 5 }}>
          <SkeletonBox width={40} height={18} index={index + 8} />
          <SkeletonBox width={70} height={14} index={index + 9} />
        </View>
      </View>

      {/* Action buttons */}
      <View style={{
        width: "100%",
        gap: 8,
        paddingHorizontal: 16,
        marginBottom: 10,
      }}>
        <View style={{
          width: "100%",
          flexDirection: "row",
          gap: 10,
        }}>
          <SkeletonBox width="48%" height={44} style={{ borderRadius: 10 }} index={index + 10} />
          <SkeletonBox width="48%" height={44} style={{ borderRadius: 10 }} index={index + 11} />
        </View>
      </View>

      {/* Friends section skeleton */}
      <View style={{
        paddingHorizontal: 16,
        marginBottom: 10,
      }}>
        <SkeletonBox width="100%" height={44} style={{ borderRadius: 8 }} index={index + 12} />
      </View>

      {/* Tab selector - Posts, Questions, Reposts */}
      <View style={{
        width: "100%",
        flexDirection: "row",
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
      }}>
        <SkeletonBox width="30%" height={34} style={{ borderRadius: 10 }} index={index + 13} />
        <SkeletonBox width="35%" height={34} style={{ borderRadius: 10 }} index={index + 14} />
        <SkeletonBox width="30%" height={34} style={{ borderRadius: 10 }} index={index + 15} />
      </View>
    </View>
  );
};

// Post skeleton item for profile
export const ProfilePostSkeleton = ({ index = 0 }: { index?: number }) => {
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

// Main profile skeleton component
export const ProfileSkeleton = () => {
  const postSkeletonCount = calculateProfileSkeletonCount();
  
  return (
    <View style={{ flex: 1 }}>
      {/* Profile header skeleton */}
      <ProfileHeaderSkeleton index={0} />
      
      {/* Posts skeleton */}
      <View style={{ paddingTop: 10 }}>
        {Array.from({ length: postSkeletonCount }).map((_, index) => (
          <ProfilePostSkeleton key={`post-skeleton-${index}`} index={index * 12 + 20} />
        ))}
      </View>
    </View>
  );
};

// Mini skeleton for posts area only (when switching tabs)
export const ProfilePostsMiniSkeleton = ({ count = 3 }: { count?: number }) => {
  return (
    <View style={{ paddingTop: 10 }}>
      {Array.from({ length: count }).map((_, index) => (
        <ProfilePostSkeleton key={`mini-post-skeleton-${index}`} index={index * 12} />
      ))}
    </View>
  );
};