import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface NetworkFilledIconProps {
  color?: string;
  width?: number | string;
  height?: number | string;
}

const NetworkFilledIcon = ({
  color = '#CDCDCD',
  width = 24,
  height = 24,
}: NetworkFilledIconProps) => (
  <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21.9999 20H7.35156C7.69133 17.1153 9.84893 14.7211 12.7582 13.7989C13.3613 13.6036 13.9984 13.4764 14.6567 13.4174H14.6949C18.271 13.4174 21.588 16.5156 21.9999 20Z"
      fill={color}
    />
    <Path
      d="M5.83514 20H2C2.43746 16.2839 5.89035 13.3856 10.0823 13.3856C10.7406 13.3856 11.3819 13.4583 11.9978 13.5946C8.71046 14.3214 6.20464 16.87 5.83514 20Z"
      fill={color}
    />
    <Path
      d="M14.6779 12.4679C16.8641 12.4679 18.6363 10.5723 18.6363 8.23394C18.6363 5.89559 16.8641 4 14.6779 4C12.4918 4 10.7196 5.89559 10.7196 8.23394C10.7196 10.5723 12.4918 12.4679 14.6779 12.4679Z"
      fill={color}
    />
    <Path
      d="M7.35145 12.6042C8.82216 12.6042 10.0144 11.3289 10.0144 9.75581C10.0144 8.18269 8.82216 6.90747 7.35145 6.90747C5.88073 6.90747 4.68848 8.18269 4.68848 9.75581C4.68848 11.3289 5.88073 12.6042 7.35145 12.6042Z"
      fill={color}
    />
  </Svg>
);

export default NetworkFilledIcon;
