import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function SavedPublications({ color }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M3.5 2h16.842v20l-8.429-7.492L3.5 22V2z"
        stroke={color}
        strokeMiterlimit={10}
      />
    </Svg>
  );
}
