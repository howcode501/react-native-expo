import { screenWidth } from '@/utils/ResponsiveSize';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Image, Pressable, ScrollView } from 'react-native';
import validator from 'validator';
import { SmartImageUtil } from '../utils/imageUtils/smartImageUtil';

interface MediaCarouselSmallProps {
  media: string[];
  onPress?: (index: number) => void;
}

export default function MediaCarouselSmall({
  media,
  onPress,
}: MediaCarouselSmallProps) {
  if (!media || media.length === 0) {
    return null;
  }

  // Extract image dimensions from URL if available
  const extractDimensionsFromUrl = (
    url: string,
  ): { width: number; height: number } | null => {
    // Look for pattern like "processing_17410492_3024x4032.png"
    const dimensionMatch = url.match(/(\d+)x(\d+)/);
    if (dimensionMatch) {
      const width = parseInt(dimensionMatch[1], 10);
      const height = parseInt(dimensionMatch[2], 10);
      return { width, height };
    }
    return null;
  };

  // Calculate image size for comment carousel (smaller than feed but dynamic)
  const calculateImageSize = useMemo(() => {
    // Fixed height for comment images (scaled up by 1.5x)
    const fixedHeight = 150; // 100 * 1.5
    
    // For single image, use a bit more width
    if (media.length === 1) {
      const imageUrl = media[0] || "";
      const originalDimensions = extractDimensionsFromUrl(imageUrl);
      
      if (originalDimensions) {
        const aspectRatio = originalDimensions.width / originalDimensions.height;
        const calculatedWidth = Math.round(fixedHeight * aspectRatio);
        // Max width for single image in comments
        const maxWidth = Math.min(calculatedWidth, screenWidth * 0.7);
        return { width: maxWidth, height: fixedHeight };
      }
      
      // Fallback for single image without dimensions (scaled up by 1.5x)
      return { width: 225, height: fixedHeight }; // 150 * 1.5
    }
    
    // For multiple images, use consistent smaller width (scaled up by 1.5x)
    return { width: 180, height: fixedHeight }; // 120 * 1.5
  }, [media]);

  const handleImagePress = (index: number) => {
    if (onPress) {
      onPress(index);
    } else {
      router.push({
        pathname: '/media-player',
        params: {
          uris: JSON.stringify(media),
          index,
          id: `${media[index]}-${index}`,
        },
      });
    }
  };

  if (media.length === 1) {
    return (
      <Pressable
        onPress={() => handleImagePress(0)}
        style={{ 
          marginTop: 8,
          width: calculateImageSize.width,
          height: calculateImageSize.height,
        }}
      >
        {validator.isURL(media[0]) ? (
          <SmartImageUtil
            imgKey={media[0]}
            borderRadius={4}
            width={calculateImageSize.width}
            height={calculateImageSize.height}
            onLoad={() => {}}
            onError={() => {}}
            style={{
              width: calculateImageSize.width,
              height: calculateImageSize.height,
            }}
          />
        ) : (
          <Image
            source={{ uri: media[0] }}
            style={{ 
              width: calculateImageSize.width, 
              height: calculateImageSize.height, 
              borderRadius: 4 
            }}
            resizeMode="cover"
          />
        )}
      </Pressable>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ 
        gap: 4, 
        marginTop: 8,
      }}
      style={{
        maxHeight: calculateImageSize.height + 8, // Add some padding
      }}
    >
      {media.map((item, index) => (
        <Pressable
          key={`${item}-${index}`}
          onPress={() => handleImagePress(index)}
          style={{
            width: calculateImageSize.width,
            height: calculateImageSize.height,
          }}
        >
          {validator.isURL(item) ? (
            <SmartImageUtil
              imgKey={item}
              borderRadius={4}
              width={calculateImageSize.width}
              height={calculateImageSize.height}
              onLoad={() => {}}
              onError={() => {}}
              style={{
                width: calculateImageSize.width,
                height: calculateImageSize.height,
              }}
            />
          ) : (
            <Image
              source={{ uri: item }}
              style={{ 
                width: calculateImageSize.width, 
                height: calculateImageSize.height, 
                borderRadius: 4 
              }}
              resizeMode="cover"
            />
          )}
        </Pressable>
      ))}
    </ScrollView>
  );
}