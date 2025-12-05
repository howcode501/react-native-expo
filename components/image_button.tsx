import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import {
  ImageBackground,
  ImageSourcePropType,
  StyleProp,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';

interface ImageButtonProps {
  image: ImageSourcePropType;
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

const ImageButton: React.FC<ImageButtonProps> = ({
  image,
  label,
  onPress,
  style,
  labelStyle,
}) => {
  const colorScheme = useColorScheme() ?? 'dark';

  return (
    <TouchableOpacity style={style} onPress={onPress}>
      <ImageBackground
        resizeMode="cover"
        source={image}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 10,
          overflow: 'hidden',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Text numberOfLines={1} style={labelStyle}>
          {label}
        </Text>
      </ImageBackground>
    </TouchableOpacity>
  );
};

export default ImageButton;
