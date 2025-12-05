// components/SuccessCheckmarkWithShine.tsx
import CheckmarkFilled from '@/assets/svg/checkmark_filled';
import Shine from '@/assets/svg/shine';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';

type Props = {
  size?: number; // optional scale of the checkmark
};

const SuccessCheckmarkAnimated = ({ size = 1 }: Props) => {
  const checkmarkAnim = useRef(new Animated.Value(0)).current;
  const [particles, setParticles] = useState<any[]>([]);
  const colorScheme = useColorScheme() ?? 'dark'

  const startCheckmarkAnimation = useCallback(() => {
    Animated.spring(checkmarkAnim, {
      toValue: 1,
      tension: 10,
      friction: 6,
      useNativeDriver: true,
    }).start();
  
    setTimeout(() => {
      triggerParticles();
    }, 400); // trigger particles earlier than animation end
  }, [checkmarkAnim]);
  

  const triggerParticles = () => {
    const numShines = 18;
    const newParticles = Array(numShines).fill(0).map((_, index) => {
      const anim = new Animated.Value(0);
      const angle = (index * (360 / numShines)) + (Math.random() * 20 - 10);
      const radius = 150;
      const targetX = radius * Math.cos(angle * Math.PI / 180);
      const targetY = radius * Math.sin(angle * Math.PI / 180);
      const initialDelay = 10 + Math.random() * 10;

      return {
        anim,
        x: 0,
        y: 0,
        targetX,
        targetY,
        rotation: Math.random() * 360,
        size: Math.random() * (36 - 8) + 8,
        initialDelay
      };
    });

    setParticles(newParticles);

    setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    }, 300);

    newParticles.forEach(p => {
      Animated.sequence([
        Animated.delay(p.initialDelay),
        Animated.timing(p.anim, {
          toValue: 1,
          duration: 1420 + Math.random() * 709,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        })
      ]).start();
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      startCheckmarkAnimation();
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [startCheckmarkAnimation]);

  return (
    <View style={{ width: 100 * size, height: 100 * size, alignItems: 'center', justifyContent: 'center' }}>
      {/* Shine particles */}
      <View style={{ position: 'absolute', width: '100%', height: '100%', zIndex: 1 }}>
        {particles.map((particle, index) => (
          <Animated.View
            key={index}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: [
                {
                  translateX: particle.anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [particle.x - particle.size / 2, particle.targetX - particle.size / 2]
                  })
                },
                {
                  translateY: particle.anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [particle.y - particle.size / 2, particle.targetY - particle.size / 2]
                  })
                },
                {
                  rotate: particle.anim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [`${particle.rotation}deg`, `${particle.rotation + 360}deg`]
                  })
                }
              ],
              opacity: particle.anim.interpolate({
                inputRange: [0, 0.2, 0.8, 1],
                outputRange: [0, 1, 1, 0]
              })
            }}
          >
            <Shine
              color={Colors[colorScheme].redColor}
              width={particle.size}
              height={particle.size}
              opacity={1}
            />
          </Animated.View>
        ))}
      </View>

      {/* Animated Checkmark */}
      <Animated.View
        style={{
          zIndex: 5,
          opacity: checkmarkAnim,
          transform: [
            {
              scale: checkmarkAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.5, 1]
              })
            }
          ]
        }}
      >
        <CheckmarkFilled />
      </Animated.View>
    </View>
  );
};

export default SuccessCheckmarkAnimated;
