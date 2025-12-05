import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function ShortUp({ color }: { color?: string }) {
  const resolvedColor = color || '#CDCDCD';

  return (
    <Svg
      style={{ width: 24, height: 24, overflow: 'hidden' }}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.644 7.0225C10.9955 6.65349 11.47 6.44434 11.9679 6.44434C12.4658 6.44434 12.9403 6.65349 13.2918 7.0225L20.5029 14.5873C20.8544 14.9563 21.0476 15.7435 20.7254 16.1433C20.4735 16.457 19.671 16.5923 19.3196 16.2171L11.9679 8.56622L5.56524 15.2884C4.97945 15.8727 3.86786 16.869 3.27035 16.2171C2.749 15.6513 3.63804 14.4028 4.14768 13.8308L10.7109 6.95562L10.644 7.0225Z"
        fill={resolvedColor}
      />
    </Svg>
  );
}
