import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface DegreeIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const DegreeIcon: React.FC<DegreeIconProps> = ({
  color = '#CDCDCD',
  width = 20,
  height = 20,
}) => (
  <Svg width={width} height={height} viewBox="0 0 20 20" fill="none">
    <Path
      d="M9.58366 13.4779C12.5752 13.4779 15.0003 11.0204 15.0003 7.98896C15.0003 4.95749 12.5752 2.5 9.58366 2.5C6.59212 2.5 4.16699 4.95749 4.16699 7.98896C4.16699 11.0204 6.59212 13.4779 9.58366 13.4779Z"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M13.4542 11.8306V18.3332L9.68019 15.7759L5.71289 18.3332V11.8306"
      stroke={color}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default DegreeIcon;
