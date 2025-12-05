import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function Information({ color }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M20.32 8.55a8.748 8.748 0 00-1.951-2.913A8.976 8.976 0 0012.007 3c-1.178 0-2.35.231-3.448.686a9.014 9.014 0 00-2.913 1.952A8.966 8.966 0 003 11.995a9.019 9.019 0 005.552 8.318A9.143 9.143 0 0012 21a9.01 9.01 0 009-9.004 8.942 8.942 0 00-.687-3.446h.008z"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M13.012 7.502h-2.017v2.002h2.017V7.502zM13.012 10.898h-2.017V16.7h2.017v-5.802z"
        fill={color}
      />
    </Svg>
  );
}
