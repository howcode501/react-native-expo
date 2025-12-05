import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function Facebook({ color }: { color?: string }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 22 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M11 .5C5.211.5.5 5.211.5 11S5.211 21.5 11 21.5 21.5 16.789 21.5 11 16.789.5 11 .5zm0 1.75A8.737 8.737 0 0119.75 11a8.73 8.73 0 01-7.448 8.644v-6.092h2.492l.391-2.531h-2.883V9.637c0-1.05.346-1.984 1.328-1.984h1.58V5.446c-.278-.038-.865-.12-1.975-.12-2.317 0-3.674 1.223-3.674 4.011v1.684H7.179v2.53H9.56v6.07A8.728 8.728 0 012.25 11 8.737 8.737 0 0111 2.25z"
        fill={color}
      />
    </Svg>
  );
}
