// filepath: utils/image.ts
// Utilities for image/thumbnail handling, prefetching, and blur hash conversion
// Used by VideoWithSkeleton for thumbnail optimization

import { Image } from 'react-native';

/**
 * Prefetch an image to warm up the cache
 * Returns a promise that resolves when the image is cached
 */
export const prefetchImage = async (uri: string): Promise<boolean> => {
  try {
    await Image.prefetch(uri);
    return true;
  } catch (error) {
    console.warn('[Image Utils] Failed to prefetch image:', uri, error);
    return false;
  }
};

/**
 * Prefetch multiple images in parallel
 * Returns array of results (true for success, false for failure)
 */
export const prefetchImages = async (uris: string[]): Promise<boolean[]> => {
  const promises = uris.map(uri => prefetchImage(uri));
  return Promise.all(promises);
};

/**
 * Get image dimensions from URI
 * Returns { width, height } or null if failed
 */
export const getImageDimensions = (
  uri: string
): Promise<{ width: number; height: number } | null> => {
  return new Promise((resolve) => {
    Image.getSize(
      uri,
      (width, height) => {
        resolve({ width, height });
      },
      (error) => {
        console.warn('[Image Utils] Failed to get image dimensions:', uri, error);
        resolve(null);
      }
    );
  });
};

/**
 * Calculate aspect ratio from dimensions
 */
export const calculateAspectRatio = (
  width: number,
  height: number
): number | null => {
  if (width <= 0 || height <= 0 || !isFinite(width) || !isFinite(height)) {
    return null;
  }
  return width / height;
};

/**
 * Get aspect ratio from image URI
 * Returns aspect ratio (width/height) or null if failed
 */
export const getImageAspectRatio = async (
  uri: string
): Promise<number | null> => {
  const dimensions = await getImageDimensions(uri);
  if (!dimensions) return null;
  return calculateAspectRatio(dimensions.width, dimensions.height);
};

/**
 * Decode a blurhash string to a base64 data URI
 * Note: This is a placeholder. For actual implementation, you would need
 * a blurhash library like 'react-native-blurhash' or 'blurhash'
 * 
 * @param blurhash - The blurhash string
 * @param width - Desired width of the decoded image
 * @param height - Desired height of the decoded image
 * @returns Base64 data URI or null if failed
 */
export const blurhashToDataUri = (
  blurhash: string,
  width: number = 32,
  height: number = 32
): string | null => {
  // Placeholder implementation
  // In production, you would use a library like:
  // import { decode } from 'blurhash';
  // const pixels = decode(blurhash, width, height);
  // Then convert pixels to base64 data URI
  
  console.warn('[Image Utils] blurhashToDataUri not fully implemented. Install react-native-blurhash for production use.');
  return null;
};

/**
 * Check if an image URI is valid and accessible
 * Useful for validating thumbnail URLs before using them
 */
export const isImageAccessible = async (uri: string): Promise<boolean> => {
  if (!uri || typeof uri !== 'string') {
    return false;
  }

  try {
    // Use prefetch as a way to validate the image
    await Image.prefetch(uri);
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Generate a thumbnail URL from a video URL
 * This is API/backend specific - adjust based on your video service
 * 
 * @param videoUrl - The video URL
 * @param time - Time in seconds to extract thumbnail from (default: 0)
 * @returns Thumbnail URL or null
 */
export const getVideoThumbnailUrl = (
  videoUrl: string,
  time: number = 0
): string | null => {
  // Placeholder - adjust based on your video CDN/backend
  // Some CDNs provide automatic thumbnail generation:
  // - Cloudflare Stream: videoUrl + '/thumbnails/thumbnail.jpg?time=0s'
  // - Mux: 'https://image.mux.com/{PLAYBACK_ID}/thumbnail.jpg?time=0'
  
  // For now, return null - implement based on your backend
  console.warn('[Image Utils] getVideoThumbnailUrl not implemented. Configure based on your video CDN.');
  return null;
};

/**
 * Batch prefetch images with concurrency control
 * Useful for prefetching many thumbnails without overwhelming the device
 * 
 * @param uris - Array of image URIs to prefetch
 * @param concurrency - Max number of simultaneous prefetch operations
 */
export const batchPrefetchImages = async (
  uris: string[],
  concurrency: number = 3
): Promise<void> => {
  const chunks: string[][] = [];
  
  // Split into chunks
  for (let i = 0; i < uris.length; i += concurrency) {
    chunks.push(uris.slice(i, i + concurrency));
  }
  
  // Process chunks sequentially, but items within chunks in parallel
  for (const chunk of chunks) {
    await Promise.all(chunk.map(uri => prefetchImage(uri)));
  }
};
