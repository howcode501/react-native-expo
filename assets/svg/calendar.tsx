import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function CalendarIcon({ color }: { color?: string }) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M7.006 5.141v-.347h10.68v.347"
        stroke={color}
        strokeWidth={0.75}
        strokeMiterlimit={10}
      />
      <Path
        d="M19.843 5.141v-.347H22V6.92H3V4.794h1.849v.347M3 6.92v12.894C3 21.02 3.995 22 5.21 22h14.589C21.014 22 22 21.02 22 19.814V6.92H3zm16.843 12.442H4.849V8.638h14.994v10.724z"
        stroke={color}
        strokeWidth={0.75}
        strokeMiterlimit={10}
      />
      <Path
        d="M19.844 8.638H4.85v10.724h14.994V8.638zM7.007 2H4.85v3.141h2.157V2zM19.843 2h-2.157v3.141h2.157V2z"
        stroke={color}
        strokeWidth={0.75}
        strokeMiterlimit={10}
      />
      <Path
        d="M19.844 8.638H4.85v10.724h14.994V8.638zM4.85 12.282h14.994M4.85 15.926h14.994M8.758 8.638v10.724M12.35 8.638v10.724M16.047 8.638v10.724"
        stroke={color}
        strokeWidth={0.75}
        strokeMiterlimit={10}
      />
    </Svg>
  );
}
