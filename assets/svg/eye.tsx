import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function Eye({ color }: { color?: string }) {
  const resolvedColor = color || '#CDCDCD';

  return (
    <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
      <Path
        d="M2 11.916C8.66946 5.36135 15.3305 5.36135 22 11.916C15.2886 18.8556 8.61081 18.5318 2 11.916Z"
        stroke={resolvedColor}
        strokeMiterlimit="10"
      />
      <Path
        d="M11.9958 14.6465C13.3979 14.6465 14.5345 13.4593 14.5345 11.9949C14.5345 10.5304 13.3979 9.34326 11.9958 9.34326C10.5937 9.34326 9.45703 10.5304 9.45703 11.9949C9.45703 13.4593 10.5937 14.6465 11.9958 14.6465Z"
        fill={resolvedColor}
      />
      <Path
        d="M11.9961 16.5453C14.4024 16.5453 16.353 14.5079 16.353 11.9947C16.353 9.48146 14.4024 7.44409 11.9961 7.44409C9.58983 7.44409 7.63916 9.48146 7.63916 11.9947C7.63916 14.5079 9.58983 16.5453 11.9961 16.5453Z"
        stroke={resolvedColor}
        strokeMiterlimit="10"
      />
    </Svg>
  );
}
