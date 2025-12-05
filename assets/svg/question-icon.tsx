import * as React from 'react';
import Svg, { ClipPath, Defs, G, Path, Rect } from 'react-native-svg';

interface QuestionIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const QuestionIcon: React.FC<QuestionIconProps> = ({
  color = '#CDCDCD',
  width = 24,
  height = 24,
}) => (
  <Svg width={width} height={height} viewBox="0 0 20 20" fill="none">
    <G clipPath="url(#clip0_10890_46559)">
      <Path
        d="M6.79476 17.0515L1.6665 18.3336L2.94857 14.4874V2.94881C2.94857 2.60878 3.08365 2.28269 3.32407 2.04226C3.56451 1.80182 3.8906 1.66675 4.23063 1.66675H17.0513C17.3913 1.66675 17.7174 1.80182 17.9578 2.04226C18.1982 2.28269 18.3333 2.60878 18.3333 2.94881V15.7695C18.3333 16.1095 18.1982 16.4356 17.9578 16.676C17.7174 16.9164 17.3913 17.0515 17.0513 17.0515H6.79476Z"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8.71777 7.43604C8.71777 7.05569 8.83056 6.68388 9.04188 6.36763C9.25319 6.05137 9.55354 5.80488 9.90493 5.65933C10.2563 5.51378 10.643 5.47569 11.0161 5.54989C11.3891 5.6241 11.7318 5.80725 12.0007 6.07621C12.2697 6.34516 12.4528 6.68781 12.527 7.06087C12.6012 7.43391 12.5631 7.82058 12.4176 8.17198C12.272 8.52337 12.0255 8.82372 11.7093 9.03503C11.393 9.24635 11.0212 9.35914 10.6409 9.35914V10.6412"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M10.6408 13.8464C10.4638 13.8464 10.3203 13.7029 10.3203 13.5258C10.3203 13.3488 10.4638 13.2053 10.6408 13.2053"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M10.6406 13.8464C10.8176 13.8464 10.9611 13.7029 10.9611 13.5258C10.9611 13.3488 10.8176 13.2053 10.6406 13.2053"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </G>
    <Defs>
      <ClipPath id="clip0_10890_46559">
        <Rect width="20" height="20" fill="white" />
      </ClipPath>
    </Defs>
  </Svg>
);

export default QuestionIcon;