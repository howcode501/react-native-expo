import { Buffer } from 'buffer';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import axios from '../axios';

// Types for the new upload service
interface IGetPresignedUrlRequest {
  media_type: 'posts' | 'questions' | 'avatars' | 'events' | 'offers' | 'photos' | 'attachments' | 'tech_report' | 'feed_report' | 'video';
  ext: 'png' | 'mp4' | 'mov' | 'avi' | 'mkv';
  width: number;
  height: number;
}

interface IGetPresignedUrlResponse {
  presigned_url: string;
  s3_path: string;
  expires_in: number;
}

interface IImageUploadData {
  uri: string;
  width: number;
  height: number;
}

interface IImageUploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

interface IImageUploadResult {
  s3Url: string;
  success: boolean;
  error?: string;
}

// Service for getting presigned URLs
export const getPresignedUrl = async (data: IGetPresignedUrlRequest): Promise<IGetPresignedUrlResponse> => {
  // Use the correct API endpoint and format
  const response = await axios.post('/api/v1/utils/get_presigned', {
    media_type: data.media_type,
    ext: data.ext,
    width: data.width,
    height: data.height
  });
  
  return response.data;
};

// Upload image to S3 using presigned URL (exact same approach as original putUploadImage)
export const uploadImageToS3 = async (
  presignedUrl: string,
  imageUri: string,
  onProgress?: (progress: IImageUploadProgress) => void
): Promise<void> => {
  try {
    
    // Convert HEIC to JPEG before upload if needed
    let processedUri = imageUri;
    let finalContentType = 'image/png';
    
    // Check if the image is HEIC format and convert it
    if (imageUri.toLowerCase().includes('.heic') || imageUri.toLowerCase().includes('.heif')) {
      try {
        const manipulatedImage = await manipulateAsync(
          imageUri,
          [], // No transformations, just convert format
          { 
            format: SaveFormat.JPEG,
            compress: 0.8 // Maintain good quality
          }
        );
        processedUri = manipulatedImage.uri;
        finalContentType = 'image/jpeg';
      } catch (conversionError) {
        // Fall back to original URI and force JPEG content-type for S3 compatibility
        finalContentType = 'image/jpeg';
      }
    } else if (imageUri.toLowerCase().includes('.png')) {
      finalContentType = 'image/png';
    } else {
      finalContentType = 'image/jpeg';
    }
    
    // Use EXACTLY the same approach as original convertToByte function
    const response = await fetch(processedUri);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status}`);
    }
    
    const blob = await response.blob();

    if (blob.size === 0) {
      throw new Error('Image blob is empty');
    }
    
    // Convert using FileReader (non-blocking approach)
    const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Yield control to allow UI updates
        setTimeout(() => resolve(reader.result as ArrayBuffer), 0);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(blob);
    });
    
    // Small yield to keep UI responsive
    await new Promise(resolve => setTimeout(resolve, 0));
    
    // Convert to Buffer (exactly like original)
    const imageBuffer = Buffer.from(arrayBuffer);
    // Determine content type - force JPEG for HEIC files, PNG for others
    let contentType = finalContentType;
    
    const uploadResponse = await axios.put(presignedUrl, imageBuffer, {
      skipAuth: true,
      headers: {
        'Content-Type': contentType,
      },
      onUploadProgress: onProgress ? (progressEvent) => {
        const total = progressEvent.total || 0;
        const loaded = progressEvent.loaded || 0;
        const percentage = total > 0 ? Math.round((loaded * 100) / total) : 0;
        
        onProgress({
          loaded,
          total,
          percentage
        });
      } : undefined,
    });
    
    // Yield control after upload to allow UI updates
    await new Promise(resolve => setTimeout(resolve, 0));
  } catch (error: any) {
    throw new Error('Failed to upload image to S3');
  }
};

// Complete image upload process for a single image
export const processImageUpload = async (
  imageData: IImageUploadData,
  mediaType: 'posts' | 'questions' | 'photos',
  onProgress?: (progress: IImageUploadProgress) => void
): Promise<IImageUploadResult> => {
  try {
    // Step 1: Get presigned URL
    const presignedData = await getPresignedUrl({
      media_type: mediaType,
      ext: 'png',
      width: imageData.width,
      height: imageData.height,
    });

    // Step 2: Upload to S3 with progress tracking (pass URI directly)
    await uploadImageToS3(presignedData.presigned_url, imageData.uri, onProgress);

    // Step 3: Return the final S3 URL (without query parameters)
    const s3Url = presignedData.presigned_url.split('?')[0];

    return {
      s3Url,
      success: true,
    };
  } catch (error) {
    return {
      s3Url: '',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};

// Process multiple images upload with PARALLEL uploads and individual progress tracking
export const processMultipleImageUpload = async (
  images: IImageUploadData[],
  mediaType: 'posts' | 'questions' | 'photos',
  onImageProgress?: (imageIndex: number, progress: IImageUploadProgress) => void,
  onOverallProgress?: (completed: number, total: number) => void
): Promise<IImageUploadResult[]> => {
  
  // Create upload promises for all images simultaneously (truly parallel)
  const uploadPromises = images.map(async (imageData, index) => {
    // Yield control immediately to allow other operations
    await new Promise(resolve => setTimeout(resolve, index * 10)); // Stagger start times slightly
    
    const result = await processImageUpload(
      imageData,
      mediaType,
      (progress) => {
        if (onImageProgress) {
          // Dispatch progress updates asynchronously
          setTimeout(() => onImageProgress(index, progress), 0);
        }
      }
    );
    
    // Notify overall progress when each upload completes
    if (onOverallProgress) {
      // This will be called each time an upload completes, not in order
    }
    
    if (!result.success) {
    } else {
    }
    
    return result;
  });
  
  // Wait for all uploads to complete in parallel
  const results = await Promise.all(uploadPromises);
  
  const successfulUploads = results.filter(r => r.success).length;
  
  // Final overall progress notification
  if (onOverallProgress) {
    onOverallProgress(images.length, images.length);
  }
  
  return results;
};

// Helper function to check if all uploads were successful
export const areAllUploadsSuccessful = (results: IImageUploadResult[]): boolean => {
  return results.every(result => result.success);
};

// Extract successful S3 URLs from upload results
export const getSuccessfulS3Urls = (results: IImageUploadResult[]): string[] => {
  return results
    .filter(result => result.success)
    .map(result => result.s3Url);
};

// ============ VIDEO UPLOAD SERVICES ============

interface IVideoUploadData {
  uri: string;
  width: number;
  height: number;
}

interface IVideoUploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

interface IVideoUploadResult {
  s3Url: string;
  success: boolean;
  error?: string;
}

// Upload video to S3 using presigned URL
export const uploadVideoToS3 = async (
  presignedUrl: string,
  videoUri: string,
  onProgress?: (progress: IVideoUploadProgress) => void,
  abortSignal?: AbortSignal
): Promise<void> => {
  try {
    // Check if already aborted
    if (abortSignal?.aborted) {
      throw new Error('Upload cancelled');
    }

    // Fetch the video file
    const response = await fetch(videoUri);
    if (!response.ok) {
      throw new Error(`Failed to fetch video: ${response.status}`);
    }
    
    const blob = await response.blob();

    if (blob.size === 0) {
      throw new Error('Video blob is empty');
    }
    
    // Check if aborted before conversion
    if (abortSignal?.aborted) {
      throw new Error('Upload cancelled');
    }
    
    // Convert blob to buffer
    const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        setTimeout(() => resolve(reader.result as ArrayBuffer), 0);
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(blob);
    });
    
    await new Promise(resolve => setTimeout(resolve, 0));
    
    // Check if aborted after conversion
    if (abortSignal?.aborted) {
      throw new Error('Upload cancelled');
    }
    
    const videoBuffer = Buffer.from(arrayBuffer);
    
    // Determine content type based on file extension
    let contentType = 'video/mp4';
    if (videoUri.toLowerCase().includes('.mov')) {
      contentType = 'video/quicktime';
    } else if (videoUri.toLowerCase().includes('.avi')) {
      contentType = 'video/x-msvideo';
    } else if (videoUri.toLowerCase().includes('.mkv')) {
      contentType = 'video/x-matroska';
    }
    
    await axios.put(presignedUrl, videoBuffer, {
      skipAuth: true,
      signal: abortSignal,
      headers: {
        'Content-Type': contentType,
      },
      onUploadProgress: onProgress ? (progressEvent) => {
        const total = progressEvent.total || 0;
        const loaded = progressEvent.loaded || 0;
        const percentage = total > 0 ? Math.round((loaded * 100) / total) : 0;
        
        onProgress({
          loaded,
          total,
          percentage
        });
      } : undefined,
    });
    
    await new Promise(resolve => setTimeout(resolve, 0));
  } catch (error: any) {
    if (error?.message === 'Upload cancelled' || error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      throw new Error('Upload cancelled');
    }
    throw new Error('Failed to upload video to S3');
  }
};

// Complete video upload process
export const processVideoUpload = async (
  videoData: IVideoUploadData,
  onProgress?: (progress: IVideoUploadProgress) => void,
  abortSignal?: AbortSignal
): Promise<IVideoUploadResult> => {
  try {
    // Get file extension from URI
    const ext = videoData.uri.toLowerCase().includes('.mov') ? 'mov' : 'mp4';
    
    // Step 1: Get presigned URL
    const presignedData = await getPresignedUrl({
      media_type: 'posts',
      ext: ext as 'mp4' | 'mov',
      width: videoData.width,
      height: videoData.height,
    });

    // Step 2: Upload to S3 with progress tracking
    await uploadVideoToS3(presignedData.presigned_url, videoData.uri, onProgress, abortSignal);

    // Step 3: Return the final S3 URL (without query parameters)
    const s3Url = presignedData.presigned_url.split('?')[0];

    return {
      s3Url,
      success: true,
    };
  } catch (error: any) {
    if (error?.message === 'Upload cancelled') {
      return {
        s3Url: '',
        success: false,
        error: 'Upload cancelled',
      };
    }
    return {
      s3Url: '',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
};
