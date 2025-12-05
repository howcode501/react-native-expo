import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function CheckmarkRed(props) {
  return (
    <Svg
      width={12}
      height={8}
      viewBox="0 0 12 8"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Path
        d="M11 1L4.333 7 1 4"
        stroke="#E82E3E"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
