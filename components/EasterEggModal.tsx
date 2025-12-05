/**
 * EasterEggModal - Reusable component for displaying Easter egg GIFs
 * 
 * Usage:
 * 1. Add new gif to assets/images/gifs/
 * 2. Add config to easterEggConfigs object below
 * 3. Use hasEasterEgg(name) to check if name has easter egg
 * 4. Show modal with <EasterEggModal visible={true} easterEggName="lucifer" onClose={...} />
 * 
 * Features:
 * - Full screen modal (70% height)
 * - Swipe down to dismiss
 * - Tap outside to close
 * - Loading state with spinner
 * - Smooth animations
 * - Auto-playing looped GIFs
 */

import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Modal,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface EasterEggModalProps {
  visible: boolean;
  onClose: () => void;
  easterEggName: string;
}

// Easter egg configurations - add new gif images here
const easterEggConfigs = {
  cheops: {
    image: require('@/assets/images/gifs/cheops.gif'),
    title: 'Cheops Easter Egg',
  },
  copperfield: {
    image: require('@/assets/images/gifs/copperfield.gif'),
    title: 'Copperfield Easter Egg',
  },
  elon: {
    image: require('@/assets/images/gifs/elon.gif'),
    title: 'Elon Easter Egg',
  },
  freyja: {
    image: require('@/assets/images/gifs/freyja.gif'),
    title: 'Freyja Easter Egg',
  },
  glossy: {
    image: require('@/assets/images/gifs/glossy.gif'),
    title: 'Glossy Easter Egg',
  },
  halo: {
    image: require('@/assets/images/gifs/halo.gif'),
    title: 'Halo Easter Egg',
  },
  hayuhi: {
    image: require('@/assets/images/gifs/hayuhi.gif'),
    title: 'Hayuhi Easter Egg',
  },
  heru: {
    image: require('@/assets/images/gifs/heru.gif'),
    title: 'Heru Easter Egg',
  },
  hunga: {
    image: require('@/assets/images/gifs/hunga.gif'),
    title: 'Hunga Easter Egg',
  },
  jack: {
    image: require('@/assets/images/gifs/jack.gif'),
    title: 'Jack Easter Egg',
  },
  julie: {
    image: require('@/assets/images/gifs/julie.gif'),
    title: 'Julie Easter Egg',
  },
  kambat: {
    image: require('@/assets/images/gifs/kambat.gif'),
    title: 'Kambat Easter Egg',
  },
  kratos: {
    image: require('@/assets/images/gifs/kratos.gif'),
    title: 'Kratos Easter Egg',
  },
  liparitich: {
    image: require('@/assets/images/gifs/liparitich.gif'),
    title: 'Liparitich Easter Egg',
  },
  lucifer: {
    image: require('@/assets/images/gifs/lucifer.gif'),
    title: 'Lucifer Easter Egg',
  },
  meymun: {
    image: require('@/assets/images/gifs/meymun.gif'),
    title: 'Meymun Easter Egg',
  },
  moom: {
    image: require('@/assets/images/gifs/moom.gif'),
    title: 'Moon Easter Egg',
  },
  nosferatu: {
    image: require('@/assets/images/gifs/nosferatu.gif'),
    title: 'Nosferatu Easter Egg',
  },
  shao: {
    image: require('@/assets/images/gifs/shao.gif'),
    title: 'Shao Easter Egg',
  },
  tenpenny: {
    image: require('@/assets/images/gifs/tenpenny.gif'),
    title: 'Tenpenny Easter Egg',
  },
  titiz: {
    image: require('@/assets/images/gifs/titiz.gif'),
    title: 'Titiz Easter Egg',
  },
  valkyry: {
    image: require('@/assets/images/gifs/valkyry.gif'),
    title: 'Valkyry Easter Egg',
  },
  west: {
    image: require('@/assets/images/gifs/west.gif'),
    title: 'West Easter Egg',
  },
  zerathul: {
    image: require('@/assets/images/gifs/zerathul.gif'),
    title: 'Zerathul Easter Egg',
  },
  zitagita: {
    image: require('@/assets/images/gifs/zitagita.gif'),
    title: 'Zitagita Easter Egg',
  },
};

type EasterEggName = keyof typeof easterEggConfigs;

// Simple GIF image component
const EasterEggImageView: React.FC<{
  imageSource: any;
  onImageLoaded: (loaded: boolean) => void;
}> = ({ imageSource, onImageLoaded }) => {
  return (
    <Image
      source={imageSource}
      style={{
        width: '100%',
        height: '90%',
        borderRadius: 10,
      }}
      contentFit="cover"
      onLoad={() => onImageLoaded(true)}
      onError={() => onImageLoaded(false)}
      cachePolicy="memory-disk"
    />
  );
};

export const EasterEggModal: React.FC<EasterEggModalProps> = ({
  visible,
  onClose,
  easterEggName,
}) => {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const [imageLoaded, setImageLoaded] = useState(false);

  // Animation values for modal
  const modalOpacity = useSharedValue(0);
  const modalTranslateY = useSharedValue(1000);

  // Get the easter egg config
  const easterEggConfig = easterEggConfigs[easterEggName.toLowerCase() as EasterEggName];

  // Function to close modal with animation
  const closeModal = () => {
    modalOpacity.value = withTiming(0, { duration: 200 });
    modalTranslateY.value = withTiming(1000, { duration: 200 }, () => {
      runOnJS(onClose)();
      runOnJS(setImageLoaded)(false); // Reset loading state
    });
  };

  // Pan gesture handler for swipe to dismiss
  const panGesture = Gesture.Pan()
    .onStart(() => {
      // Optional: Add haptic feedback here
    })
    .onUpdate((event) => {
      if (event.translationY > 0) {
        modalTranslateY.value = event.translationY;
        modalOpacity.value = Math.max(0.3, 1 - event.translationY / 500);
      }
    })
    .onEnd((event) => {
      if (event.translationY > 150 || event.velocityY > 500) {
        // Close modal
        modalOpacity.value = withTiming(0, { duration: 200 });
        modalTranslateY.value = withTiming(1000, { duration: 200 }, () => {
          runOnJS(onClose)();
          runOnJS(setImageLoaded)(false); // Reset loading state
        });
      } else {
        // Snap back to original position
        modalTranslateY.value = withSpring(0, { damping: 20, stiffness: 90 });
        modalOpacity.value = withTiming(1, { duration: 200 });
      }
    });

  // Animated styles for modal
  const modalAnimatedStyle = useAnimatedStyle(() => ({
    opacity: modalOpacity.value,
    transform: [{ translateY: modalTranslateY.value }],
  }));

  // Animation when modal becomes visible
  React.useEffect(() => {
    if (visible) {
      setImageLoaded(false); // Reset loading state
      modalOpacity.value = withTiming(1, { duration: 300 });
      modalTranslateY.value = withSpring(0, { damping: 20, stiffness: 90 });
    }
  }, [visible, easterEggName]); // Reset when same image is opened again

  // If no config found, don't show modal
  if (!easterEggConfig) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={closeModal}
    >
      <Animated.View
        style={[
          {
            flex: 1,
            backgroundColor: Colors[colorScheme].modalOverlayColor,
          },
          modalAnimatedStyle,
        ]}
      >
        {/* Background touchable to close */}
        <TouchableOpacity
          style={{ flex: 1 }}
          activeOpacity={1}
          onPress={closeModal}
        >
          {/* Content container - 65-70% of screen */}
          <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
            <TouchableOpacity
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                height: '70%', // 70% of screen height
              }}
            >
              <GestureDetector gesture={panGesture}>
                <Animated.View style={{
                  width: '100%',
                  height: '100%',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  {!imageLoaded && (
                    <View style={{
                      position: 'absolute',
                      zIndex: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                      width: '100%',
                      height: '100%',
                    }}>
                      <ActivityIndicator 
                        size="large" 
                        color={Colors[colorScheme].textColor} 
                      />
                      <Text style={{
                        color: Colors[colorScheme].textColor,
                        marginTop: 10,
                        fontSize: 16,
                      }}>
                        {t('loading')}
                      </Text>
                    </View>
                  )}
                  <View style={{
                    opacity: imageLoaded ? 1 : 0,
                    width: '100%',
                    height: '90%',
                  }}>
                    <EasterEggImageView
                      key={`${easterEggName}`} // Force remount when easter egg changes
                      imageSource={easterEggConfig.image}
                      onImageLoaded={setImageLoaded}
                    />
                  </View>
                </Animated.View>
              </GestureDetector>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

// Helper function to check if a name has an easter egg
export const hasEasterEgg = (name: string): boolean => {
  return name.toLowerCase() in easterEggConfigs;
};

// Helper function to get all available easter egg names
export const getAvailableEasterEggs = (): string[] => {
  return Object.keys(easterEggConfigs);
};
