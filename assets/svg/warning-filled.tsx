import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface WarningFilledProps {
  color?: string;
  backgroundColor?: string;
  width?: number;
  height?: number;
}

const WarningFilled: React.FC<WarningFilledProps> = ({
  color = '#000000',
  backgroundColor = '#F09310',
  width = 76,
  height = 76,
}) => (
  <Svg width={width} height={height} viewBox="0 0 76 76" fill="none">
    <Path
      d="M43.7618 10.7872C41.246 6.28474 34.7676 6.28409 32.2508 10.7861L7.1813 55.6304C4.72434 60.0254 7.90135 65.4412 12.9365 65.4412H63.0639C68.0984 65.4412 71.2755 60.0265 68.8197 55.6315L43.7618 10.7872Z"
      fill={backgroundColor}
    />
    <Path
      d="M41.9585 50.937C41.9585 53.1219 40.1873 54.8931 38.0025 54.8931C35.8176 54.8931 34.0464 53.1219 34.0464 50.937C34.0464 48.7522 35.8176 46.981 38.0025 46.981C40.1873 46.981 41.9585 48.7522 41.9585 50.937ZM35.3651 39.0688V25.8819C35.3651 24.4254 36.5459 23.2446 38.0025 23.2446C39.459 23.2446 40.6398 24.4254 40.6398 25.8819V39.0688C40.6398 40.5254 39.459 41.7062 38.0025 41.7062C36.5459 41.7062 35.3651 40.5254 35.3651 39.0688Z"
      fill={color}
    />
  </Svg>
);

export default WarningFilled;
