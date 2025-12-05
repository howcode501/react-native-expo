import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface NetworkIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const NetworkIcon: React.FC<NetworkIconProps> = ({
  color = '#CDCDCD',
  width = 24,
  height = 24,
}) => (
  <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
    <Path
      d="M14.6953 13.9174C17.8153 13.9176 20.7585 16.4899 21.4092 19.5004H7.94043C8.43228 17.1637 10.2305 15.2189 12.6543 14.3607L12.9121 14.2748C13.4725 14.0933 14.0672 13.9739 14.6846 13.9174H14.6953Z"
      stroke={color}
    />
    <Path
      d="M9.7041 13.8934C7.47287 15.0411 5.84356 17.0762 5.40625 19.4999H2.58984C3.23456 16.441 6.12326 14.0514 9.7041 13.8934Z"
      stroke={color}
    />
    <Path
      d="M14.6777 4.5C16.5566 4.5 18.1367 6.13994 18.1367 8.23438C18.1365 10.3286 16.5564 11.9678 14.6777 11.9678C12.7992 11.9676 11.2199 10.3285 11.2197 8.23438C11.2197 6.14005 12.799 4.50018 14.6777 4.5Z"
      stroke={color}
    />
    <Path
      d="M7.35156 7.40747C8.51493 7.40754 9.51465 8.42695 9.51465 9.7561C9.5145 11.0851 8.51483 12.1037 7.35156 12.1038C6.18825 12.1038 5.18862 11.0852 5.18848 9.7561C5.18848 8.4269 6.18815 7.40747 7.35156 7.40747Z"
      stroke={color}
    />
  </Svg>
);

export default NetworkIcon;
