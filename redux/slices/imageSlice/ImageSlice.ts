import { createSelector, createSlice } from '@reduxjs/toolkit';
import { reducers } from './reducers';
import { IInitialState } from './types';

const initialState: IInitialState = {
  loading: false,
  error: null,
  imagesSizes: [],
  images: [],
  byteImages: [],
  uploadingImages: false,
  // New fields
  imagesData: [],
  allImagesUploaded: false,
};

const ImageSlice = createSlice({
  name: 'image',
  initialState,
  reducers: reducers,
});

export const {
  removeImage,
  removeImagesAll,
  setImages,
  setByteImages,
  setImagesSizes,
  // New actions
  setImagesData,
  appendImagesData,
  updateImageUploadProgress,
  setImageUploadStart,
  setImageUploadComplete,
  setImageUploadError,
  removeImageData,
} = ImageSlice.actions;

// Existing selectors
export const selectImagesSizes = (state: any) => state.imageReducer.imagesSizes;
export const selectImages = (state: any) => state.imageReducer.images;
export const selectByteImages = (state: any) => state.imageReducer.byteImages;
export const selectUploadingImages = (state: any) =>
  state.imageReducer.uploadingImages;

// New selectors
export const selectImagesData = (state: any) => state.imageReducer.imagesData;
export const selectAllImagesUploaded = (state: any) => state.imageReducer.allImagesUploaded;

// Memoized selector to prevent unnecessary rerenders
export const selectUploadedS3Urls = createSelector(
  [selectImagesData],
  (imagesData) => 
    imagesData
      .filter((img: any) => img.uploadState.s3Url)
      .map((img: any) => img.uploadState.s3Url)
);

export default ImageSlice.reducer;
