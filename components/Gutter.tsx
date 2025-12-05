import React, {ReactElement, memo} from 'react';
import {View} from 'react-native';

export type GutterSizes =
  | 0
  | 0.25
  | 0.5
  | 0.75
  | 1
  | 1.25
  | 1.5
  | 2
  | 2.5
  | 3
  | 3.5
  | 4
  | 5
  | 5.5
  | 6
  | 7
  | 8
  | 10
  | 12
  | 14;
export interface GutterProps {
  size?: GutterSizes;
  horizontal?: boolean;
}
const Gutter = ({size = 1, horizontal = false}: GutterProps): ReactElement => (
  <View style={{[horizontal ? 'width' : 'height']: size * 8}} />
);

export default memo(Gutter);
