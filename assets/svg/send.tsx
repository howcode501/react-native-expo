import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface SendIconProps {
  color?: string;
  width?: number | string;
  height?: number | string;
}

const SendIcon = ({
  color = '#CDCDCD',
  width = 24,
  height = 24,
}: SendIconProps) => (
  <Svg
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
  >
    <Path
      d="M22 2L12.8418 22.0002L11.2414 11.5328L2 8.41423L22 2Z"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M21.9998 1.99988L11.2412 11.5327"
      stroke={color}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default SendIcon;
