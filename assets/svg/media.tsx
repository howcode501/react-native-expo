import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface MediaProps {
  color?: string;
  width?: number;
  height?: number;
}

const Media: React.FC<MediaProps> = ({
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
      d="M20.8265 7.16077H6.79413C6.14601 7.16077 5.62061 7.67636 5.62061 8.31237V18.8483C5.62061 19.4844 6.14601 20 6.79413 20H20.8265C21.4746 20 22 19.4844 22 18.8483V8.31237C22 7.67636 21.4746 7.16077 20.8265 7.16077Z"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M5.62045 16.8392H3.17353C2.52434 16.8392 2 16.3246 2 15.7121V5.15161C2 4.51455 2.54931 4 3.19849 4H17.2558C17.8801 4 18.4044 4.51455 18.4044 5.15161V7.16079"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M8.09229 17.4517H19.5529V12.3553L17.6553 14.6585L15.2333 10.4441L12.5367 15.173L11.1135 12.5268L8.09229 17.4517Z"
      fill={color}
    />
    <Path
      d="M11.2383 11.5468C11.8589 11.5468 12.3619 11.0531 12.3619 10.4442C12.3619 9.8352 11.8589 9.34155 11.2383 9.34155C10.6178 9.34155 10.1147 9.8352 10.1147 10.4442C10.1147 11.0531 10.6178 11.5468 11.2383 11.5468Z"
      fill={color}
    />
  </Svg>
);

export default Media;
