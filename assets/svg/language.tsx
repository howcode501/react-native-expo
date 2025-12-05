import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function Language({ color }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M12 21a9 9 0 100-18 9 9 0 000 18z"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M12.12 20.997c1.849 0 3.348-4.028 3.348-8.997s-1.499-8.997-3.348-8.997c-1.848 0-3.347 4.028-3.347 8.997s1.499 8.997 3.348 8.997zM3.13 10.485a83.5 83.5 0 0017.656 0M3.464 14.85c5.676.5 11.383.497 17.112 0"
        stroke={color}
        strokeMiterlimit={10}
      />
    </Svg>
  );
}
