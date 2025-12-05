import * as React from "react";
import Svg, { Path } from "react-native-svg";

interface SaveOutlinedIconProps {
  color?: string;
  width?: number | string;
  height?: number | string;
}

const SaveActiveIcon = ({
  color = "#CDCDCD",
  width = 24,
  height = 24,
}: SaveOutlinedIconProps) => (
  <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 3h16v19l-8.008-7.118L4 22V3z"
      fill="#E50914"
      stroke="#E50914"
      strokeMiterlimit={10}
    />
  </Svg>
);

export default SaveActiveIcon;
