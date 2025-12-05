import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface DeleteOutlinedIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const DeleteOutlinedIcon: React.FC<DeleteOutlinedIconProps> = ({
  color = '#E50914',
  width = 24,
  height = 24,
}) => (
  <Svg
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none"
  >
    <Path
      d="M14.9973 3.85714L14.1395 3H9.85517L8.99735 3.85714H6V4.71429H18V3.85714H15.0027H14.9973Z"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M18 6.42859H6V21H18V6.42859Z"
      stroke={color}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default DeleteOutlinedIcon;
