import ImageButton from '@/components/image_button';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Easing, SafeAreaView, ScrollView, View } from 'react-native';

const universities = [
  {
    id: '1',
    label: 'RAU',
    image: require('@/assets/images/universities/rau.png'),
    email_format: '/^[a-zA-Z0-9._%+-]+@student\.rau\.am$/',
  },
  {
    id: '2',
    label: 'BSU',
    image: require('@/assets/images/universities/bsu.png'),
    email_format: '/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/',
  },
  {
    id: '3',
    label: 'Yerevan State University',
    image: require('@/assets/images/universities/ysu.png'),
    email_format: '/^[a-zA-Z0-9._%+-]+@edu\.ysu\.am$/',
  },
];

export default function SelectUniversity() {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();

  const animatedValues = useRef(
    universities.map(() => new Animated.Value(1)),
  ).current;

  useEffect(() => {
    animatedValues.forEach((anim) => anim.setValue(0));

    Animated.stagger(
      120,
      animatedValues.map((anim) =>
        Animated.timing(anim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
          easing: Easing.out(Easing.exp),
        }),
      ),
    ).start();
  }, [animatedValues]);

  const handleUniversityChange = (university: any) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push({
      pathname: '/(registration)/register_email_address',
      params: {
        university: JSON.stringify(university),
      },
    });
  };

  return (
    <SafeAreaView
      style={{ backgroundColor: Colors[colorScheme].backgroundColor, flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 12,
          minHeight: '100%',
          gap: 12,
          alignItems: 'center',
          justifyContent: 'center',
          maxWidth: 768,
          marginHorizontal: 'auto',
          width: '100%',
        }}
        style={{
          backgroundColor: Colors[colorScheme].backgroundColor,
          flex: 1,
        }}
      >
        <View
          style={{
            width: '100%',
            gap: 12,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {universities.slice(0, 2).map((uni, idx) => (
            <Animated.View
              key={uni.id}
              style={{
                width: '49%',
                height: 200,
                opacity: animatedValues[idx],
                transform: [
                  {
                    translateY: animatedValues[idx].interpolate({
                      inputRange: [0, 1],
                      outputRange: [40, 0],
                    }),
                  },
                ],
              }}
            >
              <ImageButton
                labelStyle={{
                  fontSize: 20,
                  fontWeight: '600',
                  textAlign: 'center',
                  color: 'white',
                }}
                style={{ flexGrow: 1, height: 200 }}
                image={uni.image}
                label={t(uni.label)}
                onPress={() => handleUniversityChange(uni)}
              />
            </Animated.View>
          ))}
        </View>
        <Animated.View
          style={{
            width: '100%',
            height: 200,
            opacity: animatedValues[2],
            transform: [
              {
                translateY: animatedValues[2].interpolate({
                  inputRange: [0, 1],
                  outputRange: [40, 0],
                }),
              },
            ],
          }}
        >
          <ImageButton
            labelStyle={{
              fontSize: 20,
              fontWeight: '600',
              textAlign: 'center',
              color: 'white',
            }}
            style={{ width: '100%', height: 200 }}
            image={universities[2].image}
            label={t(universities[2].label)}
            onPress={() => handleUniversityChange(universities[2])}
          />
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
