import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface AddQuestionProps {
    width?: number;
    height?: number;
    color?: string;
}

export default function AddQuestionIcon({
    width = 24,
    height = 24,
    color = '#E50914',
}: AddQuestionProps) {
    return (
        <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
            <Path d="M8.15391 20.4617L2 22.0002L3.53848 17.3848V3.53848C3.53848 3.13044 3.70057 2.73913 3.98908 2.45061C4.27761 2.16209 4.66892 2 5.07696 2H20.4617C20.8697 2 21.2611 2.16209 21.5496 2.45061C21.8381 2.73913 22.0002 3.13044 22.0002 3.53848V18.9233C22.0002 19.3313 21.8381 19.7226 21.5496 20.0111C21.2611 20.2996 20.8697 20.4617 20.4617 20.4617H8.15391Z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M10.4614 8.92302C10.4614 8.4666 10.5968 8.02042 10.8504 7.64093C11.1039 7.26141 11.4643 6.96563 11.886 6.79096C12.3077 6.6163 12.7717 6.57059 13.2194 6.65964C13.667 6.74869 14.0782 6.96847 14.4009 7.29121C14.7237 7.61396 14.9435 8.02515 15.0325 8.47281C15.1216 8.92046 15.0759 9.38447 14.9012 9.80615C14.7265 10.2278 14.4307 10.5882 14.0512 10.8418C13.6717 11.0954 13.2256 11.2307 12.7691 11.2307V12.7692" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M12.7691 16.6154C12.5567 16.6154 12.3845 16.4432 12.3845 16.2308C12.3845 16.0184 12.5567 15.8462 12.7691 15.8462" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <Path d="M12.769 16.6154C12.9815 16.6154 13.1537 16.4432 13.1537 16.2308C13.1537 16.0184 12.9815 15.8462 12.769 15.8462" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </Svg>
    );
}

