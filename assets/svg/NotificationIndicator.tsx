import React from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

export default function NotificationIndicator(props) {

  return (
    <Svg
      width={8}
      height={8}
      viewBox="0 0 8 8"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <Rect width={8} height={8} rx={4} fill="#E50914" />
    </Svg>
  );
}
