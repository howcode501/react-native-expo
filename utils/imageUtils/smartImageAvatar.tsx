import { Buffer } from 'buffer';
import { useMemo } from 'react';
import { Image, StyleSheet } from 'react-native';
import { IMAGE_CONSTANTS } from '@/constants/imageConstants';

const { BUCKET_NAME, IMAGE_HANDLER } = IMAGE_CONSTANTS;
export const SmartImageAvatar = ({ imgKey }: any) => {
  
  const uri = useMemo(() => {
    // Handle null, undefined, or empty imgKey
    if (!imgKey || typeof imgKey !== 'string') {
      return '';
    }

    // If it doesn't contain .com, it might be a direct image URL or invalid
    if (!imgKey.includes('.com')) {
      return imgKey; // Return as-is if no .com found
    }

    // Split by .com and check if we have the expected structure
    const splitByCom = imgKey.split('.com');
    if (splitByCom.length < 2 || !splitByCom[1]) {
      return imgKey; // Return original if split doesn't work as expected
    }

    let url = '';
    const afterCom = splitByCom[1];
    
    // Check if the URL contains our bucket name
    if (afterCom.slice(1).startsWith(BUCKET_NAME)) {
      const splitByBucket = imgKey.split('.com/' + BUCKET_NAME);
      if (splitByBucket.length >= 2 && splitByBucket[1]) {
        url = splitByBucket[1].slice(1);
      } else {
        return imgKey; // Return original if bucket split fails
      }
    } else {
      url = afterCom.slice(1); // Remove the leading slash
    }

    // If we don't have a valid URL path, return the original
    if (!url) {
      return imgKey;
    }

    try {
      const imageRequest = JSON.stringify({
        bucket: BUCKET_NAME,
        key: url,
        edits: {
          resize: {
            width: 300,
            height: 300,
            fit: 'cover',
          },
        },
      });

      const encoded = Buffer.from(imageRequest).toString('base64');
      const finalUri = `${IMAGE_HANDLER}/${encoded}`;
      return finalUri;
    } catch (error) {
      return imgKey; // Return original URL as fallback
    }
  }, [imgKey]);
 

  // Don't render anything if uri is empty
  if (!uri) {
    return null;
  }

  return <Image source={{ uri }} style={styles.img} />;
};

const styles = StyleSheet.create({
  img: {
    width: 40,
    height: 40,
    borderRadius: 20, // Fixed: Should be 20 for a 40x40 image to be circular
    resizeMode: 'cover', // Fixed: Changed from 'contain' to 'cover' for better avatar display
  },
});
