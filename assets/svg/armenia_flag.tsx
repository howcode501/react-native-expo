import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function ArmeniaFlag() {
  return (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <Path
        d="M12.0002 0C6.76017 0 2.32018 3.36 0.680176 8H23.3202C21.6802 3.36 17.2402 0 12.0002 0Z"
        fill="#F72136"
      />
      <Path
        d="M12.0002 24C17.2402 24 21.6802 20.68 23.3202 16H0.680176C2.32018 20.68 6.76017 24 12.0002 24Z"
        fill="#FFBC00"
      />
      <Path
        d="M0.68 8C0.24 9.24 0 10.6 0 12C0 13.4 0.24 14.76 0.68 16H23.32C23.76 14.76 24 13.4 24 12C24 10.6 23.76 9.24 23.32 8H0.68Z"
        fill="#1565C4"
      />
    </Svg>
  );
}
