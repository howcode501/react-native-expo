export interface IVideoData {
  uri: string;
  width: number;
  height: number;
  duration: number; // in seconds
  uploadState: {
    isUploading: boolean;
    progress: number; // 0-100
    error?: string;
  };
  s3Url?: string;
  trimmedUri?: string; // URI after trimming
  compressedUri?: string; // URI after compression
}

export interface IVideoState {
  videoData: IVideoData | null;
  isVideoUploaded: boolean;
  uploadedS3Url: string | null;
}
