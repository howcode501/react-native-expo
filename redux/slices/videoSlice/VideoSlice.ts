import { RootState } from '@/redux/Store';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IVideoData, IVideoState } from './types';

const initialState: IVideoState = {
  videoData: null,
  isVideoUploaded: false,
  uploadedS3Url: null,
};

const videoSlice = createSlice({
  name: 'video',
  initialState,
  reducers: {
    // Set initial video data
    setVideoData: (state, action: PayloadAction<IVideoData>) => {
      state.videoData = action.payload;
      state.isVideoUploaded = false;
      state.uploadedS3Url = null;
    },
    
    // Update trimmed URI
    setVideoTrimmedUri: (state, action: PayloadAction<string>) => {
      if (state.videoData) {
        state.videoData.trimmedUri = action.payload;
      }
    },
    
    // Update compressed URI
    setVideoCompressedUri: (state, action: PayloadAction<string>) => {
      if (state.videoData) {
        state.videoData.compressedUri = action.payload;
      }
    },
    
    // Start upload
    setVideoUploadStart: (state) => {
      if (state.videoData) {
        state.videoData.uploadState.isUploading = true;
        state.videoData.uploadState.progress = 0;
        state.videoData.uploadState.error = undefined;
      }
    },
    
    // Update upload progress
    updateVideoUploadProgress: (state, action: PayloadAction<number>) => {
      if (state.videoData) {
        state.videoData.uploadState.progress = action.payload;
      }
    },
    
    // Upload complete
    setVideoUploadComplete: (state, action: PayloadAction<string>) => {
      if (state.videoData) {
        state.videoData.uploadState.isUploading = false;
        state.videoData.uploadState.progress = 100;
        state.videoData.s3Url = action.payload;
        state.isVideoUploaded = true;
        state.uploadedS3Url = action.payload;
      }
    },
    
    // Upload error
    setVideoUploadError: (state, action: PayloadAction<string>) => {
      if (state.videoData) {
        state.videoData.uploadState.isUploading = false;
        state.videoData.uploadState.error = action.payload;
      }
    },
    
    // Cancel upload
    cancelVideoUpload: (state) => {
      if (state.videoData) {
        state.videoData.uploadState.isUploading = false;
        state.videoData.uploadState.error = 'Upload cancelled';
        state.videoData.uploadState.progress = 0;
      }
    },
    
    // Clear video data
    clearVideoData: (state) => {
      state.videoData = null;
      state.isVideoUploaded = false;
      state.uploadedS3Url = null;
    },
  },
});

export const {
  setVideoData,
  setVideoTrimmedUri,
  setVideoCompressedUri,
  setVideoUploadStart,
  updateVideoUploadProgress,
  setVideoUploadComplete,
  setVideoUploadError,
  cancelVideoUpload,
  clearVideoData,
} = videoSlice.actions;

// Selectors
export const selectVideoData = (state: RootState) => state.video.videoData;
export const selectIsVideoUploaded = (state: RootState) => state.video.isVideoUploaded;
export const selectUploadedVideoS3Url = (state: RootState) => state.video.uploadedS3Url;
export const selectIsVideoUploading = (state: RootState) => 
  state.video.videoData?.uploadState.isUploading ?? false;

export default videoSlice.reducer;
