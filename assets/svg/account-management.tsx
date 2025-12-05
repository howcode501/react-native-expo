import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function AccountManagementIcon({ color }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        d="M16.361 9.073c-.049.16-.11.32-.184.469a4.592 4.592 0 01-6.094 2.279 4.561 4.561 0 01-2.44-2.772 4.55 4.55 0 01.183-3.351c1.055-2.317 3.777-3.34 6.083-2.28 2.146.986 3.176 3.45 2.452 5.655zM20.187 20.1H3.816c-.503 0-.87-.444-.81-.949a7.257 7.257 0 012.049-4.176c1.054-1.06 2.17-1.8 3.715-2.02 2.208 1.662 4.685 1.453 6.573 0 2.49.8 5.003 3.018 5.641 6.135.098.517-.27 1.01-.797 1.01z"
        stroke={color}
        strokeMiterlimit={10}
      />
    </Svg>
  );
}
