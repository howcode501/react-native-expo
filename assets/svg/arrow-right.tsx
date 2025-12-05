import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function ArrowRight({ color }: { color?: string }) {
  return (
    <Svg
      width={8}
      height={13}
      viewBox="0 0 8 13"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1.09077 1.19087C1.37194 0.909684 1.82783 0.909684 2.109 1.19087L6.90899 5.99087C7.04402 6.12589 7.11987 6.30903 7.11987 6.49999C7.11987 6.69095 7.04402 6.87408 6.90899 7.00911L2.109 11.809C1.82783 12.0903 1.37194 12.0903 1.09077 11.809C0.809587 11.5279 0.809587 11.0721 1.09077 10.7909L5.38165 6.49999L1.09077 2.20911C0.809587 1.92792 0.809587 1.47205 1.09077 1.19087Z"
        fill={color}
      />
    </Svg>
  );
}
