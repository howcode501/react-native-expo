import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import BottomSheet, { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import React, { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Text, TouchableOpacity, View, NativeModules } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Device from 'expo-device';

interface FeedOptionsButtonConfig {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  labelColor?: string;
  backgroundColor?: string;
}

interface FeedOptionsBottomSheetProps {
  buttonGroups: FeedOptionsButtonConfig[][];
}
export interface FeedOptionsBottomSheetRef {
  open: () => void;
  close: () => void;
}

const FeedOptionsBottomSheet = forwardRef<FeedOptionsBottomSheetRef, FeedOptionsBottomSheetProps>(
  ({ buttonGroups }, ref) => {
    const { t } = useTranslation();
    const sheetRef = useRef<BottomSheet>(null);
    const colorScheme = useColorScheme() ?? 'dark';
    const insets = useSafeAreaInsets();

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => {
        return (
          <BottomSheetBackdrop
            {...props}
            disappearsOnIndex={-1}
            appearsOnIndex={1}
            opacity={1}
            style={{ zIndex: (Platform.OS === 'android' && Device.manufacturer?.toLowerCase() === 'xiaomi') ? 0 : 100 }}
            pressBehavior="close"
          />
        );
      },
      []
    );

    useImperativeHandle(ref, () => ({
      open: () => sheetRef.current?.expand(),
      close: () => sheetRef.current?.close(),
    }));

    return (
      <BottomSheet
        ref={sheetRef}
        enableDynamicSizing={true}
        enablePanDownToClose={true}
        handleIndicatorStyle={{ backgroundColor: Colors[colorScheme].textColor }}
        backgroundStyle={{
          backgroundColor: Colors[colorScheme].backgroundColor,
          alignContent: 'center',
          justifyContent: 'center',
        }}
        containerStyle={{
          maxWidth: 768,
          marginHorizontal: 'auto',
          width: '100%',
          zIndex: 12000,
        }}
        backdropComponent={renderBackdrop}
        index={-1}
      >
        <BottomSheetScrollView contentContainerStyle={{ minWidth: '100%', alignItems: 'center', padding: 16, gap: 10, justifyContent: 'center', paddingBottom: insets.bottom }}>
          {buttonGroups.map((group, groupIdx) => (
            <View key={groupIdx} style={{ width: '100%', borderRadius: 16, overflow: 'hidden' }}>
              {group.map((btn, btnIdx) => (
                <TouchableOpacity
                  key={btnIdx}
                  onPress={btn.onPress}
                  style={{
                    flex: 1,
                    width: '100%',
                    flexDirection: 'row',
                    gap: 10,
                    padding: 16,
                    backgroundColor: btn.backgroundColor || Colors[colorScheme].boxBackgroundColor,
                  }}
                >
                  {btn.icon}
                  <Text style={{ fontSize: 18, letterSpacing: 0.5, color: btn.labelColor || Colors[colorScheme].textColor }}>{btn.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </BottomSheetScrollView>
      </BottomSheet>
    );
  }
);

export default FeedOptionsBottomSheet;