import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface EditIconProps {
  color?: string;
  width?: number;
  height?: number;
}

export default function EditIcon({
  color = '#CDCDCD',
  width = 21,
  height = 20,
}: EditIconProps) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 21 20"
      fill="none"
    >
      <Path
        d="M17.267 2.075l1.161 1.17a1.532 1.532 0 010 2.156l-1.957 1.97-3.302-3.322 1.958-1.97a1.509 1.509 0 012.143 0l-.003-.004z"
        fill={color}
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M1.5 16.395L13.082 4.798l2.632 2.65L4.242 19H1.5v-2.605z"
        stroke={color}
        strokeMiterlimit={10}
      />
    </Svg>
  );
}
