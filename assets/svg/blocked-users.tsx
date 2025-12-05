import React from 'react';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';

export default function BlockedUsers({ color }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <G
        clipPath="url(#clip0_10618_51208)"
        stroke={color}
        strokeMiterlimit={10}
      >
        <Path d="M12 20.4a8.4 8.4 0 100-16.8 8.4 8.4 0 000 16.8zM7.436 4.957l9.436 13.889" />
      </G>
      <Defs>
        <ClipPath id="clip0_10618_51208">
          <Path fill={color} d="M0 0H24V24H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}
