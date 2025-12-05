import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { openURLInBrowser } from '@/utils/urlBrowser';
import { detectURLs, parseTextWithURLs } from '@/utils/urlDetection';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinkPreview } from './LinkPreview';

interface SmartTextWithLinksProps {
  text: string;
  hasExistingMedia?: boolean; // If true, only show clickable links, no previews
  showPreview?: boolean; // Force preview on/off
  maxPreviewLength?: number;
  style?: any;
  textStyle?: any;
  onLinkPress?: (url: string) => void;
}

/**
 * Component that intelligently handles text with URLs
 * Shows full previews when no media exists, or just clickable links when media is present
 */
export function SmartTextWithLinks({
  text,
  hasExistingMedia = false,
  showPreview,
  maxPreviewLength = 100,
  style,
  textStyle,
  onLinkPress,
}: SmartTextWithLinksProps) {
  const colorScheme = useColorScheme();
  const detectedURLs = detectURLs(text);
  
  // Determine if we should show preview based on props and media presence
  const shouldShowPreview = showPreview !== undefined 
    ? showPreview 
    : !hasExistingMedia && detectedURLs.length > 0;

  const handleLinkPress = async (url: string) => {
    if (onLinkPress) {
      onLinkPress(url);
    } else {
      await openURLInBrowser(url);
    }
  };

  const styles = createStyles(colorScheme ?? 'light');

  // If no URLs detected, just render plain text
  if (detectedURLs.length === 0) {
    return (
      <View style={style}>
        <Text style={[styles.text, textStyle]}>{text}</Text>
      </View>
    );
  }

  // Parse text into segments (text and URLs)
  const textSegments = parseTextWithURLs(text);
  const firstUrl = detectedURLs[0]?.url;

  return (
    <View style={style}>
      {/* Render text with clickable URLs */}
      <View style={styles.textContainer}>
        {textSegments.map((segment, index) => {
          if (segment.type === 'url' && segment.url) {
            return (
              <TouchableOpacity
                key={index}
                onPress={() => handleLinkPress(segment.url!)}
                activeOpacity={0.7}
              >
                <Text style={[styles.text, styles.linkText, textStyle]}>
                  {segment.content}
                </Text>
              </TouchableOpacity>
            );
          } else {
            return (
              <Text key={index} style={[styles.text, textStyle]}>
                {segment.content}
              </Text>
            );
          }
        })}
      </View>

      {/* Show preview only if conditions are met */}
      {shouldShowPreview && firstUrl && (
        <LinkPreview
          url={firstUrl}
          onPress={handleLinkPress}
          maxDescriptionLength={maxPreviewLength}
          style={styles.previewContainer}
        />
      )}
    </View>
  );
}

interface ClickableLinkProps {
  url: string;
  children: string;
  style?: any;
  onPress?: (url: string) => void;
}

/**
 * Simple clickable link component for inline use
 */
export function ClickableLink({ url, children, style, onPress }: ClickableLinkProps) {
  const colorScheme = useColorScheme();
  const styles = createStyles(colorScheme ?? 'light');

  const handlePress = async () => {
    if (onPress) {
      onPress(url);
    } else {
      await openURLInBrowser(url);
    }
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <Text style={[styles.linkText, style]}>{children}</Text>
    </TouchableOpacity>
  );
}

interface ConditionalUrlPreviewProps {
  text: string;
  media?: any[]; // Array of media items (images, videos, etc.)
  onLinkPress?: (url: string) => void;
  style?: any;
  textStyle?: any;
}

/**
 * High-level component that automatically determines preview behavior based on media presence
 */
export function ConditionalUrlPreview({
  text,
  media,
  onLinkPress,
  style,
  textStyle,
}: ConditionalUrlPreviewProps) {
  const hasMedia = media && media.length > 0;
  
  return (
    <SmartTextWithLinks
      text={text}
      hasExistingMedia={hasMedia}
      showPreview={!hasMedia} // Only show preview when no media
      onLinkPress={onLinkPress}
      style={style}
      textStyle={textStyle}
    />
  );
}

const createStyles = (colorScheme: 'light' | 'dark') => StyleSheet.create({
  textContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
    color: Colors[colorScheme].textColor,
  },
  linkText: {
    color: Colors[colorScheme].linkColor,
    textDecorationLine: 'underline',
  },
  previewContainer: {
    marginTop: 12,
  },
});