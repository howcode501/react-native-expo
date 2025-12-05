import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import React, { JSX } from "react";
import {
  ActivityIndicator,
  GestureResponderEvent,
  StyleProp,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from "react-native";

interface ButtonProps {
  label?: string;
  width?: number | string;
  loading?: boolean;
  onPress?: (event: GestureResponderEvent) => void;
  leftIcon?: JSX.Element;
  rightIcon?: JSX.Element;
  secondary?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  width = 480,
  onPress,
  style,
  leftIcon,
  rightIcon,
  loading,
  secondary = false,
  disabled = false,
}) => {
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];

  const handlePress = (event: GestureResponderEvent) => {
    if (!disabled && onPress) {
      onPress(event);
    }
  };

  const buttonStyle: ViewStyle = {
    backgroundColor: secondary
      ? colors.backgroundColor
      : disabled
        ? (colors.boxBackgroundColor ?? colors.boxBackgroundColor)
        : colors.buttonBackgroundColor,
    width,
    maxWidth: "100%",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 10,
    borderWidth: secondary ? 1 : 0,
    borderColor: secondary ? colors.textColor : undefined,
    opacity: disabled ? 0.5 : 1,
  };

  const textStyle: TextStyle = {
    fontSize: 14,
    letterSpacing: 1.25,
    fontWeight: "500", // now valid
    color: disabled
      ? (colors.textColor ?? colors.secondaryTextColor)
      : secondary
        ? colors.textColor
        : colors.buttonTextColor,
    textAlign: "center",
  };

  return (
    <TouchableOpacity
      disabled={disabled || loading}
      style={[buttonStyle, style]}
      onPress={handlePress}
    >
      {label && !loading && (
        <>
          {leftIcon && leftIcon}
          <Text numberOfLines={1} style={textStyle}>
            {label}
          </Text>
          {rightIcon && rightIcon}
        </>
      )}
      {loading && (
        <ActivityIndicator size="small" color={colors.buttonTextColor} />
      )}
    </TouchableOpacity>
  );
};

export default Button;
