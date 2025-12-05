import { Colors } from '@/constants/Colors';
import { StyleSheet } from 'react-native';

export const createStyles = (colorScheme: 'light' | 'dark') => {
  const colors = Colors[colorScheme];

  return StyleSheet.create({
    // Main container
    container: {
      width: '100%',
      backgroundColor: colors.boxBackgroundColor,
      borderRadius: 20,
      padding: 16,
    },

    // Layout
    mainRow: {
      width: '100%',
      flexDirection: 'row',
      gap: 6,
    },
    avatarColumn: {
      width: 40,
    },
    avatarImage: {
      width: 40,
      height: 55,
    },
    contentColumn: {
      flex: 1,

    },

    // Header
    headerRow: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
    },
    headerContent: {
      justifyContent: 'center',
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    nameButton: {
      flexShrink: 1,
    },
    nameText: {
      color: colors.textColor,
      fontWeight: '400',
      fontSize: 14,
      letterSpacing: 0.5,
    },
    timeText: {
      color: colors.secondaryTextColor,
      fontWeight: '300',
      fontSize: 12,
      letterSpacing: 0.5,
      flexShrink: 0,
    },
    optionsButton: {
      minHeight: 40,
      minWidth: 44,
      paddingHorizontal: 8,
      paddingVertical: 8,
      alignItems: 'flex-end',
      justifyContent: 'center',
    },

    // Content section
    contentSection: {
      width: '100%',
      gap: 6,
    },
    hiddenCollapsedText: {
      position: 'absolute',
      opacity: 0,
      fontWeight: '400',
      fontSize: 14,
      letterSpacing: 0.5,
      width: '100%',
    },
    hiddenFullText: {
      position: 'absolute',
      opacity: 0,
      fontWeight: '400',
      fontSize: 14,
      letterSpacing: 0.5,
      width: '100%',
    },
    animatedContentContainer: {
      overflow: 'hidden',
      width: '100%',
    },
    parsedTextStyle: {
      color: colors.textColor,
      fontWeight: '400',
      fontSize: 14,
      letterSpacing: 0.5,
      width: '100%',
    },
    showMoreButton: {
      color: colors.textColor,
      fontWeight: '700',
      fontSize: 12,
      letterSpacing: 0.4,
      width: '100%',
    },

    // URL Preview section
    urlPreviewContainer: {
      width: '100%',
    },
    urlPreviewStyle: {
      marginBottom: 0,
    },

    // Action buttons section
    actionsContainer: {
      width: '100%',
      justifyContent: 'space-between',
      flexDirection: 'row',
      paddingTop: 4,
    },
    leftActions: {
      flexDirection: 'row',
      gap: 4,
    },
    rightActions: {
      gap: 20,
      flexDirection: 'row',
    },
    actionButton: {
      flexDirection: 'row',
      gap: 4,
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
    },
    actionText: {
      color: colors.textColor,
      fontWeight: '400',
      fontSize: 12,
      letterSpacing: 0.5,
    },
  });
};
