import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface TimeIconProps {
  color?: string;
  width?: number;
  height?: number;
}

const TimeIcon: React.FC<TimeIconProps> = ({
  color = '#CDCDCD',
  width = 20,
  height = 20,
}) => (
  <Svg width={width} height={height} viewBox="0 0 20 20" fill="none">
    <Path
      d="M9.99492 1.66675C5.38653 1.66675 1.66675 5.40719 1.66675 10.0052C1.66675 14.6033 5.38653 18.3334 9.99492 18.3334C14.6033 18.3334 18.3334 14.6136 18.3334 10.0052C18.3334 5.39686 14.593 1.66675 9.99492 1.66675Z"
      stroke={color}
      strokeMiterlimit={10}
    />
    <Path
      d="M9.51978 4.56396C9.64294 4.56415 9.74243 4.66439 9.74243 4.7876V10.4292C9.74228 10.5523 9.64284 10.6517 9.51978 10.6519C9.39655 10.6519 9.29629 10.5524 9.29614 10.4292V4.7876L9.30103 4.74268C9.32172 4.64076 9.41175 4.56396 9.51978 4.56396Z"
      fill={color}
      stroke={color}
    />
    <Path
      d="M13.9723 13.955C14.314 14.1619 14.7587 14.0526 14.9656 13.711C15.1726 13.3693 15.0633 12.9245 14.7217 12.7176L9.89598 9.79507C9.55429 9.58814 9.10955 9.69738 8.90262 10.0391C8.69569 10.3807 8.80493 10.8255 9.14661 11.0324L13.9723 13.955Z"
      fill={color}
    />
  </Svg>
);

export default TimeIcon;