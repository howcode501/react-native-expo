import { IMAGE_CONSTANTS } from '@/constants/imageConstants';
import { Buffer } from 'buffer';
import React, { useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';

const { BUCKET_NAME, IMAGE_HANDLER } = IMAGE_CONSTANTS;

export const SmartImageSmall = ({ imgKey, width = 40, height = 40 }) => {
  // Handle undefined, null, or empty imgKey
  if (!imgKey || typeof imgKey !== 'string') {
    return (
      <View style={[styles.img, { backgroundColor: '#E0E0E0', width, height }]} />
    );
  }

  // If it's already a complete URL (direct S3 URL), use it directly
  if (imgKey.startsWith('http://') || imgKey.startsWith('https://')) {
    imgKey = imgKey.split('.com/')[1] || '';
    if(imgKey.startsWith(BUCKET_NAME)){
      imgKey = imgKey.split(BUCKET_NAME + '/')[1] || '';
    }
  }
 

  const uri = useMemo(() => {
    const imageRequest = JSON.stringify({
      bucket: BUCKET_NAME,
      key: imgKey,
      edits: {
        resize: {
          width: 80, // Use 2x for better quality on high-DPI screens
          height: 80,
          fit: 'cover',
        },
      },
    });

    const encoded = Buffer.from(imageRequest).toString('base64');
    return `${IMAGE_HANDLER}/${encoded}`;
  }, [imgKey, width, height]);

  return <Image source={{ uri }} style={[styles.img, { width, height }]} />;
};

const styles = StyleSheet.create({
  img: {
    borderRadius: 100,
  },
});
