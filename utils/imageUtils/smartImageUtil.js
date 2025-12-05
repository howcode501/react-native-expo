import { Buffer } from 'buffer';
import React, { useMemo } from 'react';
import { Image } from 'react-native';
import { IMAGE_CONSTANTS } from '@/constants/imageConstants';

const { BUCKET_NAME, IMAGE_HANDLER } = IMAGE_CONSTANTS;
export const SmartImageUtil = ({ imgKey, width, height, borderRadius, resizeMode = 'cover', onLoad, onError, style }) => {
  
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
          width: width * 2.0,
          height: height * 2.0,
          fit: resizeMode === 'contain' ? 'inside' : 'cover',
        },
      },
    });

    const encoded = Buffer.from(imageRequest).toString('base64');
    return `${IMAGE_HANDLER}/${encoded}`;
  }, [imgKey]);

  return (
    <Image 
      source={{ uri }} 
      style={[{ width, height: height, borderRadius }, style]} 
      resizeMode={resizeMode}
      onLoad={onLoad}
      onError={onError}
    />
  );
};
