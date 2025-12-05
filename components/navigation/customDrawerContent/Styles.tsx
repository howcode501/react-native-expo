import { StyleSheet } from "react-native";
import { Colors } from "@/constants/Colors";

export const styles = (colorScheme: "light" | "dark") => {
  const colors = Colors[colorScheme];
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.drawerBackground,
      paddingTop: 10,
      paddingHorizontal: 24,
    },
    title: {
      fontSize: 24,
      fontWeight: "600",
      color: colors.textColor,
    },
    card: {
      marginTop: 24,
      borderRadius: 24,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: "#23242A",
      overflow: "hidden",
      paddingStart: 8,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 18,
      paddingHorizontal: 20,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: "#23242A",
    },
    itemLast: {
      borderBottomWidth: 0,
    },
    itemActive: {
      backgroundColor: "rgba(255,255,255,0.04)",
    },
    iconWrapper: {
      marginRight: 16,
      width: 24,
      height: 24,
      justifyContent: "center",
      alignItems: "center",
    },
    itemLabel: {
      fontSize: 16,
      color: colors.textColor,
    },
    itemLabelActive: {
      fontWeight: "600",
    },
  });
};
