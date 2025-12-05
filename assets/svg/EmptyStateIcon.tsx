import React from 'react';
import Svg, {Path, Rect} from 'react-native-svg';

export default function EmptyStateIcon({ color }: { color?: string }) {
  return (
    <Svg
      width={94}
      height={94}
      viewBox="0 0 94 94"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Rect
        x={1.5}
        y={1.5}
        width={91}
        height={91}
        rx={45.5}
        stroke = {color}
        strokeWidth={3}
      />
      <Path
        d="M24.576 60.85l5.994-34.69c.473-2.738 3.031-4.565 5.713-4.083l29.14 5.243c2.683.483 4.474 3.093 4.001 5.83L63.43 67.84c-.473 2.738-3.03 4.565-5.713 4.083l-29.14-5.243c-2.682-.483-4.473-3.093-4-5.83z"
        stroke={color}
        strokeWidth={3}
      />
      <Path
        d="M39.5 32l20 5M37 42l20 5M37 52l10 2.5"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </Svg>
  );
}
