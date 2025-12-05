import { useColorScheme } from '@/hooks/useColorScheme';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface UploadProgressCircleProps {
  progress: number; // 0-100
  status: 'idle' | 'uploading' | 'processing' | 'error' | 'done';
  onCancel: () => void;
  onRetry?: () => void;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const UploadProgressCircle: React.FC<UploadProgressCircleProps> = ({
  progress,
  status,
  onCancel,
  onRetry,
  size = 96,
  strokeWidth = 6,
}) => {
  const colorScheme = useColorScheme() ?? 'dark';
  
  // Animation values
  const progressAnim = useRef(new Animated.Value(10)).current; // Start at 10%
  const rotationAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const checkmarkScaleAnim = useRef(new Animated.Value(0)).current;
  const lastProgressRef = useRef(10); // Track last progress value
  
  // Don't render if idle
  if (status === 'idle') {
    return null;
  }

  // Colors
  const trackColor = 'rgba(255, 255, 255, 0.2)';
  const progressColor = status === 'error' ? '#ff4d4f' : 'white';
  const errorColor = '#ff4d4f';

  // Circle geometry
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Calculate stroke dash offset for progress
  // Ensure minimum 10% progress is shown
  const clampedProgress = Math.min(Math.max(progress, 10), 100);

  // Update progress animation smoothly
  useEffect(() => {
    if (status === 'uploading') {
      const targetProgress = Math.max(clampedProgress, 10); // Minimum 10%
      Animated.timing(progressAnim, {
        toValue: targetProgress,
        duration: 200,
        useNativeDriver: false,
      }).start();
      lastProgressRef.current = targetProgress;
    } else if (status === 'processing') {
      // During processing, keep the last upload progress (don't reset)
      // If it's less than 10%, set to 10%
      const processingProgress = Math.max(lastProgressRef.current, 10);
      progressAnim.setValue(processingProgress);
    }
  }, [clampedProgress, status, progressAnim]);

  // Continuous rotation animation for uploading and processing
  useEffect(() => {
    if (status === 'uploading' || status === 'processing') {
      rotationAnim.setValue(0);
      Animated.loop(
        Animated.timing(rotationAnim, {
          toValue: 1,
          duration: status === 'uploading' ? 2000 : 1200,
          useNativeDriver: true,
          easing: (t) => t, // Linear easing
        })
      ).start();
    } else {
      rotationAnim.stopAnimation();
    }
  }, [status, rotationAnim]);

  // Done animation: checkmark + fade out
  useEffect(() => {
    if (status === 'done') {
      // First show checkmark
      Animated.spring(checkmarkScaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();

      // Then fade out entire overlay
      setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }).start();
      }, 800);
    } else {
      checkmarkScaleAnim.setValue(0);
      fadeAnim.setValue(1);
    }
  }, [status, checkmarkScaleAnim, fadeAnim]);

  // For processing state - indeterminate arc
  const rotation = rotationAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // For uploading - smooth progress arc length based on animated value
  // Starts at 10% and grows to 100%
  const animatedProgressOffset = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  // Calculate X button position on the circle
  // Use the animated progress value for position
  const getXButtonPosition = () => {
    // For both uploading and processing, use the current progress
    let progressForPosition = status === 'processing' ? lastProgressRef.current : clampedProgress;
    progressForPosition = Math.max(progressForPosition, 10); // Minimum 10%
    const angle = (progressForPosition / 100) * 360;
    const angleInRadians = ((angle - 90) * Math.PI) / 180; // -90 to start at top
    return {
      x: center + radius * Math.cos(angleInRadians),
      y: center + radius * Math.sin(angleInRadians),
    };
  };

  const xButtonPos = getXButtonPosition();

  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          opacity: fadeAnim,
          width: size,
          height: size,
        },
      ]}
    >
      {/* Continuously rotating wrapper for uploading state */}
      <Animated.View
        style={{
          width: size,
          height: size,
          transform: status === 'uploading' || status === 'processing' ? [{ rotate: rotation }] : [],
        }}
      >
        <Svg width={size} height={size} style={styles.svg}>
          {/* Background track */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={trackColor}
            strokeWidth={strokeWidth}
            fill="none"
          />

          {/* Single progress ring for both uploading and processing */}
          {(status === 'uploading' || status === 'processing') && (
            <AnimatedCircle
              cx={center}
              cy={center}
              r={radius}
              stroke={progressColor}
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={animatedProgressOffset}
              strokeLinecap="round"
              rotation="-90"
              origin={`${center}, ${center}`}
            />
          )}

          {/* Error state */}
          {status === 'error' && (
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke={errorColor}
              strokeWidth={strokeWidth}
              fill="none"
            />
          )}

          {/* Done state - full circle */}
          {status === 'done' && (
            <Circle
              cx={center}
              cy={center}
              r={radius}
              stroke={progressColor}
              strokeWidth={strokeWidth}
              fill="none"
            />
          )}
        </Svg>

        {/* X button positioned on the circle arc while spinning */}
        {(status === 'uploading' || status === 'processing') && (
          <TouchableOpacity
            onPress={onCancel}
            style={[
              styles.xButtonOnCircle,
              {
                left: xButtonPos.x - (size * 0.12) / 2,
                top: xButtonPos.y - (size * 0.12) / 2,
              },
            ]}
            accessibilityLabel="Cancel upload"
            accessibilityRole="button"
          >
            {/* X icon without background - just the white X */}
            <Svg width={size * 0.08} height={size * 0.08} viewBox="0 0 24 24">
              <Path
                d="M18 6L6 18M6 6l12 12"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </Svg>
          </TouchableOpacity>
        )}
      </Animated.View>

      {/* Center content - non-rotating */}
      <View style={styles.centerContent}>
        {/* Error - retry button */}
        {status === 'error' && (
          <TouchableOpacity
            onPress={onRetry || onCancel}
            style={styles.centerButton}
            accessibilityLabel="Retry upload"
            accessibilityRole="button"
          >
            <Svg width={size * 0.3} height={size * 0.3} viewBox="0 0 24 24">
              <Path
                d="M4 12a8 8 0 018-8V2.5L16 6l-4 3.5V7a6 6 0 100 10"
                stroke={errorColor}
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
            </Svg>
          </TouchableOpacity>
        )}

        {/* Done - checkmark */}
        {status === 'done' && (
          <Animated.View
            style={[
              styles.centerButton,
              {
                transform: [{ scale: checkmarkScaleAnim }],
              },
            ]}
          >
            <Svg width={size * 0.4} height={size * 0.4} viewBox="0 0 24 24">
              <Path
                d="M5 13l4 4L19 7"
                stroke="white"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Animated.View>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  svg: {
    position: 'absolute',
  },
  centerContent: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  centerButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  xButtonOnCircle: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  xButtonBackground: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
