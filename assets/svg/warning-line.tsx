import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

function WarningLineComponent() {
  return (
    <Svg
      width="120%"
      style={{ backgroundColor: 'red' }}
      height={119}
      viewBox="0 0 360 119"
      fill="none"
    >
      <Path
        transform="rotate(-10.05 -19 68.912)"
        fill="#FFE02C"
        d="M-19 68.9125H375.915V119.60549999999999H-19z"
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M360.489 1.66l-23.983 4.25-14.285 54.015 23.982-4.25L360.489 1.66zm-93.22 16.52l23.983-4.25-14.285 54.015-23.984 4.25 14.286-54.015zm-45.254 8.02l-23.983 4.25-14.286 54.015 23.983-4.25L222.015 26.2zm-93.221 16.52l23.984-4.25-14.286 54.015-23.983 4.25 14.285-54.014zM83.54 50.74l-23.983 4.25-14.286 54.015 23.984-4.25L83.54 50.74zM-19 68.912l33.303-5.902L.017 117.025l-10.171 1.803L-19 68.912z"
        fill="#483E31"
      />
    </Svg>
  );
}

export default WarningLineComponent;
