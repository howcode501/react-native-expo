import OptionChecked from "@/assets/svg/option_checked";
import OptionUnchecked from "@/assets/svg/option_unchecked";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
} from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface SettingSelectProps {
  onSelect?: (value: any, id?: number) => void;
  label?: string;
  options?: {
    label: string;
    value: string;
    id?: number;
  }[];
  value?: string;
}

export interface SettingSelectRef {
  open: () => void;
  close: () => void;
}

const SettingSelect = forwardRef<SettingSelectRef, SettingSelectProps>(
  ({ onSelect, label, options, value }, ref) => {
    const sheetRef = useRef<BottomSheet>(null);
    const colorScheme = useColorScheme() ?? "dark";

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={1}
          opacity={1}
          pressBehavior="close"
        />
      ),
      [],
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
        handleIndicatorStyle={{
          backgroundColor: Colors[colorScheme].textColor,
        }}
        backgroundStyle={{
          backgroundColor: Colors[colorScheme].boxBackgroundColor,
          alignContent: "center",
          justifyContent: "center",
        }}
        containerStyle={{
          maxWidth: 768,
          marginHorizontal: "auto",
          width: "100%",
        }}
        backdropComponent={renderBackdrop}
        index={-1}
      >
        <BottomSheetScrollView
          contentContainerStyle={{
            minWidth: "100%",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 100,
            gap: 20,
          }}
        >
          <Text
            style={{
              width: "100%",
              textAlign: "center",
              color: Colors[colorScheme].textColor,
              fontSize: 16,
              fontWeight: 400,
              letterSpacing: 0.15,
            }}
          >
            {label}
          </Text>
          <View style={{ width: "100%", alignItems: "center" }}>
            {options?.map((option) => (
              <TouchableOpacity
                style={{
                  width: "100%",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  padding: 12,
                }}
                key={option.value}
                onPress={() => onSelect?.(option.value, option.id)}
              >
                {option.value === value ? (
                  <OptionChecked color={Colors[colorScheme].textColor} />
                ) : (
                  <OptionUnchecked color={Colors[colorScheme].textColor} />
                )}
                <Text
                  numberOfLines={1}
                  style={{
                    width: "100%",
                    color: Colors[colorScheme].textColor,
                    fontSize: 16,
                    fontWeight: 400,
                    letterSpacing: 0.15,
                  }}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </BottomSheetScrollView>
      </BottomSheet>
    );
  },
);

export default SettingSelect;
