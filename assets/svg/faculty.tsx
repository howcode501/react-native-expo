import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface FacultyIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const FacultyIcon: React.FC<FacultyIconProps> = ({
  color = '#CDCDCD',
  width = 20,
  height = 20,
}) => (
  <Svg width={width} height={height} viewBox="0 0 20 20" fill="none">
    <Path
      d="M3.72803 8.86914V13.7319L9.48637 16.6669L15.1633 13.7319V8.86914"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M1.66699 7.5853L9.44771 11.8041L17.3054 7.5853L9.44771 3.3335L1.66699 7.5853Z"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M17.7812 7.58496V10.1237"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M17.8755 10.8092C18.1287 10.8092 18.3339 10.6114 18.3339 10.3675C18.3339 10.1235 18.1287 9.92578 17.8755 9.92578C17.6223 9.92578 17.417 10.1235 17.417 10.3675C17.417 10.6114 17.6223 10.8092 17.8755 10.8092Z"
      stroke={color}
      strokeWidth={0.5}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default FacultyIcon;
