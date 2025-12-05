import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface BirthdayIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const BirthdayIcon: React.FC<BirthdayIconProps> = ({
  color = '#CDCDCD',
  width = 20,
  height = 20,
}) => (
  <Svg width={width} height={height} viewBox="0 0 20 20" fill="none">
    <Path
      d="M3.3335 13.75V16.6666C3.3335 17.5871 4.07964 18.3333 5.00014 18.3333H15C15.9205 18.3333 16.6667 17.5871 16.6667 16.6666V13.75"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M2.5 11.6665V10.8332C2.5 9.91272 3.24622 9.1665 4.16664 9.1665H15.8332C16.7537 9.1665 17.4999 9.91272 17.4999 10.8332V11.6665"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M10 6.6665V9.16643"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M10.0001 6.66693C11.0521 6.66693 11.6668 5.86015 11.6668 4.47947C11.6668 3.09879 10.0001 1.66699 10.0001 1.66699C10.0001 1.66699 8.3335 3.09871 8.3335 4.47947C8.3335 5.86023 8.94816 6.66693 10.0001 6.66693Z"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M7.49993 11.6665C7.49993 13.0473 6.38069 14.1665 5 14.1665C3.61932 14.1665 2.5 13.0473 2.5 11.6665"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M12.5 11.6665C12.5 13.0473 11.3808 14.1665 10 14.1665C8.61925 14.1665 7.5 13.0473 7.5 11.6665"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M17.4999 11.6665C17.4999 13.0473 16.3807 14.1665 14.9999 14.1665C13.6192 14.1665 12.5 13.0473 12.5 11.6665"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default BirthdayIcon;
