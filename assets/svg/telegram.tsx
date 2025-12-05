import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function Telegram({ color }: { color?: string }) {
  return (
    <Svg
      width={26}
      height={26}
      viewBox="0 0 26 26"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M7.28 22.203c2.586 1.553 5.338 2.001 8.259 1.324 5.545-1.294 9.196-6.958 8.1-12.543-1.164-5.873-6.67-9.676-12.54-8.65C3.433 3.656-.346 12.536 4.005 19.017c.799 1.403 1.914 2.389 3.276 3.195v-.01z"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7.278 12.576c2.46-1.032 5.442-2.489 8.02-3.48 2.382-.867 2.342-.63 1.986 1.74-.277 1.897-.593 3.795-.91 5.692-.118.906-.593 1.386-1.59.827l-3.1-2.173c-.435-.354-.317-.63.04-.992l2.855-2.685c.751-.748.395-1.032-.475-.433l-3.931 2.645c-.554.394-1.155.394-1.788.197l-1.352-.472c-.87-.315-.198-.67.237-.866h.008z"
        fill={color}
      />
    </Svg>
  );
}
