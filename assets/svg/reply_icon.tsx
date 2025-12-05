import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface ReplyIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const ReplyIcon: React.FC<ReplyIconProps> = ({
  color = '#BABBBE',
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
      d="M6.70233 7L2 11.9593M2 11.9593L6.70233 16.9186M2 11.9593H18.3947C20.3848 11.9593 22 13.6628 22 15.7616V17"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default ReplyIcon;
