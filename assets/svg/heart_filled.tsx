import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface HeartFilledIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const HeartFilledIcon: React.FC<HeartFilledIconProps> = ({
  color = '#E50914',
  width = 24,
  height = 24,
}) => (
  <Svg
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
  >
    <Path
      d="M12 21L10.5472 19.7044C5.39781 15.1245 2 12.0934 2 8.39337C2 5.36224 4.41952 3 7.50094 3C9.24082 3 10.9104 3.79545 12 5.04286C13.0896 3.79545 14.7592 3 16.4991 3C19.5805 3 22 5.36224 22 8.39337C22 12.0934 18.6022 15.1245 13.4528 19.7044L12 21Z"
      fill={color}
    />
  </Svg>
);

export default HeartFilledIcon;
