import React, { useEffect, useState } from 'react';
import {
  DimensionValue,
  Image,
  ImageSourcePropType,
  ImageStyle,
  ImageURISource,
  LayoutChangeEvent,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';

interface AutoHeightImageProps {
  source: ImageSourcePropType;
  width?: DimensionValue;
  style?: StyleProp<ImageStyle>;
  containerStyle?: StyleProp<ViewStyle>;
}

const AutoHeightImage: React.FC<AutoHeightImageProps> = ({
  source,
  width = '100%',
  style,
  containerStyle,
}) => {
  const [layoutWidth, setLayoutWidth] = useState<number | null>(null);
  const [height, setHeight] = useState<number>(0);

  const onLayout = (event: LayoutChangeEvent) => {
    const w = event.nativeEvent.layout.width;
    if (w !== layoutWidth) setLayoutWidth(w);
  };

  useEffect(() => {
    if (layoutWidth === null) return;

    if (typeof source === 'number') {
      const { width: imgW, height: imgH } = Image.resolveAssetSource(source);
      setHeight((layoutWidth * imgH) / imgW);
    } else if ((source as ImageURISource)?.uri) {
      const { uri } = source as ImageURISource;
      Image.getSize(
        uri!,
        (imgW, imgH) => {
          setHeight((layoutWidth * imgH) / imgW);
        },
        () => {
          // console.warn('Failed to get image size for URI:', uri);
        },
      );
    }
  }, [layoutWidth, source]);

  return (
    <View style={[{ width }, containerStyle]} onLayout={onLayout}>
      {layoutWidth !== null && (
        <Image
          source={source}
          style={[{ width: layoutWidth, height }, style]}
          resizeMode="cover"
        />
      )}
    </View>
  );
};

export default AutoHeightImage;
