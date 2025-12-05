import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface HomeActiveIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const HomeActiveIcon: React.FC<HomeActiveIconProps> = ({
  color = '#CDCDCD',
  width = 24,
  height = 24,
}) => (
  <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21.8174 11.0241H20.8174V20.8604C20.8174 21.4902 20.2674 22 19.5874 22H14.2474V16.1522C14.2474 15.6524 13.8074 15.2525 13.2674 15.2525H10.7274C10.1874 15.2525 9.75741 15.6524 9.75741 16.1522V22H4.39741C3.71741 22 3.16741 21.4902 3.16741 20.8604V11.0241H2.18741C2.01741 11.0241 1.93741 10.8342 2.05741 10.7242L5.02741 8.06523L7.07741 6.23591L11.6674 2.12745C11.8574 1.95752 12.1474 1.95752 12.3274 2.12745L21.9474 10.7242C22.0674 10.8342 21.9874 11.0241 21.8174 11.0241Z"
      fill={color}
      stroke={color}
      strokeMiterlimit={10}
    />
  </Svg>
);

export default HomeActiveIcon;
