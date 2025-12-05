import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface SaveOutlinedIconProps {
  color?: string;
  width?: number | string;
  height?: number | string;
}

const SaveOutlinedIcon = ({
  color = '#CDCDCD',
  width = 24,
  height = 24,
}: SaveOutlinedIconProps) => (
  <Svg
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
  >
    <Path
      d="M3.5 2H20.3421V22L11.9131 14.5077L3.5 22V2Z"
      stroke={color}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default SaveOutlinedIcon;
