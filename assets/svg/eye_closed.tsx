import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function EyeClosed({color}: {color?: string}) {
    return (
        <Svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <Path d="M2 12.2186C8.66946 6.15566 15.3305 6.15566 22 12.2186C15.2886 18.6376 8.61081 18.3381 2 12.2186Z" stroke={color} strokeMiterlimit="10"/>
            <Path d="M11.9953 14.7522C13.3974 14.7522 14.534 13.6541 14.534 12.2995C14.534 10.9449 13.3974 9.8468 11.9953 9.8468C10.5932 9.8468 9.45654 10.9449 9.45654 12.2995C9.45654 13.6541 10.5932 14.7522 11.9953 14.7522Z" fill={color}/>
            <Path d="M11.9961 16.5088C14.4024 16.5088 16.353 14.6242 16.353 12.2995C16.353 9.97486 14.4024 8.09033 11.9961 8.09033C9.58983 8.09033 7.63916 9.97486 7.63916 12.2995C7.63916 14.6242 9.58983 16.5088 11.9961 16.5088Z" stroke={color} strokeMiterlimit="10"/>
            <Path d="M4.41309 5.5L18.129 18.5" stroke={color} strokeMiterlimit="10"/>
        </Svg>
    )
}
