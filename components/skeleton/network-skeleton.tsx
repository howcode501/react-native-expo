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

// Calculate how many skeleton items we need for each section
export const calculateNetworkSkeletonCount = () => {
  const itemHeight = 80; // Approximate height of each item
  const availableHeight = screenHeight - 200; // Account for headers and gaps
  const minItemsPerSection = Math.ceil(availableHeight / (itemHeight * 2)); // Split between two sections
  return Math.max(minItemsPerSection, 3); // Ensure at least 3 items per section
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
          withTiming(200, { 
            duration: 1500, 
            easing: Easing.bezier(0.4, 0.0, 0.2, 1) 
          }),
          withTiming(-200, { 
            duration: 0 
          })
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
          withTiming(1, { 
            duration: 1000, 
            easing: Easing.inOut(Easing.ease) 
          }),
          withTiming(0.7, { 
            duration: 1000, 
            easing: Easing.inOut(Easing.ease) 
          })
        ),
        -1,
        false
      )
    );
  }, [index]);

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
          backgroundColor: colors.skeletonColor,
          borderRadius: 6,
          overflow: 'hidden',
        },
        style,
        pulseStyle
      ]}
    >
      <Animated.View
        style={[
          {
            width: '100%',
            height: '100%',
            backgroundColor: colors.textColor,
            opacity: 0.1,
          },
          shimmerStyle
        ]}
      />
    </Animated.View>
  );
};

// Friend request item skeleton
const FriendRequestItemSkeleton = ({ index }: { index: number }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{ width: '100%', gap: 10 }}>
      <FlexRow
        style={{ gap: 10 }}
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <FlexRow style={{ gap: 10 }} alignItems={'center'}>
          {/* Avatar skeleton */}
          <SkeletonBox 
            width={50} 
            height={50} 
            style={{ borderRadius: 25 }}
            index={index}
          />
          <View>
            {/* Name skeleton */}
            <SkeletonBox 
              width={120} 
              height={16} 
              style={{ marginBottom: 4 }}
              index={index + 1}
            />
            {/* Message skeleton */}
            <SkeletonBox 
              width={140} 
              height={14} 
              index={index + 2}
            />
          </View>
        </FlexRow>
      </FlexRow>

      {/* Buttons skeleton */}
      <FlexRow style={{ width: '100%' }} justifyContent="space-between">
        <SkeletonBox 
          width="49%" 
          height={40} 
          style={{ borderRadius: 8 }}
          index={index + 3}
        />
        <SkeletonBox 
          width="49%" 
          height={40} 
          style={{ borderRadius: 8 }}
          index={index + 4}
        />
      </FlexRow>
    </View>
  );
};

// Suggested people item skeleton
const SuggestedPeopleItemSkeleton = ({ index }: { index: number }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{ width: '100%', gap: 10 }}>
      <FlexRow alignItems={'center'} justifyContent="space-between">
        <FlexRow style={{ gap: 10 }} alignItems={'center'}>
          {/* Avatar skeleton */}
          <SkeletonBox 
            width={50} 
            height={50} 
            style={{ borderRadius: 25 }}
            index={index}
          />
          <View>
            {/* Name skeleton */}
            <SkeletonBox 
              width={110} 
              height={18} 
              style={{ marginBottom: 4 }}
              index={index + 1}
            />
            {/* Username skeleton */}
            <SkeletonBox 
              width={80} 
              height={14} 
              index={index + 2}
            />
          </View>
        </FlexRow>
        
        {/* Add button skeleton */}
        <SkeletonBox 
          width="30%" 
          height={40} 
          style={{ borderRadius: 8 }}
          index={index + 3}
        />
      </FlexRow>
    </View>
  );
};

// Section header skeleton
const SectionHeaderSkeleton = ({ title, showCount = false, index }: { 
  title: string; 
  showCount?: boolean; 
  index: number; 
}) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <FlexRow justifyContent="space-between">
      <FlexRow style={{ gap: 5 }} alignItems="center">
        {/* Section title skeleton */}
        <SkeletonBox 
          width={title.length * 8} 
          height={14} 
          index={index}
        />
        
        {/* Count badge skeleton */}
        {showCount && (
          <SkeletonBox 
            width={30} 
            height={20} 
            style={{ borderRadius: 6 }}
            index={index + 1}
          />
        )}
      </FlexRow>

      {/* See all button skeleton */}
      <SkeletonBox 
        width={60} 
        height={14} 
        index={index + 2}
      />
    </FlexRow>
  );
};

interface NetworkSkeletonProps {
  friendRequestCount?: number;
  suggestedPeopleCount?: number;
}

export const NetworkSkeleton: React.FC<NetworkSkeletonProps> = ({ 
  friendRequestCount, 
  suggestedPeopleCount 
}) => {
  const defaultCount = calculateNetworkSkeletonCount();
  const friendRequests = friendRequestCount ?? defaultCount;
  const suggestedPeople = suggestedPeopleCount ?? defaultCount;

  return (
    <View style={{
      padding: 16,
      paddingBottom: 80,
      gap: 30,
    }}>
      {/* Friend Requests Section */}
      <View style={{ width: '100%', gap: 10 }}>
        {/* Section Header */}
        <SectionHeaderSkeleton 
          title="REQUESTS" 
          showCount={true}
          index={0}
        />

        {/* Friend Request Items */}
        {Array.from({ length: friendRequests }, (_, index) => (
          <FriendRequestItemSkeleton 
            key={`friend-request-skeleton-${index}`} 
            index={index * 5 + 10}
          />
        ))}
      </View>

      {/* Suggested People Section */}
      <View style={{
        gap: 20,
        width: '100%',
        paddingBottom: 20
      }}>
        {/* Section Header */}
        <SectionHeaderSkeleton 
          title="PEOPLE YOU MAY KNOW" 
          showCount={false}
          index={100}
        />

        {/* Suggested People Items */}
        {Array.from({ length: suggestedPeople }, (_, index) => (
          <SuggestedPeopleItemSkeleton 
            key={`suggested-people-skeleton-${index}`} 
            index={index * 4 + 110}
          />
        ))}
      </View>
    </View>
  );
};