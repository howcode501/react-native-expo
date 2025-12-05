import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface DownvoteProps {
  color?: string;
  width?: number;
  height?: number;
}

const DownvoteIcon: React.FC<DownvoteProps> = ({
  color = '#CDCDCD',
  width = 16,
  height = 16,
}) => (
    <Svg width={width} height={height} viewBox="0 0 16 16" fill="none">
        <Path d="M14.6666 8.00002L7.99996 14.6667L1.33329 8.00002L5.54314 8.00002L5.54314 1.33335L10.4568 1.33335L10.4568 8.00002L14.6666 8.00002Z" stroke={color} strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
)

export default DownvoteIcon
