import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface HeartOutlinedIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const HeartOutlinedIcon: React.FC<HeartOutlinedIconProps> = ({
  color = '#CDCDCD',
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
      d="M16.4992 3C14.7593 3 13.0837 3.78313 11.9999 5.03012C10.9103 3.78313 9.23487 3 7.50083 3C4.42525 3 2 5.36747 2 8.38554C2 12.0904 5.39769 15.1205 10.5471 19.6988L11.9999 21L13.4528 19.6988C18.6022 15.1205 22 12.0904 22 8.38554C22 5.36747 19.5865 3 16.4992 3Z"
      stroke={color}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default HeartOutlinedIcon;
