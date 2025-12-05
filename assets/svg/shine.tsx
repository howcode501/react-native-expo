import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface ShineProps {
  color?: string;
  width?: number;
  height?: number;
  rotation?: number;
  opacity?: number;
}

export default function Shine({
  color = '#E50914',
  width = 17,
  height = 16,
  rotation = 0,
  opacity = 1,
}: ShineProps) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 17 16"
      fill="none"
      style={{ transform: [{ rotate: `${rotation}deg` }], opacity }}
    >
      <Path
        d="M8.68816 0.3L10.0768 4.78113C10.287 5.46113 10.8196 5.99369 11.4996 6.20398L15.9808 7.59258C16.3808 7.71601 16.3808 8.28285 15.9808 8.40742L11.4996 9.79599C10.8196 10.0063 10.287 10.5388 10.0768 11.2188L8.68816 15.7C8.56473 16.1 7.99793 16.1 7.87336 15.7L6.48476 11.2188C6.27448 10.5388 5.74191 10.0063 5.06192 9.79599L0.580761 8.40742C0.180762 8.28399 0.180762 7.71715 0.580761 7.59258L5.06192 6.20398C5.74191 5.99369 6.27448 5.46113 6.48476 4.78113L7.87336 0.3C7.99793 -0.1 8.56473 -0.1 8.68816 0.3Z"
        fill={color}
      />
    </Svg>
  );
}
