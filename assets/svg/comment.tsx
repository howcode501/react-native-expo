import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface CommentIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const CommentIcon: React.FC<CommentIconProps> = ({
  color = '#CDCDCD',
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
      d="M21 12.1053C21 16.8607 17.2232 20.5 12.5254 20.5C11.1219 20.5 9.76695 20.37 8.60246 19.7605C8.09328 19.496 3.47084 20.0204 3.02807 19.6619C2.65172 19.3571 6.18944 17.5374 5.90164 17.143C4.79471 15.6102 3.99328 14.2925 3.99328 12.1053C3.99328 7.34999 7.80107 3.5 12.4944 3.5C17.1878 3.5 20.9956 7.35447 20.9956 12.1053H21Z"
      stroke={color}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default CommentIcon;
