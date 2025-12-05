import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function PrnIcon({ color }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M18.768 4.075l1.16 1.17a1.532 1.532 0 010 2.156l-1.957 1.97L14.67 6.05l1.958-1.97a1.509 1.509 0 012.143 0l-.003-.004z"
        fill={color}
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M3 18.395L14.582 6.798l2.633 2.65L5.742 21H3v-2.605z"
        stroke={color}
        strokeMiterlimit={10}
      />
    </Svg>
  );
}
