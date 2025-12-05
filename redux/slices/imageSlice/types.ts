export interface IImageUploadState {
  isUploading: boolean;
  progress: number;
  s3Url?: string;
  error?: string;
}

export interface IImageData {
  uri: string;
  width: number;
  height: number;
  uploadState: IImageUploadState;
}

export interface IInitialState {
  loading: boolean;
  error: string | null;
  imagesSizes: string[];
  images: string[];
  byteImages: string[];
  uploadingImages: boolean;
  // New fields for the enhanced upload system
  imagesData: IImageData[];
  allImagesUploaded: boolean;
}
