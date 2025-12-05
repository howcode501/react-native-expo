import React, { memo, useEffect, useMemo, useState } from "react";
import { Platform, View } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";

interface AnimatedDeleteWrapperProps {
  children: React.ReactNode;
  isDeleted: boolean;
  onAnimationComplete?: () => void;
  animationDuration?: number;
}

// CRITICAL PERFORMANCE FIX: Reduce particles drastically for Android
// Android struggles with many animated views - use 15 instead of 60
const PARTICLE_COUNT = Platform.OS === 'android' ? 12 : 20;

// Individual dust particle component - MEMOIZED to prevent re-renders
const DustParticle = memo<{
  delay: number;
  angle: number;
  distance: number;
  startX: number;
  startY: number;
  isAnimating: boolean;
}>(({ delay, angle, distance, startX, startY, isAnimating }) => {
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(startX);
  const translateY = useSharedValue(startY);
  const scale = useSharedValue(0.2);
  const rotate = useSharedValue(0);

  useEffect(() => {
    if (isAnimating) {
      'worklet'; // Mark as worklet for UI thread execution
      
      // Simplified animation - runs on UI thread for better performance
      opacity.value = withDelay(
        delay,
        withSequence(
          withTiming(0.8, { duration: 100, easing: Easing.out(Easing.quad) }),
          withTiming(0, { duration: 600, easing: Easing.in(Easing.cubic) }),
        ),
      );

      translateX.value = withDelay(
        delay,
        withTiming(startX + Math.cos(angle) * distance, {
          duration: 700,
          easing: Easing.out(Easing.cubic),
        }),
      );

      translateY.value = withDelay(
        delay,
        withTiming(startY + Math.sin(angle) * distance * 0.5, {
          duration: 700,
          easing: Easing.out(Easing.cubic),
        }),
      );

      scale.value = withDelay(
        delay,
        withTiming(0.4, {
          duration: 300,
          easing: Easing.out(Easing.quad),
        }),
      );

      rotate.value = withDelay(
        delay,
        withTiming(30, {
          duration: 700,
          easing: Easing.out(Easing.cubic),
        }),
      );
    }
  }, [isAnimating, delay, angle, distance, startX, startY]);

  // WORKLET: Run on UI thread for better performance
  const animatedStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      position: "absolute",
      width: 3,
      height: 3,
      backgroundColor: `rgba(180, 160, 140, 0.6)`,
      borderRadius: 1.5,
      top: 0,
      left: 0,
      opacity: opacity.value,
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
        { scale: scale.value },
        { rotate: `${rotate.value}deg` },
      ],
    };
  });

  return <Animated.View style={animatedStyle} />;
});

export const AnimatedDeleteWrapper: React.FC<AnimatedDeleteWrapperProps> = memo(({
  children,
  isDeleted,
  onAnimationComplete,
  animationDuration = 600, // Reduced from 800ms for snappier feel
}) => {
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);
  const height = useSharedValue(-1);
  const progress = useSharedValue(0);

  const [isAnimating, setIsAnimating] = useState(false);

  // CRITICAL PERFORMANCE FIX: Memoize particle data and reduce count
  const particleData = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        delay: i * 15 + animationDuration * 0.1,
        angle: (i / PARTICLE_COUNT) * Math.PI * 2,
        distance: 15 + Math.random() * 25,
        startX: (Math.random() - 0.5) * 200,
        startY: (Math.random() - 0.5) * 150,
      })),
    [animationDuration],
  );

  const startMagicalDisappearAnimation = () => {
    'worklet'; // WORKLET: Run on UI thread
    setIsAnimating(true);

    // Simplified animation sequence - all on UI thread
    progress.value = withTiming(
      1,
      {
        duration: animationDuration,
        easing: Easing.inOut(Easing.cubic),
      },
      (finished) => {
        if (finished && onAnimationComplete) {
          runOnJS(onAnimationComplete)();
        }
      },
    );

    // Reduced scale animation complexity
    scale.value = withSequence(
      withTiming(1.01, {
        duration: animationDuration * 0.15,
        easing: Easing.out(Easing.quad),
      }),
      withTiming(0, {
        duration: animationDuration * 0.85,
        easing: Easing.in(Easing.cubic),
      }),
    );

    // Minimal rotation for better performance
    rotation.value = withTiming(1, {
      duration: animationDuration * 0.3,
      easing: Easing.out(Easing.quad),
    });

    // Simple fade
    opacity.value = withDelay(
      animationDuration * 0.15,
      withTiming(0, {
        duration: animationDuration * 0.7,
        easing: Easing.in(Easing.cubic),
      }),
    );

    // Height collapse
    height.value = withDelay(
      animationDuration * 0.5,
      withTiming(0, {
        duration: animationDuration * 0.5,
        easing: Easing.inOut(Easing.cubic),
      }),
    );
  };

  useEffect(() => {
    if (isDeleted && !isAnimating) {
      startMagicalDisappearAnimation();
    }
  }, [isDeleted, isAnimating]);

  // WORKLET: Animated style runs on UI thread
  const animatedContainerStyle = useAnimatedStyle(() => {
    'worklet';
    return {
      opacity: opacity.value,
      transform: [{ scale: scale.value }, { rotate: `${rotation.value}deg` }],
      height: height.value === -1 ? undefined : height.value,
      overflow: "hidden",
    };
  });

  return (
    <View style={{ position: "relative", overflow: "hidden" }}>
      <Animated.View style={animatedContainerStyle}>{children}</Animated.View>

      {/* PERFORMANCE: Only render particles on Android if absolutely necessary */}
      {isAnimating && Platform.OS === 'ios' &&
        particleData.map((particle, index) => (
          <DustParticle
            key={`dust-${index}`}
            delay={particle.delay}
            angle={particle.angle}
            distance={particle.distance}
            startX={particle.startX}
            startY={particle.startY}
            isAnimating={isAnimating}
          />
        ))}
      
      {/* Simplified particles for Android */}
      {isAnimating && Platform.OS === 'android' &&
        particleData.slice(0, 8).map((particle, index) => (
          <DustParticle
            key={`dust-${index}`}
            delay={particle.delay}
            angle={particle.angle}
            distance={particle.distance}
            startX={particle.startX}
            startY={particle.startY}
            isAnimating={isAnimating}
          />
        ))}
    </View>
  );
});

export default AnimatedDeleteWrapper;
