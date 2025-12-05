import React from 'react';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

interface BlockIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const BlockIcon: React.FC<BlockIconProps> = ({
  color = '#E50914',
  width = 24,
  height = 24,
}) => (
  <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
    <G clipPath="url(#clip0_10890_46944)">
      <Path
        d="M12.0001 20.4001C16.6393 20.4001 20.4001 16.6393 20.4001 12.0001C20.4001 7.36091 16.6393 3.6001 12.0001 3.6001C7.36091 3.6001 3.6001 7.36091 3.6001 12.0001C3.6001 16.6393 7.36091 20.4001 12.0001 20.4001Z"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M7.43604 4.95703L16.8722 18.846"
        stroke={color}
        strokeMiterlimit={10}
      />
    </G>
    <Defs>
      <ClipPath id="clip0_10890_46944">
        <Rect width="24" height="24" fill="white" />
      </ClipPath>
    </Defs>
  </Svg>
);

export default BlockIcon;
