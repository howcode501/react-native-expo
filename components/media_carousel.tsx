import { router } from 'expo-router';
import { useRef } from 'react';
import { Dimensions, Image, Pressable, View } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import validator from 'validator';
import { SmartImageUtil } from '../utils/imageUtils/smartImageUtil';
interface MediaCarouselProps {
  media: string[];
  onPress: (index: number) => void;
  height?: number;
  width?: number;
}

export default function MediaCarousel({
  media,
  onPress,
  height = 90,
  width = 140,
}: MediaCarouselProps) {
  const ref = useRef(null);
  const sliderWidth = Dimensions.get('window').width;

 

  if (media?.length === 1) {
    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: '/media-player',
            params: {
              uris: JSON.stringify(media),
              index: 0,
              id: `${media[0]}-0`,
            },
          })
        }
        style={{ marginTop: 8 }}
      >
        {validator.isURL(media[0]) ? (
          <SmartImageUtil
            imgKey={media[0]}
            borderRadius={10}
            width={width}
            height={height}
          />
        ) : (
          <Image
            source={{ uri: media[0] }}
            style={{ width, height, borderRadius: 16 }}
          />
        )}
      </Pressable>
    );
  }

  return (
    <View style={{ width: '100%' }}>
      <Carousel
        ref={ref}
        autoPlayInterval={2000}
        data={media}
        height={height}
        loop={true}
        pagingEnabled
        snapEnabled
        width={width}
        style={{ width: '100%', marginTop: 8 }}
        mode="horizontal-stack"
        modeConfig={{
          snapDirection: 'left',
          stackInterval: 18,
        }}
        customConfig={() => ({ type: 'positive', viewCount: 5 })}
        renderItem={({ item, index }) => (
          <Pressable
            key={item}
            onPress={() =>
              router.push({
                pathname: '/media-player',
                params: {
                  uris: JSON.stringify(media),
                  index,
                  id: `${item}-${index}`,
                },
              })
            }
          >
            
            {validator.isURL(item) ? (
              <SmartImageUtil
                imgKey={item}
                borderRadius={10}
                width={width}
                height={height}
              />
            ) : (
              <Image
                source={{ uri: item }}
                style={{ width, height, borderRadius: 16 }}
              />
            )}
          </Pressable>
        )}
      />
    </View>
  );
}
