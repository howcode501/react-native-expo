import * as React from 'react';
import Svg, { Path } from 'react-native-svg';

interface GalleryIconProps {
    color?: string;
    width?: number;
    height?: number;
}

const GalleryIcon: React.FC<GalleryIconProps> = ({
    color = '#CDCDCD',
    width = 24,
    height = 24,
}) => (
    <Svg width={width} height={height} viewBox="0 0 25 24" fill="none">
        <Path d="M21.3265 7.16077H7.29413C6.64601 7.16077 6.12061 7.67636 6.12061 8.31237V18.8483C6.12061 19.4844 6.64601 20 7.29413 20H21.3265C21.9746 20 22.5 19.4844 22.5 18.8483V8.31237C22.5 7.67636 21.9746 7.16077 21.3265 7.16077Z" stroke={color} strokeMiterlimit="10"/>
        <Path d="M6.12045 16.8392H3.67353C3.02434 16.8392 2.5 16.3246 2.5 15.7121V5.15161C2.5 4.51455 3.04931 4 3.69849 4H17.7558C18.3801 4 18.9044 4.51455 18.9044 5.15161V7.16079" stroke={color} strokeMiterlimit="10"/>
        <Path d="M8.59229 17.4517H20.0529V12.3553L18.1553 14.6585L15.7333 10.4441L13.0367 15.173L11.6135 12.5268L8.59229 17.4517Z" fill={color}/>
        <Path d="M11.7383 11.5468C12.3589 11.5468 12.8619 11.0531 12.8619 10.4442C12.8619 9.8352 12.3589 9.34155 11.7383 9.34155C11.1178 9.34155 10.6147 9.8352 10.6147 10.4442C10.6147 11.0531 11.1178 11.5468 11.7383 11.5468Z" fill={color}/>
    </Svg>
);

export default GalleryIcon;
