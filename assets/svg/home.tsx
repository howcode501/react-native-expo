import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface HomeIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const HomeIcon: React.FC<HomeIconProps> = ({
  color = '#CDCDCD',
  width = 24,
  height = 24,
}) => (
  <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20.8305 11.0241H21.8105C21.9805 11.0241 22.0605 10.8242 21.9405 10.7142L12.3205 2.12745C12.1405 1.95752 11.8505 1.95752 11.6605 2.12745L7.06052 6.23591L5.01052 8.06523L2.05052 10.7142C1.94052 10.8242 2.02052 11.0241 2.19052 11.0241H3.17052V20.8404C3.17052 21.4802 3.71052 22 4.38052 22H9.79052V16.1522C9.79052 15.6524 10.2205 15.2525 10.7505 15.2525H13.2505C13.7805 15.2525 14.2105 15.6524 14.2105 16.1522V22H19.6105C20.2805 22 20.8305 21.4802 20.8305 20.8304V11.1997V11.0241Z"
      stroke={color}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default HomeIcon;
