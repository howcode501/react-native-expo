import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function Instagram({ color }: { color?: string }) {
  return (
    <Svg
      width={26}
      height={26}
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M13 17.334a4.334 4.334 0 100-8.668 4.334 4.334 0 000 8.668z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M3.25 17.333V8.667A5.417 5.417 0 018.667 3.25h8.666a5.417 5.417 0 015.417 5.417v8.666a5.417 5.417 0 01-5.417 5.417H8.667a5.417 5.417 0 01-5.417-5.417z"
        stroke={color}
        strokeWidth={1.5}
      />
      <Path
        d="M18.957 7.052l.01-.011"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
