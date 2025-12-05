import CheckmarkFilled from '@/assets/svg/checkmark_filled';
import Shine from '@/assets/svg/shine';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useNavigation, useRouter } from 'expo-router';
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Easing, SafeAreaView, ScrollView, View } from 'react-native';

type ColorScheme = 'light' | 'dark';

const ShineEffect = ({
  colorScheme,
  onAnimationStart,
}: {
  colorScheme: ColorScheme;
  onAnimationStart: () => void;
}) => {
  const router = useRouter();
  const t = useTranslation();
  const [particles, setParticles] = useState<
    {
      anim: Animated.Value;
      x: number;
      y: number;
      targetX: number;
      targetY: number;
      rotation: number;
      size: number;
      initialDelay: number;
    }[]
  >([]);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const navigation = useNavigation();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, []);

  const startAnimations = useCallback(() => {
    onAnimationStart();

    const numShines = 18;
    const newParticles = Array(numShines)
      .fill(0)
      .map((_, index) => {
        const anim = new Animated.Value(0);
        // Calculate angle for even distribution (360 degrees / number of particles)
        const angle = index * (360 / numShines) + (Math.random() * 20 - 10); // Add small random variation
        // All particles start from center (0,0) and spread out
        const x = 0;
        const y = 0;
        // Target radius for spreading
        const targetRadius = 150;
        const targetX = targetRadius * Math.cos((angle * Math.PI) / 180);
        const targetY = targetRadius * Math.sin((angle * Math.PI) / 180);
        // Add base delay to ensure shines start after checkmark
        const baseDelay = 200;
        // Small random delay for more natural effect
        const randomDelay = Math.random() * 266;
        const initialDelay = baseDelay + randomDelay;
        return {
          anim,
          x,
          y,
          targetX,
          targetY,
          rotation: Math.random() * 360,
          size: Math.random() * (36 - 8) + 8,
          initialDelay,
        };
      });

    setParticles(newParticles);

    // Trigger haptic feedback 300ms after shines start appearing
    setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
    }, 400); // 200ms base delay + 300ms

    const animations = newParticles.map((particle) =>
      Animated.sequence([
        Animated.delay(particle.initialDelay),
        Animated.timing(particle.anim, {
          toValue: 1,
          duration: 1419 + Math.random() * 709,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    );

    // Start all animations
    animations.forEach((anim) => anim.start());

    // Navigate after the longest possible animation duration
    const maxDuration = 1777;
    const maxDelay = 355;
    setTimeout(
      () => {
        router.push("/(main)/(profile)/(settings)");
      },
      maxDuration + maxDelay + 200,
    ); // Add base delay to navigation timing

    return () => {
      animations.forEach((anim) => anim.stop());
    };
  }, [router, onAnimationStart]);

  // Start animation after navigation completes
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        setShouldAnimate(true);
      }, 400); // 300 * 1.33

      return () => {
        clearTimeout(timer);
        setShouldAnimate(false);
      };
    }, []),
  );

  // Start animations when shouldAnimate becomes true
  useEffect(() => {
    if (shouldAnimate) {
      return startAnimations();
    }
  }, [shouldAnimate, startAnimations]);

  return (
    <View
      style={{ position: 'absolute', width: '100%', height: '100%', zIndex: 1 }}
    >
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
                  outputRange: [
                    particle.x - particle.size / 2,
                    particle.targetX - particle.size / 2,
                  ],
                }),
              },
              {
                translateY: particle.anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [
                    particle.y - particle.size / 2,
                    particle.targetY - particle.size / 2,
                  ],
                }),
              },
              {
                rotate: particle.anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [
                    `${particle.rotation}deg`,
                    `${particle.rotation + 360}deg`,
                  ],
                }),
              },
            ],
            opacity: particle.anim.interpolate({
              inputRange: [0, 0.2, 0.8, 1],
              outputRange: [0, 1, 1, 0],
            }),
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
  );
};

export default function ReportProblemSuccess() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const checkmarkAnim = useRef(new Animated.Value(0)).current;

  const startCheckmarkAnimation = useCallback(() => {
    Animated.spring(checkmarkAnim, {
      toValue: 1,
      tension: 37.5, // 50 * 0.75
      friction: 9.3, // 7 * 1.33
      useNativeDriver: true,
    }).start();
  }, [checkmarkAnim]);

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: Colors[colorScheme].backgroundColor }}
    >
      <View
        style={{
          backgroundColor: Colors[colorScheme].backgroundColor,
          flex: 1,
        }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexGrow: 1,
            paddingVertical: 12,
            paddingHorizontal: 16,
          }}
        >
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              gap: 30,
              flex: 1,
              justifyContent: 'center',
            }}
          >
            <View
              style={{
                position: 'relative',
                width: '100%',
                height: 100,
                alignItems: 'center',
                gap: 30,
              }}
            >
              <ShineEffect
                colorScheme={colorScheme}
                onAnimationStart={startCheckmarkAnimation}
              />
              <Animated.View
                style={{
                  position: 'relative',
                  zIndex: 5,
                  opacity: checkmarkAnim,
                  transform: [
                    {
                      scale: checkmarkAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.5, 1],
                      }),
                    },
                  ],
                }}
              >
                <CheckmarkFilled />
              </Animated.View>
              <Animated.Text
                style={{
                  color: Colors[colorScheme].textColor,
                  width: '70%',
                  textAlign: 'center',
                  fontWeight: 400,
                  fontSize: 18,
                  lineHeight: 26,
                  letterSpacing: 0.5,
                  opacity: checkmarkAnim,
                  transform: [
                    {
                      translateY: checkmarkAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    },
                  ],
                }}
              >
                {t('settings.report_problem.success')}
              </Animated.Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
