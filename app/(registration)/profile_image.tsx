import Penguin from "@/assets/svg/penguin";
import PlusRounded from "@/assets/svg/plus_rounded";
import { patchAvatar, postFeedPhoto } from '@/axios/services/imagesService';
import { ImageWithUploadProgress } from '@/components/ImageWithUploadProgress';
import { Colors } from "@/constants/Colors";
import { useEnhancedImagePicker } from "@/hooks/image/useEnhancedImagePicker";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import { selectImagesData } from "@/redux/slices/imageSlice/ImageSlice";
import { getMe } from "@/redux/slices/ProfileSlice/asyncthunk";
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  ImageBackground,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileImage() {
  const dispatch = useAppDispatch();
  const params = useLocalSearchParams();
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? "dark";
  const imagesData = useAppSelector(selectImagesData);
  const router = useRouter();
  
  const {
    pickImages: pickAvatarImageEnhanced,
    isAnyImageUploading,
    clearAllImages,
  } = useEnhancedImagePicker();

  // Custom avatar picker function that uses 'photos' media type
  const pickAvatarImage = async () => {
    // Clear any existing images first
    clearAllImages();
    // Pick avatar image with 'photos' media type for immediate upload
    await pickAvatarImageEnhanced('photos');
  };

  // Custom avatar upload function that uses enhanced system's uploaded S3 URL
  const handleAvatarUpload = async (s3Url: string) => {
    try {
      
      // Extract presigned URL root (without query parameters) for feed_photos API
      const presignedUrlRoot = s3Url.split("?")[0];
      
      // Create feed photo entry with the presigned URL root
      const feedPhotoResponse = await postFeedPhoto({
        images: [presignedUrlRoot]
      });
      
      // Patch avatar to use the feed photo
      await patchAvatar(feedPhotoResponse.data.id);
  
      // Use replace to prevent going back to registration
      router.replace("/(main)/(home)/feed");
      
      return true;
    } catch (error) {
      console.error('Avatar upload error:', error);
      throw error;
    }
  };

  // Track if screen is focused to prevent avatar upload when on other screens
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  
  // Track screen focus state
  useFocusEffect(
    useCallback(() => {
      setIsScreenFocused(true);
      return () => {
        setIsScreenFocused(false);
      };
    }, [])
  );

  // Auto-upload when image is uploaded via enhanced system - ONLY when screen is focused
  useEffect(() => {
    // CRITICAL: Only auto-upload avatar if this profile_image screen is currently focused
    // This prevents uploading post images as avatars when user is on other screens
    if (!isScreenFocused) return;
    
    if (imagesData.length > 0) {
      const avatarImage = imagesData[0];
      
      // Check if image upload is complete using uploadState
      if (!avatarImage.uploadState?.isUploading && avatarImage.uploadState?.s3Url) {
        
        // Add small delay for Android to ensure upload state is properly processed
        const uploadTimer = setTimeout(() => {
          handleAvatarUpload(avatarImage.uploadState.s3Url)
            .catch(error => {
              console.error('Avatar upload failed:', error);
              // Optionally show error to user or retry
            });
        }, 100);
        
        return () => clearTimeout(uploadTimer);
      }
    }
  }, [imagesData, isScreenFocused]);

  useEffect(() => {
    dispatch(getMe());
  }, []);

  // Clear images when leaving registration (back navigation or app close)
  useFocusEffect(
    useCallback(() => {
      // Clear any existing images when first entering this screen for a fresh start
      // This handles cases where user navigated back from later screens
      return () => {
        // Clear images when navigating away (unless it's successful completion)
        // Small delay to allow successful navigation to main app to complete first
        setTimeout(() => {
          clearAllImages();
        }, 300);
      };
    }, [clearAllImages])
  );

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: Colors[colorScheme].backgroundColor,
      }}
    >
      <View
        style={{
          backgroundColor: Colors[colorScheme].backgroundColor,
          flex: 1,
        }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexGrow: 1,
            paddingVertical: 12,
            paddingHorizontal: 16,
          }}
        >
          <View
            style={{
              width: "100%",
              alignItems: "center",
              gap: 30,
              flex: 1,
              justifyContent: "center",
            }}
          >
            <View style={{ width: "100%", alignItems: "center", gap: 6 }}>
              <Text
                style={{
                  fontSize: 34,
                  fontWeight: "600",
                  color: Colors[colorScheme].textColor,
                  letterSpacing: 0.25,
                  lineHeight: 44,
                  maxWidth: "100%",
                }}
              >
                {t("profile_image_page.welcome")}
              </Text>
              <Text
                style={{
                  fontSize: 20,
                  fontWeight: "400",
                  color: Colors[colorScheme].textColor,
                  letterSpacing: 0.15,
                  lineHeight: 30,
                  maxWidth: "100%",
                }}
              >
                {params?.username}
              </Text>
            </View>
            {imagesData.length > 0 && imagesData[0].uri ? (
              <View style={{
                position: "relative",
                width: 146,
                height: 146,
                borderRadius: 100,
                overflow: 'hidden',
              }}>
                <ImageWithUploadProgress
                  uri={imagesData[0].uri}
                  uploadProgress={imagesData[0].uploadState?.progress || 0}
                  isUploading={imagesData[0].uploadState?.isUploading || false}
                  onPress={pickAvatarImage}
                  style={{
                    width: 146,
                    height: 146,
                    borderRadius: 100,
                  }}
                  useFixedSize={true}
                />
                <TouchableOpacity
                  style={{ position: "absolute", bottom: 0, right: 0 }}
                  onPress={pickAvatarImage}
                  disabled={imagesData[0].uploadState?.isUploading}
                >
                  {imagesData[0].uploadState?.isUploading ? (
                    <View
                      style={{
                        borderRadius: 100,
                        borderWidth: 2,
                        borderColor: "black",
                        width: 40,
                        height: 40,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: Colors[colorScheme].backgroundColor,
                      }}
                    >
                      <ActivityIndicator
                        size="small"
                        color={Colors[colorScheme].redColor}
                      />
                    </View>
                  ) : (
                    <PlusRounded color="black" />
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <ImageBackground
                source={undefined}
                style={{
                  position: "relative",
                  width: 146,
                  height: 146,
                  backgroundColor: "#E0E3EB",
                  borderRadius: 100,
                  alignItems: "center",
                  justifyContent: "center",
                }}
                imageStyle={{ borderRadius: 100 }}
              >
                <Penguin color="black" />
                <TouchableOpacity
                  style={{ position: "absolute", bottom: 0, right: 0 }}
                  onPress={pickAvatarImage}
                  disabled={isAnyImageUploading}
                >
                  {isAnyImageUploading ? (
                    <View
                      style={{
                        borderRadius: 100,
                        borderWidth: 2,
                        borderColor: "black",
                        width: 40,
                        height: 40,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: Colors[colorScheme].backgroundColor,
                      }}
                    >
                      <ActivityIndicator
                        size="small"
                        color={Colors[colorScheme].redColor}
                      />
                    </View>
                  ) : (
                    <PlusRounded color="black" />
                  )}
                </TouchableOpacity>
              </ImageBackground>
            )}
            <View style={{ width: "100%", alignItems: "center", gap: 6 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "400",
                  color: Colors[colorScheme].textColor,
                  letterSpacing: 0.5,
                  lineHeight: 26,
                  maxWidth: "100%",
                }}
              >
                {t("profile_image_page.youAreAllSet")}
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "400",
                  color: Colors[colorScheme].textColor,
                  letterSpacing: 0.25,
                  maxWidth: "100%",
                  textAlign: "center"
                }}
              >
                {t("profile_image_page.takeAMinuteToUploadYourProfilePoto")}
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
