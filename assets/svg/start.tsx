import React from 'react';
import Svg, { Path } from 'react-native-svg';

type StarIconProps = {
  color?: string;
  width?: number | string;
  height?: number | string;
};

const StarIcon: React.FC<StarIconProps> = ({
  color = '#0B0A0A',
  width = 24,
  height = 24,
}) => (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
        <Path d="M14.1113 9.41211L14.2207 9.76465H21.4912L15.8887 14.0352L15.6104 14.2471L15.7139 14.5811L17.8389 21.4443L12.3037 17.2246L12.001 16.9941L11.6982 17.2246L6.16211 21.4443L8.28809 14.5811L8.39062 14.2471L8.11328 14.0352L2.51074 9.76465H9.78125L9.89062 9.41211L12.001 2.59375L14.1113 9.41211Z" stroke={color}/>
    </Svg>
);

export default StarIcon;
