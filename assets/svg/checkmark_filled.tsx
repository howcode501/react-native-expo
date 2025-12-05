import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface CheckmarkFilledProps {
  width?: number;
  height?: number;
  fillColor?: string;
  checkmarkColor?: string;
}

export default function CheckmarkFilled({
  width = 100,
  height = 100,
  fillColor = '#E50914',
  checkmarkColor = 'white',
}: CheckmarkFilledProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 99 99" fill="none">
      <Path
        d="M49.5 99C76.8381 99 99 76.8381 99 49.5C99 22.1619 76.8381 0 49.5 0C22.1619 0 0 22.1619 0 49.5C0 76.8381 22.1619 99 49.5 99Z"
        fill={fillColor}
      />
      <Path
        d="M41.2375 69.1646L25 52.581L29.8757 47.6013L41.2375 59.2053L69.8332 30L74.7089 34.9797L41.2375 69.1646Z"
        fill={checkmarkColor}
      />
    </Svg>
  );
}
