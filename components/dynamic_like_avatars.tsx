import { SmartImageSmall } from '@/utils/imageUtils/smartImageSmall';
import React, { useEffect } from 'react';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';
import validator from 'validator';

interface DynamicLikeAvatarsProps {
  likesCount: number;
  lastLikedAvatars: string[];
  isLiked: boolean;
  myAvatar?: string;
}

const DynamicLikeAvatars: React.FC<DynamicLikeAvatarsProps> = ({
  likesCount,
  lastLikedAvatars,
  isLiked,
  myAvatar,
}) => {
  const containerWidth = useSharedValue(24);
  const firstAvatarScale = useSharedValue(1);
  const secondAvatarScale = useSharedValue(1);
  const firstAvatarOpacity = useSharedValue(1);
  const secondAvatarOpacity = useSharedValue(1);

  // Calculate display logic
  const getDisplayState = () => {
    const actualLikeCount = Math.max(0, likesCount); // Ensure non-negative
    
    if (actualLikeCount === 0) {
      return { showCount: 0, size: 16 }; // Smaller like comment icon
    } else if (actualLikeCount === 1) {
      return { showCount: 1, size: 28 }; // Bigger for single avatar
    } else {
      return { showCount: 2, size: 24 }; // Current size for 2+ avatars
    }
  };

  const displayState = getDisplayState();

  // Get avatars to display
  const getAvatarsToShow = () => {
    let avatars = [...(lastLikedAvatars || [])];
    
    if (isLiked && myAvatar) {
      // If I liked it, add my avatar
      const myAvatarIndex = avatars.indexOf(myAvatar);
      
      // Remove my avatar if it already exists to avoid duplicates
      if (myAvatarIndex > -1) {
        avatars.splice(myAvatarIndex, 1);
      }
      
      // Add my avatar at the beginning
      avatars.unshift(myAvatar);
    } else if (!isLiked && myAvatar) {
      // If I unliked it, remove my avatar
      const myAvatarIndex = avatars.indexOf(myAvatar);
      if (myAvatarIndex > -1) {
        avatars.splice(myAvatarIndex, 1);
      }
    }
    
    // Filter out empty/invalid avatars
    avatars = avatars.filter(avatar => avatar && avatar.trim() !== '');
    
    return avatars.slice(0, 2); // Only show max 2 avatars
  };

  const avatarsToShow = getAvatarsToShow();

  useEffect(() => {
    // Fast container width animation with withTiming for smoother performance
    if (displayState.showCount === 0) {
      containerWidth.value = withTiming(0, { duration: 150 });
    } else if (displayState.showCount === 1) {
      containerWidth.value = withTiming(displayState.size, { duration: 150 });
    } else {
      containerWidth.value = withTiming(displayState.size + 18, { duration: 150 }); // Space for overlapping avatars
    }

    // Fast avatar animations with withTiming for better performance
    if (displayState.showCount >= 1) {
      firstAvatarScale.value = withTiming(1, { duration: 120 });
      firstAvatarOpacity.value = withTiming(1, { duration: 120 });
    } else {
      firstAvatarScale.value = withTiming(0, { duration: 120 });
      firstAvatarOpacity.value = withTiming(0, { duration: 120 });
    }

    if (displayState.showCount >= 2) {
      secondAvatarScale.value = withTiming(1, { duration: 120 });
      secondAvatarOpacity.value = withTiming(1, { duration: 120 });
    } else {
      secondAvatarScale.value = withTiming(0, { duration: 120 });
      secondAvatarOpacity.value = withTiming(0, { duration: 120 });
    }
  }, [likesCount, isLiked, displayState.showCount, displayState.size, myAvatar]);

  const containerStyle = useAnimatedStyle(() => ({
    width: containerWidth.value,
    height: displayState.size,
    flexDirection: 'row',
    overflow: 'hidden',
  }));

  const firstAvatarStyle = useAnimatedStyle(() => ({
    width: displayState.size,
    height: displayState.size,
    transform: [{ scale: firstAvatarScale.value }],
    opacity: firstAvatarOpacity.value,
    overflow: 'hidden',
  }));

  const secondAvatarStyle = useAnimatedStyle(() => ({
    width: displayState.size,
    height: displayState.size,
    marginLeft: displayState.showCount === 2 ? -6 : 0,
    transform: [{ scale: secondAvatarScale.value }],
    opacity: secondAvatarOpacity.value,
    overflow: 'hidden',
  }));

  if (displayState.showCount === 0) {
    return <Animated.View style={containerStyle} />;
  }

  return (
    <Animated.View style={containerStyle}>
      {avatarsToShow[0] && (
        <Animated.View style={firstAvatarStyle}>
          {validator.isURL(avatarsToShow[0]) ? (
            <SmartImageSmall
              imgKey={avatarsToShow[0]}
              width={displayState.size}
              height={displayState.size}
              // borderRadius={displayState.size / 2}
              // resizeMode="cover"
              // onLoad={() => {}}
              // onError={() => {}}
              // style={{
              //   width: displayState.size,
              //   height: displayState.size,
              // }}
            />
          ) : (
            <Animated.Image
              source={{ uri: avatarsToShow[0] }}
              style={{
                width: displayState.size,
                height: displayState.size,
                borderRadius: displayState.size / 2,
              }}
            />
          )}
        </Animated.View>
      )}
      {avatarsToShow[1] && displayState.showCount === 2 && (
        <Animated.View style={secondAvatarStyle}>
          {validator.isURL(avatarsToShow[1]) ? (
            <SmartImageSmall
              imgKey={avatarsToShow[1]}
              width={displayState.size}
              height={displayState.size}
              // borderRadius={displayState.size / 2}
              // resizeMode="cover"
              // style={{
              //   width: displayState.size,
              //   height: displayState.size,
              // }}
            />
          ) : (
            <Animated.Image
              source={{ uri: avatarsToShow[1] }}
              style={{
                width: displayState.size,
                height: displayState.size,
                borderRadius: displayState.size / 2,
              }}
            />
          )}
        </Animated.View>
      )}
    </Animated.View>
  );
};

export default DynamicLikeAvatars;
