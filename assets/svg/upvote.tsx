import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface UpvoteProps {
  color?: string;
  width?: number;
  height?: number;
}

const UpvoteIcon: React.FC<UpvoteProps> = ({
  color = '#CDCDCD',
  width = 16,
  height = 16,
}) => (
    <Svg width={width} height={height} viewBox="0 0 16 16" fill="none">
        <Path d="M1.33338 7.99998L8.00004 1.33331L14.6667 7.99998L10.4569 7.99998L10.4569 14.6666L5.54322 14.6666L5.54322 7.99998L1.33338 7.99998Z" stroke={color} strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
)

export default UpvoteIcon