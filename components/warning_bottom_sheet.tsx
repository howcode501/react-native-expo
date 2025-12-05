import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetFooter,
  BottomSheetFooterProps,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
} from 'react';
import { Text, View, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from './button';
import * as Device from 'expo-device';
interface WarningBottomSheetProps {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  buttonText?: string;
  onButtonPress?: () => void;
}

export interface WarningBottomSheetRef {
  open: () => void;
  close: () => void;
}

const WarningBottomSheet = forwardRef<WarningBottomSheetRef, WarningBottomSheetProps>(
  ({
    icon,
    title = 'Warning',
    description = 'This is a warning message.',
    buttonText = 'OK',
    onButtonPress
  }, ref) => {
    const sheetRef = useRef<BottomSheet>(null);
    const colorScheme = useColorScheme() ?? 'dark';
    const insets = useSafeAreaInsets();

    const handleButtonPress = () => {
      if (onButtonPress) {
        onButtonPress();
      }
      sheetRef.current?.close();
    };

    const renderFooter = useCallback(
      (props: BottomSheetFooterProps) => (
        <BottomSheetFooter
          {...props}
          style={{
            padding: 20,
            paddingBottom: insets.bottom,
            backgroundColor: Colors[colorScheme].backgroundColor,
          }}
        >
          <Button
            label={buttonText}
            onPress={handleButtonPress}
          />
        </BottomSheetFooter>
      ),
      [buttonText, onButtonPress, insets.bottom, colorScheme]
    );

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
        enableDynamicSizing
        enablePanDownToClose
        footerComponent={renderFooter}
        handleIndicatorStyle={{ backgroundColor: Colors[colorScheme].textColor }}
        backgroundStyle={{
          backgroundColor: Colors[colorScheme].boxBackgroundColor,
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
        <BottomSheetScrollView
          contentContainerStyle={{
            minWidth: '100%',
            alignItems: 'center',
            paddingHorizontal: 20,
            gap: 10,
            justifyContent: 'center',
            paddingBottom: insets.bottom + 72,
          }}
        >
          {icon && (
            <View style={{ alignItems: 'center' }}>
              {icon}
            </View>
          )}

          <Text
            style={{
              fontSize: 18,
              fontWeight: '500',
              color: Colors[colorScheme].textColor,
              textAlign: 'center',
              letterSpacing: 0.5,
            }}
          >
            {title}
          </Text>

          <Text
            style={{
              fontSize: 14,
              fontWeight: '400',
              color: Colors[colorScheme].textColor,
              textAlign: 'center',
              letterSpacing: 0.5,
            }}
          >
            {description}
          </Text>
        </BottomSheetScrollView>
      </BottomSheet>
    );
  }
);

export default WarningBottomSheet;
