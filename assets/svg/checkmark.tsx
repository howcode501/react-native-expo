import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function Checkmark({ color }: { color?: string }) {
  const resolvedColor = color || '#32B540';

  return (
    <Svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <Path
        d="M8 14C11.3132 14 14 11.3132 14 8C14 4.68683 11.3132 2 8 2C4.68683 2 2 4.68683 2 8C2 11.3132 4.68683 14 8 14Z"
        stroke={resolvedColor}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M5 7.87897L7.25054 10.4L11 6.19995"
        stroke={resolvedColor}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
