import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface CopyIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const CopyIcon: React.FC<CopyIconProps> = ({
  color = '#E50914',
  width = 24,
  height = 24,
}) => (
  <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
    <Path
      d="M16.1661 7.23047H4.00049V19.9996H16.1661V7.23047Z"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M18.1883 16.7697H19.9996V4.00049H7.83398V5.64066"
      stroke={color}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default CopyIcon;
