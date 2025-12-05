import { processMultipleImageUpload } from '@/axios/services/uploadService';
import {
  appendImagesData,
  removeImageData,
  selectAllImagesUploaded,
  selectImagesData,
  selectUploadedS3Urls,
  setImagesData,
  setImageUploadComplete,
  setImageUploadError,
  setImageUploadStart,
  updateImageUploadProgress,
} from '@/redux/slices/imageSlice/ImageSlice';
import { IImageData } from '@/redux/slices/imageSlice/types';
import store from '@/redux/Store'; // Import the store
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect } from 'react';
import { Alert } from 'react-native';
import { useAppDispatch, useAppSelector } from '../redux/useRedux';

export const useEnhancedImagePicker = () => {
  const dispatch = useAppDispatch();
  const imagesData = useAppSelector(selectImagesData);
  const allImagesUploaded = useAppSelector(selectAllImagesUploaded);
  const uploadedS3Urls = useAppSelector(selectUploadedS3Urls);

  // Auto-upload function that will be called after images are selected
  const autoUploadImages = useCallback(async (
    newImagesData: IImageData[], 
    mediaType: 'posts' | 'questions' | 'photos'
  ) => {
    if (newImagesData.length === 0) return;

    try {
      // Get current images from Redux store to find the correct indices
      const currentState = store.getState();
      const currentImagesData = selectImagesData(currentState);
      
      const imagesToUpload = newImagesData.map((imageData: IImageData) => ({
        uri: imageData.uri,
        width: imageData.width,
        height: imageData.height,
      }));

      // Find the actual indices of the new images in the current array
      const imageIndices = newImagesData.map(newImg => 
        currentImagesData.findIndex((img: IImageData) => img.uri === newImg.uri)
      );

      // Start upload for all images using the found indices
      imageIndices.forEach((actualIndex, relativeIndex) => {
        if (actualIndex !== -1) {
          dispatch(setImageUploadStart({ index: actualIndex }));
        }
      });

      const results = await processMultipleImageUpload(
        imagesToUpload,
        mediaType,
        (relativeImageIndex, progress) => {
          // Update individual image progress using actual index
          const actualIndex = imageIndices[relativeImageIndex];
          if (actualIndex !== -1) {
            dispatch(updateImageUploadProgress({ 
              index: actualIndex, 
              progress: progress.percentage 
            }));
          }
        },
        (completed, total) => {
          // Optional: Handle overall progress
        }
      );

      // Update Redux state with results using found indices
      results.forEach((result, relativeIndex) => {
        const actualIndex = imageIndices[relativeIndex];
        if (actualIndex !== -1) {
          if (result.success && result.s3Url) {
            dispatch(setImageUploadComplete({ 
              index: actualIndex, 
              s3Url: result.s3Url 
            }));
          } else {
            dispatch(setImageUploadError({ 
              index: actualIndex, 
              error: result.error || 'Upload failed' 
            }));
          }
        }
      });

      // Check if all uploads were successful
      const allSuccessful = results.every(result => result.success);
      
      if (!allSuccessful) {
        const failedCount = results.filter(result => !result.success).length;
        Alert.alert(
          'Upload Error', 
          `${failedCount} image(s) failed to upload. Please try again.`
        );
      }

      return allSuccessful;
    } catch (error) {
      Alert.alert('Upload Error', 'Failed to upload images. Please try again.');
      return false;
    }
  }, [dispatch]);

  // Pick images from gallery
  const pickImages = useCallback(async (mediaType: 'posts' | 'questions' | 'photos' = 'posts') => {
    try {
      const isAvatarMode = mediaType === 'photos';
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: !isAvatarMode, // Single selection for avatars
        selectionLimit: isAvatarMode ? 1 : 10,
        allowsEditing: isAvatarMode, // Allow editing for avatars
        aspect: isAvatarMode ? [1, 1] : undefined, // Square aspect ratio for avatars
        quality: 1,
      });

      if (!result.canceled) {
        const newImagesData: IImageData[] = result.assets.map((asset) => ({
          uri: asset.uri,
          width: asset.width || 1000,
          height: asset.height || 1000,
          uploadState: {
            isUploading: false,
            progress: 0,
          },
        }));

        // Calculate starting index for new images BEFORE appending
        const startIndex = imagesData.length;
        
        // For avatar mode, replace existing images instead of appending
        if (isAvatarMode) {
          dispatch(setImagesData(newImagesData));
        } else {
          // Append new images to existing ones using the new action
          dispatch(appendImagesData(newImagesData));
        }
        
        // Auto-start upload in background for only the new images
        // Calculate the starting index after the append action
        setTimeout(() => {
          // Get the current images data length from the hook (this will be updated)
          // The new images will be at the end, so startIndex = total - new images count
          const currentTotalImages = imagesData.length + newImagesData.length;
          const actualStartIndex = currentTotalImages - newImagesData.length;
          autoUploadImages(newImagesData, mediaType).catch(error => {
          });
        }, 200); // Increased delay to ensure state is updated
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick images');
    }
  }, [dispatch, autoUploadImages]);

  // Pick image from camera
  const pickImageFromCamera = useCallback(async (mediaType: 'posts' | 'questions' | 'photos' = 'posts') => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Allow Huddle to access your camera in order to take pictures for publications.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        const newImageData: IImageData = {
          uri: asset.uri,
          width: asset.width || 1000,
          height: asset.height || 1000,
          uploadState: {
            isUploading: false,
            progress: 0,
          },
        };

        // Add camera image to existing images using the new action
        dispatch(appendImagesData([newImageData]));
        
        // Auto-start upload for the new image in background
        setTimeout(() => {
          autoUploadImages([newImageData], mediaType).catch(error => {
          });
        }, 100); // Small delay to ensure state is updated
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo');
    }
  }, [dispatch, autoUploadImages, imagesData]);

  // Remove image by index
  const removeImage = useCallback((index: number) => {
    dispatch(removeImageData({ index }));
  }, [dispatch]);

  // Clear all images
  const clearAllImages = useCallback(() => {
    dispatch(setImagesData([]));
  }, [dispatch]);

  // Check if any image is currently uploading
  const isAnyImageUploading = imagesData.some((img: IImageData) => img.uploadState.isUploading);
  
  // Debug logging for upload state
  useEffect(() => {
  }, [imagesData, isAnyImageUploading, allImagesUploaded]);

  return {
    // State
    imagesData,
    allImagesUploaded,
    uploadedS3Urls,
    isAnyImageUploading,
    
    // Actions
    pickImages,
    pickImageFromCamera,
    removeImage,
    clearAllImages,
  };
};