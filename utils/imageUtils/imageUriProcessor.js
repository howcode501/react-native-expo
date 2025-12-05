import { Buffer } from 'buffer';
import { IMAGE_CONSTANTS } from '../../constants/imageConstants';

const { BUCKET_NAME, IMAGE_HANDLER } = IMAGE_CONSTANTS;

/**
 * Processes an image URL to generate a CloudFront URL with specified dimensions
 * @param {string} imgKey - The S3 image URL
 * @param {number} width - Desired width
 * @param {number} height - Desired height
 * @param {string} fit - Resize fit mode ('cover' or 'contain')
 * @returns {string|null} - Processed CloudFront URL or null if invalid input
 */
export const getProcessedImageUri = (imgKey, width = 400, height = 400, fit = 'cover') => {
  if (!imgKey) return null;
  
  let url = '';
  if (imgKey?.split('.com')[1]?.slice(1)?.startsWith(BUCKET_NAME)) {
    url = imgKey?.split('.com/' + BUCKET_NAME)[1].slice(1);
  } else {
    url = imgKey?.split('.com/')[1];
  }

  const imageRequest = JSON.stringify({
    bucket: BUCKET_NAME,
    key: url,
    edits: {
      resize: {
        width: width * 2.0,
        height: height * 2.0,
        fit: fit === 'contain' ? 'inside' : 'cover',
      },
    },
  });

  const encoded = Buffer.from(imageRequest).toString('base64');
  return `${IMAGE_HANDLER}/${encoded}`;
};
