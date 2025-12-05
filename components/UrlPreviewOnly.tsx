import { openURLInBrowser } from '@/utils/urlBrowser';
import { getFirstURL } from '@/utils/urlDetection';
import React from 'react';
import { View } from 'react-native';
import { LinkPreview } from './LinkPreview';

interface UrlPreviewOnlyProps {
  text: string;
  onLinkPress?: (url: string) => void;
  style?: any;
  maxPreviewLength?: number;
}

/**
 * Component that only shows URL preview cards without any text content
 * Used in media sections of posts/questions/conf
 */
export function UrlPreviewOnly({
  text,
  onLinkPress,
  style,
  maxPreviewLength = 100,
}: UrlPreviewOnlyProps) {
  const firstUrl = getFirstURL(text);

  const handleLinkPress = async (url: string) => {
    if (onLinkPress) {
      onLinkPress(url);
    } else {
      await openURLInBrowser(url);
    }
  };

  // Only show if URL is detected
  if (!firstUrl) {
    return null;
  }

  return (
    <View style={style}>
      <LinkPreview
        url={firstUrl}
        onPress={handleLinkPress}
        maxDescriptionLength={maxPreviewLength}
      />
    </View>
  );
}