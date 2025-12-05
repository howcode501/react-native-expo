import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { openURLInBrowser } from '@/utils/urlBrowser';
import { parseTextWithURLs } from '@/utils/urlDetection';
import React from 'react';
import { Text } from 'react-native';

interface ClickableTextProps {
  text: string;
  style?: any;
  onLinkPress?: (url: string) => void;
  numberOfLines?: number;
}

/**
 * Component that renders text with clickable URL links
 * URLs appear as blue underlined text that opens in browser when tapped
 */
export function ClickableText({
  text,
  style,
  onLinkPress,
  numberOfLines,
}: ClickableTextProps) {
  const colorScheme = useColorScheme();
  
  const handleLinkPress = async (url: string) => {
    if (onLinkPress) {
      onLinkPress(url);
    } else {
      await openURLInBrowser(url);
    }
  };

  // Parse text into segments (text and URLs)
  const textSegments = parseTextWithURLs(text);

  // If no URLs, return regular text
  if (textSegments.length === 1 && textSegments[0].type === 'text') {
    return (
      <Text style={style} numberOfLines={numberOfLines}>
        {text}
      </Text>
    );
  }

  // Render text with clickable links
  return (
    <Text style={style} numberOfLines={numberOfLines}>
      {textSegments.map((segment, index) => {
        if (segment.type === 'url' && segment.url) {
          return (
            <Text
              key={index}
              style={[
                style,
                {
                  color: Colors[colorScheme ?? 'light'].linkColor,
                  textDecorationLine: 'underline',
                }
              ]}
              onPress={() => handleLinkPress(segment.url!)}
            >
              {segment.content}
            </Text>
          );
        } else {
          return (
            <Text key={index} style={style}>
              {segment.content}
            </Text>
          );
        }
      })}
    </Text>
  );
}