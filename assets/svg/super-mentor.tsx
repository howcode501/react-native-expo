import React from 'react';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';

export default function SuperMentor(props) {
  return (
    <Svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <G clipPath="url(#clip0_10618_51228)" fill="#E82E3E">
        <Path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M3.068 7.97s2.078 2.544 4.038 2.458c2.594-.109 4.8-5.503 4.8-5.503s2.477 5.467 4.648 5.491c2.02.025 4.167-2.642 4.167-2.642l-1.432 8.06a.583.583 0 01-.552.487l-13.697.025c-.27 0-.505-.207-.563-.487l-1.409-7.89z"
        />
        <Path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M3.174 6.85c.645 0 1.173.547 1.173 1.217S3.82 9.284 3.174 9.284C2.528 9.284 2 8.736 2 8.067c0-.67.528-1.218 1.174-1.218zM12.012 4c.645 0 1.173.548 1.173 1.218 0 .67-.528 1.217-1.173 1.217-.646 0-1.174-.548-1.174-1.217 0-.67.528-1.218 1.174-1.218zM20.826 6.85c.646 0 1.174.547 1.174 1.217s-.528 1.217-1.174 1.217c-.646 0-1.174-.548-1.174-1.217 0-.67.528-1.218 1.174-1.218z"
        />
        <Path d="M18.749 17.308H5.039a.395.395 0 00-.387.401v.89c0 .221.174.401.388.401h13.709c.213 0 .387-.18.387-.402v-.889a.395.395 0 00-.387-.401z" />
      </G>
      <Defs>
        <ClipPath id="clip0_10618_51228">
          <Path fill="#fff" transform="translate(2 4)" d="M0 0H20V15H0z" />
        </ClipPath>
      </Defs>
    </Svg>
  );
}
