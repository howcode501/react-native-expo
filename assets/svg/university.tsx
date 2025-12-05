import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface UniversityIconProps {
  color?: string;
  width?: number;
  height?: number;
}

export default function University({
  color = '#CDCDCD',
  width = 24,
  height = 24,
}: UniversityIconProps) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M3 6.552v3.09h18v-3.09L12 3 3 6.552zM5.536 9.642v7.406M8.264 9.642v7.031M16.44 9.498v7.006M18.846 9.498v7.55M3.41 21H20.6v-.81c0-2.07-1.541-3.737-3.416-3.696l-10.485.21c-1.829.036-3.29 1.684-3.29 3.696v.6z"
        stroke={color}
        strokeMiterlimit={10}
      />
    </Svg>
  );
}
