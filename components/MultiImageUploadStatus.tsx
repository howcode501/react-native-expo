import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { UploadProgressIndicator } from './UploadProgressIndicator';
import { useTranslation } from 'react-i18next';
interface MultiImageUploadStatusProps {
  totalImages: number;
  uploadedImages: number;
  isUploading: boolean;
  uploadProgress: number; // Overall progress 0-100
}

export const MultiImageUploadStatus: React.FC<MultiImageUploadStatusProps> = ({
  totalImages,
  uploadedImages,
  isUploading,
  uploadProgress,
}) => {
  const colorScheme = useColorScheme() ?? 'dark';
 const { t } = useTranslation();
  if (totalImages <= 1) {
    return null; // Don't show for single images
  }

  return (
    <View style={styles.container}>
      <UploadProgressIndicator
        progress={uploadProgress}
        size={50}
        strokeWidth={3}
        showPercentage={false}
        isUploading={isUploading}
      />
      <View style={styles.textContainer}>
        <Text style={[styles.statusText, { color: Colors[colorScheme].textColor }]}>
          {uploadedImages}/{totalImages} uploaded
        </Text>
        {isUploading && (
          <Text style={[styles.uploadingText, { color: Colors[colorScheme].buttonBackgroundColor }]}>
            {t('loading')}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginVertical: 10,
  },
  textContainer: {
    marginLeft: 12,
    flex: 1,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  uploadingText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
});