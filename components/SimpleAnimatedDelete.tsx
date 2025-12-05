import React, { useEffect } from 'react';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

interface SimpleAnimatedDeleteProps {
  children: React.ReactNode;
  isDeleted: boolean;
  onAnimationComplete?: () => void;
}

export const SimpleAnimatedDelete: React.FC<SimpleAnimatedDeleteProps> = ({
  children,
  isDeleted,
  onAnimationComplete,
}) => {
  const opacity = useSharedValue(1);
  const translateX = useSharedValue(0);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { scale: scale.value },
    ],
  }));

  useEffect(() => {
    if (isDeleted) {
      scale.value = withSequence(
        withTiming(1.1, { duration: 100 }),
        withTiming(0.9, { duration: 100 }),
        withTiming(1, { duration: 100 })
      );
      
      translateX.value = withTiming(300, { duration: 500 });
      opacity.value = withTiming(0, { duration: 500 }, (finished) => {
        if (finished && onAnimationComplete) {
          runOnJS(onAnimationComplete)();
        }
      });
    }
  }, [isDeleted]);

  return (
    <Animated.View style={animatedStyle}>
      {children}
    </Animated.View>
  );
};

export default SimpleAnimatedDelete;
