import { Dimensions } from 'react-native';
import { scale, verticalScale } from 'react-native-size-matters';

export const rs = (size: number) => scale(size);

export const verticalS = (size: number) => verticalScale(size);

export const { width: screenWidth, height: screenHeight } =
  Dimensions.get('window');
