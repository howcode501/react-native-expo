import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface VideoIconProps {
    color?: string;
    width?: number;
    height?: number;
}

const VideoIcon: React.FC<VideoIconProps> = ({
    color = '#CDCDCD',
    width = 24,
    height = 24,
}) => (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
        <Path 
            d="M17 10.5V7C17 6.46957 16.7893 5.96086 16.4142 5.58579C16.0391 5.21071 15.5304 5 15 5H4C3.46957 5 2.96086 5.21071 2.58579 5.58579C2.21071 5.96086 2 6.46957 2 7V17C2 17.5304 2.21071 18.0391 2.58579 18.4142C2.96086 18.7893 3.46957 19 4 19H15C15.5304 19 16.0391 18.7893 16.4142 18.4142C16.7893 18.0391 17 17.5304 17 17V13.5L22 18V6L17 10.5Z" 
            stroke={color} 
            strokeLinecap="round" 
            strokeLinejoin="round"
        />
    </Svg>
);

export default VideoIcon;
