import { PayloadAction } from '@reduxjs/toolkit';
import { IImageData, IInitialState } from './types';

export const reducers = {
  setImages: (state: IInitialState, action: PayloadAction<string[]>) => {
    state.images = [...state.images, ...action.payload];
  },

  removeImage: (state: IInitialState, action: PayloadAction<{ index: number }>) => {
    const { index } = action.payload;
    state.images = state.images.filter((_, i) => i !== index);
    state.byteImages = state.byteImages.filter((_, i) => i !== index);
    state.imagesSizes = state.imagesSizes.filter((_, i) => i !== index);
    // Also remove from new imagesData
    state.imagesData = state.imagesData.filter((_, i) => i !== index);
    state.allImagesUploaded = state.imagesData.length > 0 && state.imagesData.every(img => img.uploadState.s3Url);
  },

  removeImagesAll: (state: IInitialState) => {
    state.images = [];
    state.byteImages = [];
    state.imagesSizes = [];
    state.uploadingImages = false;
    // Clear new fields
    state.imagesData = [];
    state.allImagesUploaded = false;
  },
  
  setByteImages: (state: IInitialState, action: PayloadAction<any[]>) => {
    state.byteImages = [...state.byteImages, ...action.payload];
  },
  
  setImagesSizes: (state: IInitialState, action: PayloadAction<string[]>) => {
    if (Array.isArray(action.payload)) {
      state.imagesSizes = [...state.imagesSizes, ...action.payload];
    } else {
      state.imagesSizes = [...state.imagesSizes, action.payload];
    }
  },

  // New actions for enhanced upload system
  setImagesData: (state: IInitialState, action: PayloadAction<IImageData[]>) => {
    state.imagesData = action.payload;
    state.allImagesUploaded = action.payload.length > 0 && action.payload.every(img => img.uploadState.s3Url);
  },

  // New action to append images instead of replacing
  appendImagesData: (state: IInitialState, action: PayloadAction<IImageData[]>) => {
    state.imagesData = [...state.imagesData, ...action.payload];
    state.allImagesUploaded = state.imagesData.length > 0 && state.imagesData.every(img => img.uploadState.s3Url);
  },

  updateImageUploadProgress: (
    state: IInitialState, 
    action: PayloadAction<{ index: number; progress: number }>
  ) => {
    const { index, progress } = action.payload;
    if (state.imagesData[index]) {
      state.imagesData[index].uploadState.progress = progress;
    }
  },

  setImageUploadStart: (state: IInitialState, action: PayloadAction<{ index: number }>) => {
    const { index } = action.payload;
    if (state.imagesData[index]) {
      state.imagesData[index].uploadState.isUploading = true;
      state.imagesData[index].uploadState.progress = 0;
      state.imagesData[index].uploadState.error = undefined;
    }
  },

  setImageUploadComplete: (
    state: IInitialState, 
    action: PayloadAction<{ index: number; s3Url: string }>
  ) => {
    const { index, s3Url } = action.payload;
    if (state.imagesData[index]) {
      state.imagesData[index].uploadState.isUploading = false;
      state.imagesData[index].uploadState.progress = 100;
      state.imagesData[index].uploadState.s3Url = s3Url;
      state.imagesData[index].uploadState.error = undefined;
    }
    // Check if all images are uploaded
    const allUploaded = state.imagesData.every(img => img.uploadState.s3Url);
    state.allImagesUploaded = allUploaded;
  },

  setImageUploadError: (
    state: IInitialState, 
    action: PayloadAction<{ index: number; error: string }>
  ) => {
    const { index, error } = action.payload;
    if (state.imagesData[index]) {
      state.imagesData[index].uploadState.isUploading = false;
      state.imagesData[index].uploadState.error = error;
    }
  },

  removeImageData: (state: IInitialState, action: PayloadAction<{ index: number }>) => {
    const { index } = action.payload;
    state.imagesData = state.imagesData.filter((_, i) => i !== index);
    state.allImagesUploaded = state.imagesData.length > 0 && state.imagesData.every(img => img.uploadState.s3Url);
  },
};
