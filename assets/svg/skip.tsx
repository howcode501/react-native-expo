import React from 'react';
import Svg, { Path } from 'react-native-svg';

type SkipIconProps = {
  color?: string;
  width?: number | string;
  height?: number | string;
};

const SkipIcon: React.FC<SkipIconProps> = ({
  color = '#0B0A0A',
  width = 24,
  height = 24,
}) => (
  <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18.6021 17L23 12M23 12L18.6021 7M23 12L0.999998 12"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default SkipIcon;
