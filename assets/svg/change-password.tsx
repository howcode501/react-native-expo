import React from 'react';
import Svg, { Path } from 'react-native-svg';

export default function ChangePassword({ color }) {
  return (
    <Svg
      width={20}
      height={20}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <Path
        d="M17.693 3.312l-6.886-2.269A.978.978 0 0010.5 1a.978.978 0 00-.307.043L3.09 3.377c-.045.015-.09.065-.09.116v9.668c0 .167.12.398.262.506l6.984 5.254c.067.05.164.079.254.079s.187-.029.255-.08l7.11-5.354a.372.372 0 00.135-.253V3.724a.456.456 0 00-.307-.412z"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M15.013 5.863l-4.828 6.41a.3.3 0 01-.134.115.386.386 0 01-.33 0c-.044-.029-.097-.058-.127-.116L6.727 8.457c-.09-.116 0-.275.143-.275h1.437l1.587 2.096 3.533-4.697h1.437c.247 0 .232.166.15.282z"
        fill={color}
      />
    </Svg>
  );
}
