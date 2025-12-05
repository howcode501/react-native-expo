import React from 'react';
import Svg, { Rect, Path } from 'react-native-svg';

type PlusRoundedProps = {
  color?: string;
  backgroundColor?: string;
  width?: number | string;
  height?: number | string;
  strokeWidth?: number;
};

export default function PlusRounded({
  color = '#0B0B0D',
  backgroundColor = '#E0E3EB',
  width = 40,
  height = 40,
  strokeWidth = 2,
}: PlusRoundedProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 40 40" fill="none">
      <Rect x={1} y={1} width={38} height={38} rx={19} fill={backgroundColor} />
      <Rect
        x={1}
        y={1}
        width={38}
        height={38}
        rx={19}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
      />
      <Path
        d="M11.6665 19.9972H28.3332M19.997 28.3334V11.6667"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
