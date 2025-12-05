import RemoveMediaIcon from '@/assets/svg/remove-media-icon';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { UploadProgressIndicator } from './UploadProgressIndicator';
import AutoWidthImage from './auto_width_image';

interface ImageWithUploadProgressProps {
  uri: string;
  uploadProgress?: number; // 0-100, undefined means not uploading
  isUploading?: boolean;
  isMultiple?: boolean;
  totalImages?: number;
  onRemove?: () => void;
  onPress?: () => void;
  style?: any;
  useFixedSize?: boolean; // New prop to force fixed sizing instead of AutoWidthImage
  maxHeight?: number; // Maximum height for the image (passed to AutoWidthImage)
}

export const ImageWithUploadProgress: React.FC<ImageWithUploadProgressProps> = ({
  uri,
  uploadProgress = 0,
  isUploading = false,
  isMultiple = false,
  totalImages = 1,
  onRemove,
  onPress,
  style,
  useFixedSize = false,
  maxHeight,
}) => {
  const colorScheme = useColorScheme() ?? 'dark';

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        onPress={onPress}
        disabled={isUploading}
        style={styles.imageContainer}
      >
        {useFixedSize ? (
          <Image
            source={{ uri }}
            style={[
              style,
              {
                borderRadius: 10,
                opacity: isUploading ? 0.7 : 1,
              },
            ]}
            resizeMode="cover"
          />
        ) : (
          <AutoWidthImage
            source={{ uri }}
            isMultipleImages={isMultiple}
            totalImages={totalImages}
            maxHeight={maxHeight}
            style={[
              styles.image,
              {
                borderRadius: 10,
                opacity: isUploading ? 0.7 : 1,
              },
            ]}
          />
        )}
        
        {/* Upload progress overlay - show only when actively uploading and not complete */}
        {isUploading && uploadProgress < 100 && (
          <View style={styles.progressOverlay}>
            <UploadProgressIndicator 
              progress={uploadProgress} 
              size={50}
              strokeWidth={3}
              isUploading={isUploading}
            />
          </View>
        )}
      </TouchableOpacity>

      {/* Remove button */}
      {onRemove && (
        <TouchableOpacity
          onPress={onRemove}
          style={[
            styles.removeButton,
            {
              backgroundColor: Colors[colorScheme].backgroundColor,
            },
          ]}
          disabled={isUploading}
        >
          <RemoveMediaIcon
            width={16}
            height={16}
            color={Colors[colorScheme].textColor}
          />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    borderRadius: 10,
  },
  progressOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 10,
  },
  removeButton: {
    position: 'absolute',
    top: -12,
    right: -12,
    borderRadius: 10,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});