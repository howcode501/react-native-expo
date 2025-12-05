import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function Email({ color }: { color?: string }) {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="color"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M19 3l-.068 14H1l.005-13.957L19 3z"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M18.27 3l-8.063 8.314-8.408-8.229L18.269 3z"
        stroke={color}
        strokeMiterlimit={10}
      />
    </Svg>
  );
}
