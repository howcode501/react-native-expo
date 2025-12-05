import { Colors } from "@/constants/Colors";
import { StyleSheet } from "react-native";

export const createStyles = (
  colorScheme: "light" | "dark",
  variant: "primary" | "repost" = "primary"
) => {
  const colors = Colors[colorScheme];
  const nameOpacity = variant === "repost" ? 0.7 : 1;

  return StyleSheet.create({
    headerRow: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginStart: 4,
    },
    avatarContainer: {
      width: 40,
      height: 40,
   
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      objectFit: "cover",
    },
    headerContent: {
      justifyContent: "center",
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingVertical: 8,
    },
    nameTimeRow: {
      flexDirection: "row",
      gap: 6,
      alignItems: "center",
      flex: 1,
    },
    nameButton: {
      flexShrink: 1,
    },
    name: {
      color: colors.textColor,
      fontWeight: "500",
      fontSize: 14,
      letterSpacing: 0.5,
      opacity: nameOpacity,
    },
    timeText: {
      color: colors.secondaryTextColor,
      fontWeight: "300",
      fontSize: 12,
      letterSpacing: 0.5,
      flexShrink: 0,
    },
    optionsButton: {
      minHeight: 40,
      minWidth: 44,
      paddingHorizontal: 16,
      paddingVertical: 8,
      alignItems: "flex-end",
      justifyContent: "center",
    },
  });
};
