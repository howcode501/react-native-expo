import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function Logout({ color = 'E82E3E' }: { color?: string }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M11.524 21h-8.29A1.227 1.227 0 012 19.778V4.222C2 3.547 2.552 3 3.234 3h8.29M6.45 11.791H20M15.27 6.291l4.73 5.5-4.73 5.5"
        stroke={color}
        strokeMiterlimit={10}
      />
    </Svg>
  );
}
