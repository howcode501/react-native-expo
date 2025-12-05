import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";

import {
  patchAvatar,
  postFeedPhoto,
  putUploadImage,
} from "@/axios/services/imagesService";
import {
  selectByteImages,
  setImages,
  setImagesSizes,
} from "@/redux/slices/imageSlice/ImageSlice";
import { Buffer } from "buffer";
import { Alert } from "react-native";
import { useAppDispatch, useAppSelector } from "../redux/useRedux";

export const useImagePicker = () => {
  const byteImages = useAppSelector(selectByteImages);
  const [uploaded, setUploaded] = useState(false);
  const [converted, setConverted] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);
  const [byteImagesList, setByteImagesList] = useState<any>();

  const dispatch = useAppDispatch();

  useEffect(() => {
    (async () => {
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    })();
  }, []);

  const pickAvatarImage = async () => {
    setLoadingImage(true);
    setByteImagesList(null);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      allowsEditing: true,
      aspect: [4, 4],
      quality: 1,
    });

    if (!result.canceled) {
      const sizes = result.assets.map((asset) => {
        return `${asset.width}x${asset.height}`;
      });
      const uris = result.assets.map((asset) => asset.uri);

      dispatch(setImagesSizes(sizes));

      dispatch(setImages(uris));

      const byteDataList = await Promise.all(
        uris.map(async (uri) => {
          const res = await convertToByte(uri);
          return res;
        }),
      );

      if (byteDataList.length > 0) {
        setByteImagesList(byteDataList);
        setConverted(true);
      }
    }
    setLoadingImage(false);
  };

  const pickImage = async () => {
    setByteImagesList(null);
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      selectionLimit: 10,
    });

    if (!result.canceled) {
      const sizes = result.assets.map((asset) => {
        return `${asset.width}x${asset.height}`;
      });
      const uris = result.assets.map((asset) => asset.uri);

      dispatch(setImagesSizes(sizes));
      dispatch(setImages(uris));

      const byteDataList = await Promise.all(
        uris.map(async (uri) => {
          const res = await convertToByte(uri);

          return res;
        }),
      );

      if (byteDataList.length > 0) {
        setByteImagesList(byteDataList);
        setConverted(true);
      }
    }
  };

  const pickImageCamera = async () => {
    setByteImagesList(null);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "We need access to your camera.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) {
      const sizes = result.assets.map((asset) => {
        return `${asset.width}x${asset.height}`;
      });
      const uris = result.assets.map((asset) => asset.uri);

      dispatch(setImagesSizes(sizes));
      dispatch(setImages(uris));

      const byteDataList = await Promise.all(
        uris.map(async (uri) => {
          const res = await convertToByte(uri);

          return res;
        }),
      );

      if (byteDataList.length > 0) {
        setByteImagesList(byteDataList);
        setConverted(true);
      }
    }
  };

  // const pickImageFromCamera = async () => {
  //   checkPermission();

  //   let result = await ImagePicker.launchCameraAsync({
  //     mediaTypes: ImagePicker.MediaTypeOptions.Images,
  //     allowsEditing: true, // можно редактировать (обрезать)
  //     quality: 0.8, // качество изображения
  //   });

  //   if (!result.canceled) {
  //     const asset = result.assets[0];

  //     const size = `${asset.width}x${asset.height}`;
  //     const uri = asset.uri;

  //     dispatch(setImagesSizes([size]));
  //     dispatch(setImages([uri]));

  //     const byteData = await convertToByte(uri);

  //     if (byteData) {
  //       dispatch(setByteImages([byteData]));
  //       setConverted(true);
  //     }
  //   }
  // };

  const convertToByte = async (uri: string) => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      const arrayBuffer = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(blob);
      });
      const byteImage = Buffer.from(arrayBuffer as ArrayBuffer);

      return byteImage;
    } catch (error) {
      return null;
    }
  };

  const handleUploadAvatar = async () => {
    setLoadingImage(true);
    try {
      const response = await postFeedPhoto();
      await putUploadImage({
        url: response?.data?.images[0],
        image: byteImagesList[0],
      });
      await patchAvatar(response.data.id);
      setLoadingImage(false);
      setUploaded(true);
    } catch (error: any) {
      setLoadingImage(false);
      throw error;
    }
  };

  const uploadImages = async (images: string[]) => {
    try {
      const uploadPromises = images?.map((image, index) =>
        putUploadImage({
          url: image,
          image: byteImagesList[index],
        }).catch((error: any) => {
          // Handle individual upload failures
          
          // Check for specific AWS errors
          if (error.response?.status === 403) {
          }
          
          // Check for user-friendly errors from axios interceptor
          if (error.name === 'ImageUploadError') {
          }
          
          throw error; // Re-throw to maintain the error in Promise.all
        })
      );
    
      const results = await Promise.all(uploadPromises)

      return results;
    } catch (error: any) {
      throw error;
    }
  };

  return {
    pickAvatarImage,
    pickImage,
    pickImageCamera,
    handleUploadAvatar,
    uploadImages,
    convertToByte,
    uploaded,
    converted,
    loadingImage,
  };
};
