import React, { useRef, useState } from 'react';
import {
  View,
  FlatList,
  Image,
  Text,
  Dimensions,
  Animated,
  StyleSheet,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { rs } from '@/utils/ResponsiveSize';

const { width } = Dimensions.get('window');

export default function HowToUse() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const scrollX = useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = useState(0);

  const OPTIONS = [
    {
      title: t('settings.how_to_use.title1'),
      description: t('settings.how_to_use.description1'),
      image: require('../../../../assets/images/howToUse1.png'),
    },
    {
      title: t('settings.how_to_use.title2'),
      description: t('settings.how_to_use.description2'),
      image: require('../../../../assets/images/howToUse2.png'),
    },
    {
      title: t('settings.how_to_use.title3'),
      description: t('settings.how_to_use.description3'),
      image: require('../../../../assets/images/howToUse3.png'),
    },
    {
      title: t('settings.how_to_use.title4'),
      description: t('settings.how_to_use.description4'),
      image: require('../../../../assets/images/howToUse4.png'),
    },
  ];

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false },
  );

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.backgroundColor }}>
      <FlatList
        data={OPTIONS}
        keyExtractor={(_, index) => index.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        renderItem={({ item }) => (
          <View style={[styles.itemContainer, { width }]}>
            <Text style={[styles.title, { color: colors.textColor }]}>
              {item.title}
            </Text>
            <Text style={[styles.description, { color: colors.textColor }]}>
              {item.description}
            </Text>
            <View style={[styles.image, { marginTop: 0 }]}>
              <Image
                source={item.image}
                style={styles.image}
                resizeMode={'cover'}
              />
            </View>
          </View>
        )}
      />
      <View style={styles.dotsContainer}>
        {OPTIONS.map((_, index) => {
          const inputRange = [
            (index - 1) * width,
            index * width,
            (index + 1) * width,
          ];
          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [14, 30, 14],
            extrapolate: 'clamp',
          });
          const dotColor = scrollX.interpolate({
            inputRange,
            outputRange: [colors.textColor, colors.redColor, colors.textColor],
            extrapolate: 'clamp',
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.dot,
                {
                  width: dotWidth,
                  backgroundColor: dotColor,
                },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  itemContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  image: {
    width: rs(205),
    height: rs(430),
    marginTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 110,
  },
  dot: {
    height: 4,
    borderRadius: 4,
    marginHorizontal: 4,
  },
});
