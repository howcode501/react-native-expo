import * as React from "react";
import Svg, { Path } from "react-native-svg";

export const DrawerIcon = ({color}: {color: string}) => {
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20" fill="none">
      <Path
        d="M1.666 16.482h7.408M1.666 10h12.037M1.666 3.518h16.667"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};
