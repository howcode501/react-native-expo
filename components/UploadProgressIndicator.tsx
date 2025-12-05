import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

const AnimatedSvg = Animated.createAnimatedComponent(Svg);

interface UploadProgressIndicatorProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  showPercentage?: boolean;
  isUploading?: boolean;
}

export const UploadProgressIndicator: React.FC<UploadProgressIndicatorProps> = ({
  progress,
  size = 60,
  strokeWidth = 4,
  showPercentage = true,
  isUploading = false,
}) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const spinValue = useRef(new Animated.Value(0)).current;
  
  // Debug logging
  useEffect(() => {
  }, [isUploading, progress]);
  
  // Continuous spinning animation when uploading
  useEffect(() => {
    if (isUploading) {
      spinValue.setValue(0);
      const animation = Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        { iterations: -1 }
      );
      animation.start();
      
      return () => {
        animation.stop();
      };
    } else {
      spinValue.setValue(0);
    }
  }, [isUploading, spinValue]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });
  
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <AnimatedSvg 
        width={size} 
        height={size} 
        style={[
          styles.svg,
          isUploading && {
            transform: [{ rotate: spin }]
          }
        ]}
      >
        {/* Background circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={Colors[colorScheme].secondaryTextColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          opacity={0.3}
        />
        
        {/* Progress circle or spinning circle */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={Colors[colorScheme].buttonBackgroundColor}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={isUploading ? `${circumference * 0.25} ${circumference * 0.75}` : strokeDasharray}
          strokeDashoffset={isUploading ? 0 : strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </AnimatedSvg>
      
      {showPercentage && !isUploading && (
        <View style={styles.textContainer}>
          <Text style={[styles.percentageText, { color: Colors[colorScheme].textColor }]}>
            {Math.round(progress)}%
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  textContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  percentageText: {
    fontSize: 12,
    fontWeight: '600',
  },
});