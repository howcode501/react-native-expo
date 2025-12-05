import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function ShortDown({ color }: { color?: string }) {
  const resolvedColor = color || '#CDCDCD';

  return (
    <Svg
      style={{ width: 24, height: 24 }}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
    >
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.356 16.9775C13.0045 17.3465 12.53 17.5557 12.0321 17.5557C11.5342 17.5557 11.0597 17.3465 10.7082 16.9775L3.49712 9.41272C3.14565 9.04371 2.95241 8.25646 3.27459 7.85669C3.52648 7.54302 4.32896 7.40772 4.68043 7.78289L12.0321 15.4338L18.4348 8.71158C19.0205 8.12731 20.1321 7.13096 20.7297 7.78289C21.251 8.34871 20.362 9.59722 19.8523 10.1692L13.2891 17.0444L13.356 16.9775Z"
        fill={resolvedColor}
      />
    </Svg>
  );
}
