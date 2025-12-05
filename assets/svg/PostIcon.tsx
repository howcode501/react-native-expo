import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function PostIcon({ color }) {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M16.867 2.632l.493.485c.54.532.533 1.392 0 1.918l-1.22 1.202s-.065.029-.094 0L13.693 3.92s-.029-.063 0-.092l1.215-1.196a1.394 1.394 0 011.947 0h.012z"
        fill={color}
      />
      <Path
        d="M4.977 12.9l8.56-8.392 1.95 1.912-8.486 8.367H4.977V12.9z"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M15.048 10.13v6.92c0 .711-.58 1.283-1.303 1.283H2.97a1.29 1.29 0 01-1.302-1.282V6.435c0-.71.58-1.283 1.302-1.283H9.68"
        stroke={color}
        strokeMiterlimit={10}
        strokeLinecap="round"
      />
    </Svg>
  );
}
