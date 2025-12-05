import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function ArrowDown({ color }: { color?: string }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.356 16.977a1.828 1.828 0 01-1.324.579c-.498 0-.972-.21-1.324-.579l-7.21-7.564c-.352-.37-.546-1.157-.223-1.556.251-.314 1.054-.45 1.405-.074l7.352 7.65 6.403-6.721c.585-.585 1.697-1.581 2.295-.93.521.567-.368 1.815-.878 2.387l-6.563 6.875.067-.067z"
        fill={color}
      />
    </Svg>
  );
}
