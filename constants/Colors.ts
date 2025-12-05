import { shouldDisableGlassmorphism } from '../utils/platformUtils';

const getModalOverlayColor = (lightOpacity: number, darkOpacity: number) => {
  if (shouldDisableGlassmorphism()) {
    // Reduced opacity for iOS 26+ to avoid glassmorphism issues
    return {
      light: `rgba(0, 0, 0, ${lightOpacity * 0.5})`,
      dark: `rgba(0, 0, 0, ${darkOpacity * 0.5})`
    };
  }
  return {
    light: `rgba(0, 0, 0, ${lightOpacity})`,
    dark: `rgba(0, 0, 0, ${darkOpacity})`
  };
};

const modalOverlayColors = getModalOverlayColor(0.5, 0.7);

export const Colors = {
  light: {
    backgroundColor: "#f5f5f5",
    boxBackgroundColor: "#E8EBF0",
    redColor: "#C30010",
    greenColor: "#32B540",
    textColor: "#0B0B0D",
    secondaryTextColor: "#5A5A5A",
    buttonBackgroundColor: "#E82E3E",
    buttonTextColor: "#E0E3EB",
    disabledBorderColor: "#F0F0F0",
    disabledBackgroundColor: "#F0F0F0",
    disabledTextColor: "#B3B3B3",
    tabBarInactiveTintColor: "#BDBDBD",
    linkColor: "#509AFA",
    optionBackgroundColor: "#D8DBE0",
    skeletonColor: "#D8DBE0",
    tabBackgroundColor: "#D8DBE0",
    notificationRoundDigitColor: "#F8F2F2",
    modalOverlayColor: modalOverlayColors.light,
    mentionColorCurrent: "#FF3B30", // Dark red for current user mentions
    mentionColorOther: "#FF8A80", // Lighter red for other user mentions
    ios26textInactive: "#CDCDCD",
    ios26textActive: "#111115",
    drawerBackground: "#E8EBF0",
    drawerBackgroundBlur: "#rgba(34, 34, 34, 0.61)",
  },
  dark: {
    backgroundColor: "#0B0B0D",
    boxBackgroundColor: "#111115",
    redColor: "#C30010",
    greenColor: "#32B540",
    textColor: "#CDCDCD",
    secondaryTextColor: "#868686",
    buttonBackgroundColor: "#E0E3EB",
    buttonTextColor: "#000000",
    disabledBorderColor: "#161616",
    disabledBackgroundColor: "#161616",
    disabledTextColor: "#484848",
    tabBarInactiveTintColor: "#6C6C6C",
    linkColor: "#509AFA",
    optionBackgroundColor: "#1E1E22",
    skeletonColor: "#161619",
    tabBackgroundColor: "#161619",
    notificationRoundDigitColor: "##000",
    modalOverlayColor: modalOverlayColors.dark,
    mentionColorCurrent: "#FF3B30", // Dark red for current user mentions
    mentionColorOther: "#FF6B6B", // Lighter red for other user mentions,
    ios26textInactive: "#484848",
    ios26textActive: "#CDCDCD",
    drawerBackground: "#0B0B0D",
     drawerBackgroundBlur: "#rgba(34, 34, 34, 0.61)",
  },
};
