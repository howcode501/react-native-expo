import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function GalleryIcon({ color }: { color?: string }) {
  return (
    <Svg
      width={22}
      height={18}
      viewBox="0 0 22 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M19.827 4.161H5.795c-.649 0-1.174.516-1.174 1.152v10.536c0 .636.525 1.151 1.174 1.151h14.032C20.475 17 21 16.485 21 15.85V5.313c0-.636-.525-1.152-1.173-1.152z"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M4.62 13.84H2.174c-.65 0-1.174-.515-1.174-1.128V2.152C1 1.515 1.55 1 2.198 1h14.058c.624 0 1.148.515 1.148 1.152V4.16"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M7.092 14.452h11.46V9.356l-1.897 2.303-2.422-4.215-2.697 4.73-1.423-2.647-3.021 4.925zM10.239 8.547c.62 0 1.123-.494 1.123-1.103s-.503-1.102-1.123-1.102-1.124.493-1.124 1.102c0 .61.503 1.103 1.124 1.103z"
        stroke={color}
      />
    </Svg>
  );
}
