import React from "react";
import Svg, { Path, Rect } from "react-native-svg";

interface NoPostIconProps {
  width?: number;
  height?: number;
  color?: string;
}

export default function NoPostIcon({
  width = 94,
  height = 94,
  color = "#CDCDCD",
}: NoPostIconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 94 94" fill="none">
      <Rect
        x={1.5}
        y={1.5}
        width={91}
        height={91}
        rx={45.5}
        stroke={color}
        strokeWidth={3}
      />
      <Path
        d="M24.5758 60.8501L30.5703 26.1593C31.0433 23.4221 33.6012 21.5947 36.2834 22.0773L65.4239 27.3203C68.1063 27.8029 69.8972 30.413 69.4242 33.1499L63.4295 67.8405C62.9565 70.5777 60.3988 72.4053 57.7164 71.9227L28.5761 66.6797C25.8939 66.1971 24.1028 63.587 24.5758 60.8501Z"
        stroke={color}
        strokeWidth={3}
      />
      <Path
        d="M39.5 32L59.5 37"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path
        d="M37 42L57 47"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path
        d="M37 52L47 54.5"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </Svg>
  );
}
