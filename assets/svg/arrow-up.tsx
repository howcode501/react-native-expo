import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function ArrowUp({ color }: { color?: string }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.644 7.022a1.828 1.828 0 011.324-.578c.498 0 .972.21 1.324.579l7.21 7.564c.352.37.546 1.156.223 1.556-.252.314-1.054.45-1.405.074l-7.352-7.65-6.403 6.721c-.586.585-1.697 1.581-2.295.93-.521-.567.368-1.815.878-2.387l6.563-6.875-.067.066z"
        fill={color}
      />
    </Svg>
  );
}
