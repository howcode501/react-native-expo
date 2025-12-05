import React, { memo } from 'react';
import { ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { Portal } from 'react-native-paper';
import { Flex } from '@/components/flex';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

const AppLoaderView = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  return (
    <Portal>
      <Flex
        alignItems={'center'}
        justifyContent={'center'}
        style={[StyleSheet.absoluteFill as ViewStyle, styles.loadingContainer]}
      >
        <ActivityIndicator size={'large'} color={colors.redColor} />
      </Flex>
    </Portal>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    zIndex: 1,
  },
});

export default memo(AppLoaderView);
