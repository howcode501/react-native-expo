import React from 'react';
import Svg, { Path } from 'react-native-svg';

type PostEditIconProps = {
  color?: string;
  width?: number | string;
  height?: number | string;
};

export default function PostEditIcon({
  color = '#0B0B0D',
  width = 24,
  height = 24,
}: PostEditIconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 20 20" fill="none">
        <Path d="M16.8668 2.63165L17.3596 3.11699C17.8993 3.64856 17.8934 4.50946 17.3596 5.03524L16.1394 6.23704C16.1394 6.23704 16.0749 6.26593 16.0456 6.23704L13.6933 3.92012C13.6933 3.92012 13.664 3.85656 13.6933 3.82767L14.9076 2.63165C15.4473 2.10009 16.3213 2.10587 16.8551 2.63165L16.8668 2.63165Z" fill={color}/>
        <Path d="M4.97656 12.8996L13.5378 4.50781L15.4873 6.41986L7.00074 14.7871H4.97656V12.8996Z" stroke={color} strokeMiterlimit="10"/>
        <Path d="M15.0476 10.1295V17.0505C15.0476 17.7614 14.4669 18.3334 13.7452 18.3334H2.96894C2.24721 18.3334 1.6665 17.7614 1.6665 17.0505V6.43619C1.6665 5.7253 2.24721 5.15332 2.96894 5.15332H9.68025" stroke={color} strokeMiterlimit="10" strokeLinecap="round"/>
    </Svg>
  );
}
