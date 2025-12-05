import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import * as Linking from 'expo-linking';
import { getLinkPreview } from 'link-preview-js';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface PreviewData {
  url: string;
  title?: string;
  description?: string;
  images?: string[];
  siteName?: string;
  mediaType?: string;
}

function extractYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  
  return null;
}

// Simple helper to get first available image
function getFirstImageUrl(images: string[] | undefined): string | null {
  return images && images.length > 0 ? images[0] : null;
}

interface LinkPreviewProps {
  url: string;
  onPress?: (url: string) => void;
  style?: any;
  showFullDescription?: boolean;
  maxDescriptionLength?: number;
}

export function LinkPreview({
  url,
  onPress,
  style,
  showFullDescription = false,
  maxDescriptionLength = 150
}: LinkPreviewProps) {
  const colorScheme = useColorScheme();
  const { t } = useTranslation();
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const fetchPreview = async () => {
      try {
        const youtubeId = extractYouTubeVideoId(url);
        
        if (youtubeId) {
          
          const youtubePreview: PreviewData = {
            url,
            title: 'YouTube Video',
            description: 'Watch this video on YouTube',
            siteName: 'YouTube',
            mediaType: 'video',
            images: [
              `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`,
              `https://img.youtube.com/vi/${youtubeId}/mqdefault.jpg`,
              `https://img.youtube.com/vi/${youtubeId}/sddefault.jpg`,
              `https://img.youtube.com/vi/${youtubeId}/default.jpg`
            ]
          };
          
          setPreviewData(youtubePreview);
          
          // Simply use the first image URL
          const imageUrl = getFirstImageUrl(youtubePreview.images);
          
          setImageUrl(imageUrl);
        } else {
          const preview = await getLinkPreview(url, {
            timeout: 6000,
            followRedirects: 'follow'
          }) as PreviewData;
          
          setPreviewData(preview);
          
          // Simply use the first image URL
          const imageUrl = getFirstImageUrl(preview.images);
          
          setImageUrl(imageUrl);
        }
      } catch (error) {
        console.warn('Failed to fetch link preview for:', url, error);
        // Provide fallback data with hostname as title
        setPreviewData({
          url,
          title: new URL(url).hostname,
          description: 'Click to visit this link',
          images: []
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPreview();
  }, [url]);

  const handlePress = () => {
    if (onPress) {
      onPress(url);
    } else {
      Linking.openURL(url).catch(err => console.error('Failed to open URL:', err));
    }
  };

  const handleImageError = () => {
    setImageError(true);
    setImageUrl(null);
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer, style]}>
        <ActivityIndicator size="small" color={Colors[colorScheme ?? 'light'].textColor} />
        <Text style={[styles.loadingText, { color: Colors[colorScheme ?? 'light'].textColor }]}>
          {t('loading')}
        </Text>
      </View>
    );
  }

  if (!previewData) {
    return null;
  }

  const hasImage = (imageUrl || getFirstImageUrl(previewData.images)) && !imageError;
  const displayImageUrl = imageUrl || getFirstImageUrl(previewData.images);
  

  const truncatedDescription = showFullDescription 
    ? previewData.description 
    : previewData.description?.slice(0, maxDescriptionLength) + 
      (previewData.description && previewData.description.length > maxDescriptionLength ? '...' : '');

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { 
          backgroundColor: Colors[colorScheme ?? 'light'].boxBackgroundColor,
          borderColor: Colors[colorScheme ?? 'light'].optionBackgroundColor
        },
        style
      ]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      {hasImage && displayImageUrl && (
        <Image
          source={{ uri: displayImageUrl }}
          style={styles.image}
          resizeMode="cover"
          onError={handleImageError}
          // onLoad={() => console.log('✅ Image loaded successfully:')}
          // onLoadStart={() => console.log('🔄 Image loading started:')}
        />
      )}
      
      <View style={styles.content}>
        {previewData.siteName && (
          <Text 
            style={[styles.siteName, { color: Colors[colorScheme ?? 'light'].secondaryTextColor }]}
            numberOfLines={1}
          >
            {previewData.siteName}
          </Text>
        )}
        
        {previewData.title && (
          <Text 
            style={[styles.title, { color: Colors[colorScheme ?? 'light'].textColor }]}
            numberOfLines={2}
          >
            {previewData.title}
          </Text>
        )}
        
        {truncatedDescription && (
          <Text 
            style={[styles.description, { color: Colors[colorScheme ?? 'light'].secondaryTextColor }]}
            numberOfLines={showFullDescription ? undefined : 3}
          >
            {truncatedDescription}
          </Text>
        )}
        
        <Text 
          style={[styles.url, { color: Colors[colorScheme ?? 'light'].secondaryTextColor }]}
          numberOfLines={1}
        >
          {new URL(url).hostname}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    marginVertical: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    minHeight: 80,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
  },
  image: {
    width: '100%',
    height: 200,
  },
  content: {
    padding: 16,
  },
  siteName: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    lineHeight: 22,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  url: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});

export default LinkPreview;
