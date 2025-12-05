import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface UserIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const UserIcon: React.FC<UserIconProps> = ({
  color = '#0B0A0A',
  width = 25,
  height = 24,
}) => (
  <Svg width={width} height={height} viewBox="0 0 25 24" fill="none">
    <Path
      d="M16.8614 9.07339C16.8124 9.23356 16.7511 9.39372 16.6775 9.54156C15.6229 11.8578 12.9005 12.8803 10.5828 11.8208C9.36879 11.2664 8.52265 10.2315 8.1425 9.04875C7.78687 7.98921 7.82366 6.79415 8.32644 5.69765C9.38105 3.38145 12.1034 2.35887 14.4089 3.41841C16.5549 4.40403 17.585 6.86807 16.8614 9.07339Z"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M20.687 20.0998H4.31603C3.81325 20.0998 3.44537 19.6563 3.50668 19.1512C3.71515 17.5249 4.46319 16.0834 5.55459 14.9746C6.6092 13.9151 7.72513 13.1759 9.27026 12.9541C11.4776 14.6173 13.9547 14.4079 15.8432 12.9541C18.3326 13.7549 20.8465 15.9726 21.4841 19.0896C21.5822 19.607 21.2143 20.0998 20.687 20.0998Z"
      stroke={color}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default UserIcon;