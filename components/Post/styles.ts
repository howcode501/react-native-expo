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
      paddingTop: 16,
      paddingBottom: 4,
      paddingHorizontal: 16,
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
    contentColumn: {
      flex: 1,
    },

    // Content
    contentWrapper: {
      width: '97%',
    },
    
    // Repost indicator lines
    repostIndicatorContainer: {
      width: 16,
      height: '100%',
      position: 'absolute',
      left: -36,
      opacity: 0.5,
    },
    repostVerticalLine: {
      position: 'absolute',
      width: 1,
      backgroundColor: colors.secondaryTextColor,
      left: 8,
      top: -12,
      bottom: -40,
    },
    repostHorizontalLine: {
      position: 'absolute',
      width: 30,
      height: 1,
      backgroundColor: colors.secondaryTextColor,
      left: 8,
      bottom: -40,
    },

    // Text content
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

    // Media
    mediaContainer: {
      width: '100%',
      overflow: 'hidden',
      marginTop: 8,
    },
    imageListContainer: {
      paddingHorizontal: 0,
    },
    autoWidthImageStyle: {
      borderRadius: 10,
    },

    // Repost content
    repostContainer: {
      width: '100%',
      paddingTop: 12,
      gap: 6,
    },
    repostHeader: {
      width: '100%',
      flexDirection: 'row',
      gap: 6,
      alignItems: 'center',
      opacity: 0.7,
    },
    repostAvatar: {
      width: 32,
      height: 32,
      objectFit: 'cover',
      borderRadius: 16,
    },
    repostCreatorName: {
      color: colors.textColor,
      fontWeight: '500',
      fontSize: 14,
      letterSpacing: 0.5,
      width: '100%',
    },
    repostContentContainer: {
      width: '100%',
      gap: 6,
      opacity: 0.7,
    },
    repostContentText: {
      overflow: 'hidden',
      width: '96%',
    },
    repostClickableText: {
      color: colors.textColor,
      fontWeight: '500',
      fontSize: 14,
      letterSpacing: 0.5,
      width: '100%',
    },
    repostMediaContainer: {
      width: '100%',
      overflow: 'hidden',
    },

    // Question repost specific
    questionRepostContainer: {
      width: '100%',
      paddingTop: 0,
      paddingHorizontal: 25,
      marginTop: 0,
    },
    questionRepostInner: {
      width: '100%',
      backgroundColor: colors.boxBackgroundColor,
      borderRadius: 20,
      gap: 16,
      padding: 16,
      paddingRight: 16,
    },
    questionRepostHeaderRow: {
      width: '100%',
      flexDirection: 'row',
      gap: 6,
    },
    questionRepostAvatarColumn: {
      width: 40,
    },
    questionRepostContentColumn: {
      flex: 1,
    },
    questionContentContainer: {
      width: '100%',
      gap: 8,
    },
    questionTitle: {
      color: colors.textColor,
      fontWeight: '700',
      fontSize: 22,
      letterSpacing: 0.5,
    },
    questionSeparator: {
      width: '100%',
      height: 1,
      backgroundColor: colors.tabBarInactiveTintColor,
    },
    questionDescription: {
      color: colors.textColor,
      fontWeight: '400',
      fontSize: 14,
      letterSpacing: 0.5,
    },
    questionMediaContainer: {
      width: '100%',
      overflow: 'hidden',
    },
    viewAnswersButtonContainer: {
      width: '100%',
    },
    viewAnswersButton: {
      borderWidth: 2,
      borderColor: colors.textColor,
      borderRadius: 10,
      padding: 12,
    },
    viewAnswersText: {
      fontSize: 14,
      letterSpacing: 0.5,
      width: '100%',
      textAlign: 'center',
      color: colors.textColor,
    },

    // Regular repost styles
    regularRepostContainer: {
      width: '100%',
      paddingTop: 12,
      gap: 6,
    },
    regularRepostHeaderRow: {
      width: '100%',
      flexDirection: 'row',
      gap: 6,
    },
    regularRepostAvatarColumn: {
      width: 40,
    },
    regularRepostAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      objectFit: 'cover',
    },
    regularRepostContentColumn: {
      flex: 1,
    },
    regularRepostContentButton: {
      width: '100%',
      gap: 6,
      opacity: 0.7,
    },
    regularRepostContentTextWrapper: {
      overflow: 'hidden',
      width: '96%',
    },
    regularRepostContentText: {
      color: colors.textColor,
      fontWeight: '500',
      fontSize: 14,
      letterSpacing: 0.5,
      width: '100%',
    },
    regularRepostMediaOuterContainer: {
      width: '100%',
      overflow: 'hidden',
    },
    regularRepostImageContainer: {
      width: '100%',
      overflow: 'hidden',
    },
    regularRepostImageStyle: {
      borderRadius: 10,
    },

    // Question repost styles
    questionRepostContentContainer: {
      width: '100%',
      gap: 8,
    },
    questionRepostTitle: {
      color: colors.textColor,
      fontWeight: '700',
      fontSize: 22,
      letterSpacing: 0.5,
    },
    questionRepostSeparator: {
      width: '100%',
      height: 1,
      backgroundColor: colors.tabBarInactiveTintColor,
    },
    questionRepostDescription: {
      color: colors.textColor,
      fontWeight: '400',
      fontSize: 14,
      letterSpacing: 0.5,
    },
    questionRepostImageContainer: {
      width: '100%',
      overflow: 'hidden',
    },
    questionRepostViewAnswersContainer: {
      width: '100%',
    },
    questionRepostViewAnswersButton: {
      borderWidth: 2,
      borderColor: colors.textColor,
      borderRadius: 10,
      padding: 12,
    },
    questionRepostViewAnswersText: {
      fontSize: 14,
      letterSpacing: 0.5,
      width: '100%',
      textAlign: 'center',
      color: colors.textColor,
    },

    // URL Preview styles
    urlPreviewStyle: {
      marginBottom: 0,
      marginHorizontal: 16,
    },
    repostUrlPreviewStyle: {
      marginBottom: 0,
      marginLeft: 36,
      marginRight: 16,
    },
  });
};

// Helper function to create dynamic content container styles for FlatList
export const createFlatListContentStyle = (
  itemsLength: number,
  gap: number = 8,
  paddingRight: number = 16,
  justifyContent: 'center' | 'flex-start' = 'flex-start'
) => ({
  gap: itemsLength > 1 ? gap : 0,
  paddingLeft: 0,
  paddingRight: itemsLength > 1 ? paddingRight : 0,
  justifyContent: itemsLength === 1 ? justifyContent : 'flex-start' as const,
});

// Helper function for repost media padding
export const createRepostMediaPadding = (imagesLength: number) => ({
  paddingHorizontal: imagesLength === 1 ? 16 : 0,
});
