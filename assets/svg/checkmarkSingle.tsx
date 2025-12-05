import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function CheckmarkSingle({ color }: { color: string }) {
  return (
    <Svg
      width={16}
      height={13}
      viewBox="0 0 12 8"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M11 1L4.333 7 1 4"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
