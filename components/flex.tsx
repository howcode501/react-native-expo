import React, { FC, ReactElement, ReactNode } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type FlexRowProps = {
  fill?: boolean;
  revers?: boolean;
  children: ReactNode;
  style?: StyleProp<ViewStyle> | undefined;
  alignItems?: 'center' | 'flex-start' | 'flex-end';
  flexWrap?: 'wrap' | 'nowrap' | 'wrap-reverse' | undefined;
  background?: string;
  justifyContent?:
    | 'space-between'
    | 'space-evenly'
    | 'center'
    | 'flex-end'
    | 'flex-start'
    | 'space-around';
};

export const FlexRow: FC<FlexRowProps> = ({
  style,
  children,
  justifyContent,
  alignItems,
  revers,
  flexWrap,
  fill,
  background,
}) => {
  // const colors = useUiTheme();

  return (
    <View
      style={[
        fill ? styles.flex : undefined,
        revers ? styles.flexRowRevers : styles.flexRow,
        justifyContent ? { justifyContent } : undefined,
        alignItems ? { alignItems } : undefined,
        flexWrap ? { flexWrap } : undefined,
        background ? { backgroundColor: background } : undefined,
        style,
      ]}
    >
      {children}
    </View>
  );
};

export const FlexCol: FC<FlexRowProps> = ({
  fill = undefined,
  children,
  justifyContent = undefined,
  alignItems = undefined,
  style,
  revers = false,
  background,
}) => {
  // const colors = useUiTheme();

  return (
    <View
      style={[
        revers ? styles.flexColumnRevers : {},
        fill ? styles.flex : undefined,
        justifyContent ? { justifyContent } : undefined,
        alignItems ? { alignItems } : undefined,
        background ? { backgroundColor: background } : undefined,
        style,
      ]}
    >
      {children}
    </View>
  );
};

type AbsoluteProps = {
  top?: number;
  left?: number;
  right?: number;
  bottom?: number;
  children: ReactNode;
};

export const Absolute: FC<AbsoluteProps> = ({
  children,
  left,
  right,
  top,
  bottom,
}) => {
  return (
    <View
      style={[
        styles.absolute,
        { left, right, top, bottom, width: '100%', height: '100%' },
      ]}
    >
      {children}
    </View>
  );
};

type FlexProps = {
  children?: ReactElement | ReactElement[] | ReactNode;
  style?: ViewStyle | ViewStyle[] | StyleProp<ViewStyle>;
  justifyContent?: 'space-between' | 'center' | 'flex-end' | 'flex-start';
  alignItems?: 'center' | 'flex-start' | 'flex-end';
  background?: string;
};

export const Flex: FC<FlexProps> = ({
  children,
  alignItems,
  justifyContent,
  style,
  background,
}) => {
  // const colors = useUiTheme();

  return (
    <View
      style={[
        styles.flex,
        justifyContent ? { justifyContent } : undefined,
        alignItems ? { alignItems } : undefined,
        background ? { backgroundColor: '#ffffff' } : undefined,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  flexRow: {
    flexDirection: 'row',
  },
  flexRowRevers: {
    flexDirection: 'row-reverse',
  },
  flexColumnRevers: {
    flexDirection: 'column-reverse',
  },
  bottom: { position: 'absolute', bottom: 16, width: '100%' },
  top: { position: 'absolute', top: 16 },
  right: { marginLeft: 48 },
  flex: { flex: 1 },
  absolute: { position: 'absolute' },
});
