import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface AddPostProps {
    width?: number;
    height?: number;
    color?: string;
}

export default function AddPostIcon({
    width = 24,
    height = 24,
    color = '#E50914',
}: AddPostProps) {
    return (
        <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
            <Path d="M20.2402 3.15788L20.8315 3.74029C21.4792 4.37817 21.4721 5.41125 20.8315 6.0422L19.3674 7.48435C19.3674 7.48435 19.29 7.51902 19.2548 7.48435L16.432 4.70404C16.432 4.70404 16.3968 4.62777 16.432 4.59311L17.8891 3.15788C18.5368 2.52001 19.5856 2.52694 20.2262 3.15788L20.2402 3.15788Z" fill={color}/>
            <Path d="M5.97192 15.4794L16.2454 5.4093L18.5849 7.70376L8.40093 17.7444H5.97192V15.4794Z" stroke={color} strokeMiterlimit="10"/>
            <Path d="M18.0574 12.1554V20.4606C18.0574 21.3136 17.3605 22 16.4944 22H3.56293C2.69685 22 2 21.3136 2 20.4606V7.7234C2 6.87034 2.69685 6.18396 3.56293 6.18396H11.6165" stroke={color} strokeMiterlimit="10" strokeLinecap="round"/>
        </Svg>
    );
}

