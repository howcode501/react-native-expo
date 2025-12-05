import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface ReportIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const ReportIcon: React.FC<ReportIconProps> = ({
  color = '#E50914',
  width = 20,
  height = 20,
}) => (
  <Svg
    width={width}
    height={height}
    viewBox="0 0 20 20"
    fill="none"
  >
    <Path
      d="M14.5049 2H5.49509L1 10.005L5.49509 18H14.5049L19 10.005L14.5049 2Z"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M10.4512 4.63812H9.8623V11.0623H10.4512V4.63812Z"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M10.1575 15.5028C10.7321 15.5028 11.1979 15.0249 11.1979 14.4354C11.1979 13.846 10.7321 13.3681 10.1575 13.3681C9.58297 13.3681 9.11719 13.846 9.11719 14.4354C9.11719 15.0249 9.58297 15.5028 10.1575 15.5028Z"
      fill={color}
    />
  </Svg>
);

export default ReportIcon;
