import React from 'react';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

interface AddFriendIconProps {
  width?: number;
  height?: number;
  color?: string;
}

const AddFriendIcon: React.FC<AddFriendIconProps> = ({
  width = 20,
  height = 20,
  color = 'black',
}) => (
  <Svg width={width} height={height} viewBox="0 0 20 20" fill="none">
    <G clipPath="url(#clip0_12037_11785)">
      <Path
        d="M0.833252 8.44238H5.62559"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M3.23462 5.89844V10.9862"
        stroke={color}
        strokeMiterlimit={10}
      />
      <Path
        d="M14.2769 7.29026C14.234 7.43856 14.1804 7.58686 14.1161 7.72375C13.1941 9.86838 10.814 10.8152 8.78768 9.83416C7.72629 9.32082 6.98653 8.36258 6.65418 7.26745C6.34326 6.28639 6.37543 5.17985 6.81499 4.16457C7.73701 2.01994 10.1171 1.07311 12.1327 2.05416C14.0089 2.96677 14.9094 5.2483 14.2769 7.29026Z"
        fill={color}
      />
      <Path
        d="M17.6221 17.5002H3.30938C2.86982 17.5002 2.54818 17.0895 2.60179 16.6218C2.78405 15.116 3.43804 13.7813 4.39222 12.7546C5.31423 11.7736 6.28985 11.0891 7.64072 10.8838C9.57052 12.4238 11.7362 12.2299 13.3872 10.8838C15.5636 11.6253 17.7615 13.6787 18.319 16.5648C18.4047 17.0439 18.0831 17.5002 17.6221 17.5002Z"
        fill={color}
      />
    </G>
    <Defs>
      <ClipPath id="clip0_12037_11785">
        <Rect width="20" height="20" fill="white" />
      </ClipPath>
    </Defs>
  </Svg>
);

export default AddFriendIcon;
