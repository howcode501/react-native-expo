import ShortDown from "@/assets/svg/short_down";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React from "react";
import {
  GestureResponderEvent,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface SettingToggleProps {
  onPress?: (event: GestureResponderEvent) => void;
  label?: string;
  value?: any;
  placeholder?: string;
}

const SettingToggle: React.FC<SettingToggleProps> = ({
  onPress,
  label,
  value,
  placeholder,
}) => {
  const colorScheme = useColorScheme() ?? "dark";

  return (
    <View style={{ flex: 1, width: "100%", gap: 8 }}>
      {label && (
        <Text
          numberOfLines={1}
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: Colors[colorScheme].secondaryTextColor,
          }}
        >
          {label}
        </Text>
      )}
      <TouchableOpacity
        style={{
          backgroundColor: Colors[colorScheme].boxBackgroundColor,
          paddingVertical: 12,
          paddingHorizontal: 16,
          gap: 10,
          borderRadius: 12,
          flexDirection: "row",
          overflow: "hidden",
          flex: 1,
          width: "100%",
          alignItems: "center",
        }}
        onPress={onPress}
      >
        <Text
          numberOfLines={1}
          style={{
            color: value
              ? Colors[colorScheme].textColor
              : Colors[colorScheme].secondaryTextColor,
            fontSize: 16,
            fontWeight: "500",
            flex: 1,
          }}
        >
          {value || placeholder}
        </Text>
        <ShortDown color={Colors[colorScheme].textColor} />
      </TouchableOpacity>
    </View>
  );
};

export default SettingToggle;
