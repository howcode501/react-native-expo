import { useScrollContext } from "@/app/(main)/_layout";
import { Colors } from "@/constants/Colors";
import { useAppSelector } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { useRouter } from "expo-router";
import React from "react";
import { Linking, StyleSheet } from "react-native";
import ParsedText from "react-native-parsed-text";

interface IUseParsedProps {
  text: string;
  markdownList: any;
  isExpanded: boolean;
  textStyle?: any;
  onNavigateToProfile?: () => void;
  disableOwnProfileNavigation?: boolean;
}

export const UseParsed = ({ text, markdownList, isExpanded, textStyle, onNavigateToProfile, disableOwnProfileNavigation }: IUseParsedProps) => {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const user = useAppSelector(selectUser);
  
  // Use scroll context if available, otherwise fallback to null
  let setScrollDirection: ((direction: 'up' | 'down' | null) => void) | null = null;
  try {
    const scrollContext = useScrollContext();
    setScrollDirection = scrollContext.setScrollDirection;
  } catch (error) {
    // ScrollContext not available, that's okay
    setScrollDirection = null;
  }

  const handleUrlPress = (url: string) => {
    Linking.openURL(url);
  };

  const handleUsernamePress = (username: string) => {
    const mentionedUser = markdownList?.find(
      (item: any) => item.attributes.username === username
    );

    if (mentionedUser) {
      const id = mentionedUser.attributes.id;
      if (user?.id && user.id.toString() === id.toString()) {
        // Don't navigate to own profile if disabled
        if (disableOwnProfileNavigation) {
          return;
        }
        // Navigate to own profile
        setScrollDirection?.(null); // Show bottom tab bar if context is available
        router.push("/(main)/(profile)/userProfile/UserProfile");
        // Call the callback to close any modals/bottom sheets
        onNavigateToProfile?.();
      } else {
        // Navigate to other user's profile
        setScrollDirection?.(null); // Show bottom tab bar if context is available
        const timestamp = Date.now();
        router.push({
          pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
          params: { 
            id: id.toString(),
            key: `${id}-${timestamp}` // Force new instance
          },
        });
        // Call the callback to close any modals/bottom sheets
        onNavigateToProfile?.();
      }
    } else {
    }
  };

  const validateUsername = (match: string) => {
    const username = match.substring(1);  
    return markdownList?.some((item: any) => 
      item.tag_name === "user_tag" && item.attributes?.username === username
    );
  };

  // Create a preprocessed version of the text where invalid mentions are marked
  const preprocessText = () => {
    let processedText = text;
    const mentionMatches = text.match(/@\w+/g) || [];
    
    // Replace invalid mentions with a special marker to avoid styling them
    mentionMatches.forEach((mention) => {
      if (!validateUsername(mention)) {
        // Replace invalid mentions with a marker that won't be caught by the regex
        processedText = processedText.replace(mention, `◊${mention.substring(1)}`);
      }
    });
    
    return processedText;
  };

  // Create patterns for current user vs other user mentions
  const createMentionPatterns = () => {
    const patterns: any[] = [];
    
    // Create patterns for each valid mention to apply specific colors
    markdownList?.forEach((item: any) => {
      if (item.tag_name === "user_tag" && item.attributes?.username) {
        const username = item.attributes.username;
        const isCurrentUser = user?.id && user.id.toString() === item.attributes.id.toString();
        const color = isCurrentUser 
          ? Colors[colorScheme ?? 'light'].mentionColorCurrent
          : Colors[colorScheme ?? 'light'].mentionColorOther;
        
        patterns.push({
          pattern: new RegExp(`@${username}\\b`, 'g'),
          style: { color },
          onPress: () => handleUsernamePress(username),
        });
      }
    });
    
    return patterns;
  };

  const handleMentionPress = (match: string) => {
    // Only handle if it's a valid mention
    if (validateUsername(match)) {
      handleUsernamePress(match.substring(1));
    }
  };

  return (
    <ParsedText
      style={[styles.txtContent, { color: Colors[colorScheme ?? 'light'].textColor }, textStyle]}
      numberOfLines={isExpanded ? undefined : 5}
      ellipsizeMode="tail"
      parse={[
        ...createMentionPatterns(), // Dynamic mention patterns with user-specific colors
        {
          pattern: /◊\w+/g, // Invalid mentions pattern
          style: { color: Colors[colorScheme ?? 'light'].textColor }, // Default color
          renderText: (match) => `@${match.substring(1)}`, // Convert back to @ format for display
        },
        {
          type: "url",
          style: { color: "#007AFF", textDecorationLine: "underline" },
          onPress: handleUrlPress,
        },
      ]}
    >
      {preprocessText()}
    </ParsedText>
  );
};

const styles = StyleSheet.create({
  txtContent: {
    fontSize: 14,
    fontWeight: "400",
  },
});
