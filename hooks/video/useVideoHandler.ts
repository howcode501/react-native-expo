import { processVideoUpload } from '@/axios/services/uploadService';
import {
  cancelVideoUpload,
  clearVideoData,
  selectIsVideoUploaded,
  selectIsVideoUploading,
  selectUploadedVideoS3Url,
  selectVideoData,
  setVideoCompressedUri,
  setVideoTrimmedUri,
  setVideoUploadComplete,
  setVideoUploadError,
  setVideoUploadStart,
  updateVideoUploadProgress
} from '@/redux/slices/videoSlice/VideoSlice';
import { IVideoData } from '@/redux/slices/videoSlice/types';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { Video } from 'react-native-compressor';
import { useAppDispatch, useAppSelector } from '../redux/useRedux';

export const useVideoHandler = () => {
  const dispatch = useAppDispatch();
  const videoData = useAppSelector(selectVideoData);
  const isVideoUploaded = useAppSelector(selectIsVideoUploaded);
  const uploadedS3Url = useAppSelector(selectUploadedVideoS3Url);
  const isVideoUploading = useAppSelector(selectIsVideoUploading);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Get video metadata from ImagePicker asset
  const getVideoMetadata = useCallback(async (asset: ImagePicker.ImagePickerAsset) => {
    try {
      // ImagePicker provides duration in milliseconds, convert to seconds
      const durationInMs = asset.duration || 0;
      const duration = durationInMs / 1000; // Convert to seconds
      const width = asset.width || 1920;
      const height = asset.height || 1080;
      
      return { duration, width, height };
    } catch (error) {
      console.error('Error getting video metadata:', error);
      // Fallback values
      return { duration: 0, width: 1920, height: 1080 };
    }
  }, []);

  // Compress video using react-native-compressor
  const compressVideo = useCallback(async (inputUri: string): Promise<string> => {
    try {
      // Use react-native-compressor for H.264 compression
      const compressedUri = await Video.compress(
        inputUri,
        {
          compressionMethod: 'auto', // Auto selects best method
          minimumFileSizeForCompress: 0, // Always compress
        },
        (progress) => {
          // Progress callback - can be used to show compression progress
        }
      );
      
      return compressedUri;
    } catch (error) {
      console.error('Error compressing video:', error);
      throw error;
    }
  }, []);

  // Pick video from library
  const pickVideo = useCallback(async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        
        // Get video metadata from asset
        const metadata = await getVideoMetadata(asset);
        
        // Check duration constraints
        if (metadata.duration < 1) {
          Alert.alert('Error', 'Video must be at least 1 second long');
          return null;
        }
        
        if (metadata.duration > 120) {
          Alert.alert('Error', 'Video must be no longer than 2 minutes');
          return null;
        }

        // DON'T store in Redux yet - we'll store it after trimming
        // Just return the data so the trim editor can be opened
        const newVideoData: IVideoData = {
          uri: asset.uri,
          width: metadata.width,
          height: metadata.height,
          duration: metadata.duration,
          uploadState: {
            isUploading: false,
            progress: 0,
          },
        };

        return newVideoData;
      }
      
      return null;
    } catch (error) {
      console.error('Error picking video:', error);
      Alert.alert('Error', 'Failed to pick video');
      return null;
    }
  }, [getVideoMetadata]);

  // Process trimmed video (compress and upload)
  const processTrimmedVideo = useCallback(async (
    trimmedUri: string,
    startTime: number,
    endTime: number,
    originalWidth: number,
    originalHeight: number
  ) => {
    setIsProcessing(true);
    dispatch(setVideoTrimmedUri(trimmedUri));

    try {
      // Step 1: Compress the trimmed video using react-native-compressor
      const compressedUri = await compressVideo(trimmedUri);
      dispatch(setVideoCompressedUri(compressedUri));
      dispatch(setVideoUploadStart());
      
      // Create new AbortController for this upload
      abortControllerRef.current = new AbortController();
      
      const uploadData = {
        uri: compressedUri,
        width: originalWidth,
        height: originalHeight,
      };
      const result = await processVideoUpload(
        uploadData,
        (progress) => {
          dispatch(updateVideoUploadProgress(progress.percentage));
        },
        abortControllerRef.current.signal
      );
      
      if (result.success && result.s3Url) {
        ('Upload successful! Dispatching setVideoUploadComplete...');
        dispatch(setVideoUploadComplete(result.s3Url));
      } else {
        console.error('Upload failed:', result.error);
        if (result.error === 'Upload cancelled') {
          dispatch(cancelVideoUpload());
        } else {
          dispatch(setVideoUploadError(result.error || 'Upload failed'));
          Alert.alert('Upload Error', 'Failed to upload video. Please try again.');
        }
      }
      
      return result.success;
    } catch (error) {
      dispatch(setVideoUploadError('Processing failed'));
      Alert.alert('Error', 'Failed to process video. Please try again.');
      return false;
    } finally {
      setIsProcessing(false);
      abortControllerRef.current = null;
    }
  }, [dispatch, compressVideo]);

  // Cancel upload
  const cancelUpload = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      dispatch(cancelVideoUpload());
    }
  }, [dispatch]);

  // Clear video
  const clearVideo = useCallback(() => {
    // Cancel any ongoing upload
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    dispatch(clearVideoData());
  }, [dispatch]);

  return {
    videoData,
    isVideoUploaded,
    uploadedS3Url,
    isVideoUploading,
    isProcessing,
    pickVideo,
    processTrimmedVideo,
    cancelUpload,
    clearVideo,
  };
};
