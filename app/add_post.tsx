import CameraIcon from "@/assets/svg/camera";
import GalleryIcon from "@/assets/svg/gallery";
import VideoIcon from "@/assets/svg/video-icon";
import WarningFilled from '@/assets/svg/warning-filled';
import { postAddPost } from "@/axios/services/feedService";
import { ImageWithUploadProgress } from "@/components/ImageWithUploadProgress";
import { TextLimitsDisplay } from "@/components/TextLimitsDisplay";
import VideoTrimBottomSheet, { VideoTrimBottomSheetRef } from "@/components/video_trim_bottom_sheet";
import { VideoWithUploadProgress } from "@/components/VideoWithUploadProgress";
import WarningBottomSheet, { WarningBottomSheetRef } from '@/components/warning_bottom_sheet';
import { Colors } from "@/constants/Colors";
import { useEnhancedImagePicker } from "@/hooks/image/useEnhancedImagePicker";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useSearchSequencing } from "@/hooks/search/useSearchSequencing";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useVideoHandler } from "@/hooks/video/useVideoHandler";
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { searchUserMention } from '@/redux/slices/SearchSlice/asyncThunk';
import { selectSearchResult } from '@/redux/slices/SearchSlice/SearchSlice';
import { IVideoData } from "@/redux/slices/videoSlice/types";
import { setVideoData } from "@/redux/slices/videoSlice/VideoSlice";
import { handleIllegalWordsError } from '@/utils/illegalWordsHandler';
import { SmartImageAvatar } from '@/utils/imageUtils/smartImageAvatar';
import { validateAndProcessText } from '@/utils/textValidation';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { router } from 'expo-router';
import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from "react-i18next";

import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { LinearGradient, Rect, Stop } from 'react-native-svg';

export interface SuggestedProfile {
  avatar_url: string;
  full_name: string;
  nickname: string;
}

export default function AddPostScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? "dark";
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [showMentions, setShowMentions] = useState<boolean>(false);
  const [mentionFilter, setMentionFilter] = useState<string>("");
  const [illegalWords, setIllegalWords] = useState<string[]>([]);
  const user = useAppSelector(selectUser);
  const warningRef = useRef<WarningBottomSheetRef>(null);
  const videoTrimRef = useRef<VideoTrimBottomSheetRef>(null);
  const { t } = useTranslation();
  
  // Universal search sequencing for mentions
  const { searchWithSequencing } = useSearchSequencing({
    searchAction: searchUserMention,
    minQueryLength: 1
  });
  
  // Check if iOS version is 26+ for glassmorphism
  const shouldUseGlassmorphism = Platform.OS === 'ios' && 
    Platform.Version && 
    parseInt(Platform.Version as string, 10) >= 26;
  // Use the new enhanced image picker
  const {
    imagesData,
    allImagesUploaded,
    uploadedS3Urls,
    isAnyImageUploading,
    pickImages,
    pickImageFromCamera,
    removeImage: removeImageAtIndex,
    clearAllImages,
  } = useEnhancedImagePicker();
  
  // Use video handler
  const {
    videoData,
    isVideoUploaded,
    uploadedS3Url: uploadedVideoS3Url,
    isVideoUploading,
    isProcessing: isVideoProcessing,
    pickVideo,
    processTrimmedVideo,
    cancelUpload: cancelVideoUpload,
    clearVideo,
  } = useVideoHandler();
  
  // For mentions functionality
  const searchResults = useAppSelector(selectSearchResult);
  const filteredProfiles: SuggestedProfile[] = showMentions 
    ? searchResults
        .slice(0, 5)
        .map((user: any) => ({
          avatar_url: user.avatar || user.profile_picture || '',
          full_name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
          nickname: user.username || ''
        }))
    : [];

  // Cleanup images and video when component unmounts or loses focus
  useFocusEffect(
    useCallback(() => {
      return () => {
        // Clear images and video when navigating away from this screen
        clearAllImages();
        clearVideo();
      };
    }, [clearAllImages, clearVideo])
  );

  // Store original video data (used when opening trim editor)
  const [originalVideoData, setOriginalVideoData] = useState<IVideoData | null>(null);

  // Handle video selection
  const handleVideoPress = useCallback(async () => {
    const video = await pickVideo();
    if (video) {
      // Store the original video data temporarily
      setOriginalVideoData(video);
      // Open trim bottom sheet immediately (video will be added to post AFTER trimming)
      videoTrimRef.current?.open(video.uri, video.duration);
    }
  }, [pickVideo]);

  // Handle video trim complete
  const handleTrimComplete = useCallback(async (
    trimmedUri: string,
    startTime: number,
    endTime: number
  ) => {
    
    if (!originalVideoData) {
      console.error('ERROR: No original video data!');
      return;
    }
    
    // NOW store the video in Redux with the trimmed URI
    const videoDataWithTrim: IVideoData = {
      ...originalVideoData,
      trimmedUri: trimmedUri,
    };
    
    dispatch(setVideoData(videoDataWithTrim));
    
    // Get video dimensions from original video data
    const width = originalVideoData.width || 1920;
    const height = originalVideoData.height || 1080;
    
    // Process (compress and upload) the trimmed video
    const result = await processTrimmedVideo(trimmedUri, startTime, endTime, width, height);
  }, [processTrimmedVideo, originalVideoData, dispatch]);

  // Handle video trim cancel
  const handleTrimCancel = useCallback(() => {
    clearVideo();
  }, [clearVideo]);

  const handlePost = useCallback(async () => {
    if (text.trim() === "") return;
    setLoading(true);

    try {
      // Check if all images are uploaded (they should be auto-uploaded)
      if (imagesData.length > 0 && !allImagesUploaded) {
        // Images are still uploading, wait for them
        setLoading(false);
        return;
      }

      // Check if video is uploaded
      if (videoData && !isVideoUploaded) {
        // Video is still uploading, wait for it
        setLoading(false);
        return;
      }

      // Prepare post data - either with images or video, not both
      const postData: any = {
        content: text,
        region: Number(`${user?.edu_info.id?.toString().slice(0, 3)}0000`),
      };

      // Add media based on what's available
      // Videos are treated the same as images - added to the images array
      if (videoData && uploadedVideoS3Url) {
        postData.images = [uploadedVideoS3Url];
      } else if (uploadedS3Urls.length > 0) {
        postData.images = uploadedS3Urls;
      }

      const response = await postAddPost(postData);
      
      // Success - clear everything and navigate
      setLoading(false);
      setText('');
      clearAllImages();
      clearVideo();
      
      // Navigate back to feed - user can pull-to-refresh to see new post
      // This preserves scroll position and avoids video player issues
      router.back();
      
    } catch (error: any) {
      setLoading(false);
      
      if (error?.response?.status === 400 && error?.response?.data?.error === 'illegal_word') {
        const words = error.response.data.words || [];
        handleIllegalWordsError(
          words,
          setIllegalWords,
          warningRef,
          Keyboard
        );
      }
    }
  }, [
    text,
    imagesData.length,
    allImagesUploaded,
    uploadedS3Urls,
    videoData,
    isVideoUploaded,
    uploadedVideoS3Url,
    user?.region,
    clearAllImages,
    clearVideo,
  ]);

  useLayoutEffect(() => {
    // Post button is only enabled when:
    // 1. Text is not empty
    // 2. No images or video are currently uploading  
    // 3. If there are images, they must all be uploaded
    // 4. If there is a video, it must be uploaded
    const canPost = text.trim() !== "" && 
                   !isAnyImageUploading && 
                   !isVideoUploading &&
                   !isVideoProcessing &&
                   (imagesData.length === 0 || allImagesUploaded) &&
                   (!videoData || isVideoUploaded);

    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handlePost}
          style={{
            paddingVertical: 10,
            borderRadius: 10,
            paddingHorizontal: 14,
            backgroundColor: canPost 
              ? (shouldUseGlassmorphism ? 'transparent' : Colors[colorScheme].buttonBackgroundColor)
              : (shouldUseGlassmorphism ? 'transparent' : Colors[colorScheme].secondaryTextColor),
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            minWidth: 70,
          }}
          disabled={loading || !canPost}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color={Colors[colorScheme].buttonTextColor}
            />
          ) : (
            <Text style={{ color: canPost ? shouldUseGlassmorphism ?  Colors[colorScheme].ios26textActive : Colors[colorScheme].buttonTextColor: shouldUseGlassmorphism ? Colors[colorScheme].ios26textInactive : Colors[colorScheme].buttonTextColor }}>
              {t('conf_post.post')}
            </Text>
          )} 
        </TouchableOpacity>
      ),
      headerStyle: {
        backgroundColor: Colors[colorScheme].backgroundColor,
      },
      headerTintColor: Colors[colorScheme].textColor,
    });
  }, [
    navigation, 
    colorScheme, 
    text, 
    loading, 
    handlePost, 
    isAnyImageUploading, 
    allImagesUploaded, 
    imagesData.length, 
    shouldUseGlassmorphism,
    isVideoUploading,
    isVideoProcessing,
    videoData,
    isVideoUploaded,
  ]);

  const handleTextChange = (newText: string) => {
    const processedText = validateAndProcessText(newText, text);
    setText(processedText);

    const atIndex = processedText.lastIndexOf("@");
    if (atIndex !== -1) {
      const afterAt = processedText.slice(atIndex + 1);
      const beforeAt = processedText.slice(0, atIndex);

      const hasSpaceAfterAt = afterAt.includes(" ");

      if (!hasSpaceAfterAt) {
        setShowMentions(true);
        setMentionFilter(afterAt.toLowerCase());
        // Use sequenced search instead of direct dispatch
        searchWithSequencing(afterAt);
      } else {
        setShowMentions(false);
        setMentionFilter("");
        searchWithSequencing(null); // Clear search state
      }
    } else {
      setShowMentions(false);
      setMentionFilter("");
      searchWithSequencing(null); // Clear search state
    }
  };

  const handleMentionSelect = (profile: SuggestedProfile) => {
    const atIndex = text.lastIndexOf("@");
    if (atIndex !== -1) {
      const beforeAt = text.slice(0, atIndex);
      const newComment = beforeAt + "@" + profile.nickname + " ";
      setText(newComment);
      setShowMentions(false);
      setMentionFilter("");
    }
  };

  return (
    <SafeAreaView
      style={{
        backgroundColor: Colors[colorScheme].backgroundColor,
        flex: 1,
      }}
      edges={['bottom']}
    >
      <KeyboardAvoidingView
        style={{
          flex: 1,
          backgroundColor: Colors[colorScheme].backgroundColor,
        }}
        behavior={videoData ? undefined : "padding"}
        keyboardVerticalOffset={92}
        enabled={!videoData}
      >
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1, position: "relative" }}>
            <Svg
              width="100%"
              height={40}
              style={{ position: "absolute", zIndex: 999, top: 0, left: 0 }}
            >
              <LinearGradient
                id="fadeGradientTop"
                x1="0"
                y1="40"
                x2="0"
                y2="0"
                gradientUnits="userSpaceOnUse"
              >
                <Stop
                  offset="1"
                  stopColor={Colors[colorScheme].backgroundColor}
                  stopOpacity={1}
                />
                <Stop
                  offset="0"
                  stopColor={Colors[colorScheme].backgroundColor}
                  stopOpacity={0}
                />
              </LinearGradient>
              <Rect width="100%" height="40" fill="url(#fadeGradientTop)" />
            </Svg>
            <TextInput
              multiline
              value={text}
              onChangeText={handleTextChange}
              placeholder={t('conf_post.placeholder')}
              placeholderTextColor={Colors[colorScheme].secondaryTextColor}
              style={{
                flex: 1,
                color: Colors[colorScheme].textColor,
                textAlignVertical: "top",
                fontSize: 14,
                letterSpacing: 0.5,
                paddingHorizontal: 16,
                paddingVertical: 36,
                marginBottom: 0,
              }}
            />
            <Svg
              width="100%"
              height={40}
              style={{ position: "absolute", bottom: 0, left: 0 }}
            >
              <LinearGradient
                id="fadeGradient"
                x1="0"
                y1="40"
                x2="0"
                y2="0"
                gradientUnits="userSpaceOnUse"
              >
                <Stop
                  offset="0"
                  stopColor={Colors[colorScheme].backgroundColor}
                  stopOpacity={1}
                />
                <Stop
                  offset="1"
                  stopColor={Colors[colorScheme].backgroundColor}
                  stopOpacity={0}
                />
              </LinearGradient>
              <Rect width="100%" height="40" fill="url(#fadeGradient)" />
            </Svg>
          </View>

        {showMentions ? (
          <View
            style={{
              width: "100%",
              maxHeight: 220,
              borderTopWidth: 2,
              borderTopColor: Colors[colorScheme].redColor,
              backgroundColor: Colors[colorScheme].boxBackgroundColor,
            }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="none"
              contentContainerStyle={{
                gap: 10,
                paddingVertical: 10,
                paddingHorizontal: 16,
              }}
              style={{ width: "100%" }}
            >
              {filteredProfiles.map((profile, index) => (
                <Pressable
                  key={`mention-${profile.nickname}-${index}`}
                  style={{
                    width: "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                  onPress={() => handleMentionSelect(profile)}
                >
                  <SmartImageAvatar imgKey={profile.avatar_url} />
                  <View
                    style={{
                      flex: 1,
                      height: "100%",
                      alignItems: "center",
                      gap: 10,
                      flexDirection: "row",
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        color: Colors[colorScheme].textColor,
                        fontWeight: 400,
                        fontSize: 14,
                        letterSpacing: 0.5,
                      }}
                    >
                      {profile.full_name}{" "}
                      <Text
                        numberOfLines={1}
                        style={{
                          color: Colors[colorScheme].secondaryTextColor,
                          letterSpacing: 0.5,
                          width: "100%",
                        }}
                      >
                        @{profile.nickname}
                      </Text>
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : (
          <>
            {/* Text limits display positioned above buttons */}
            <View style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
              <TextLimitsDisplay text={text} />
            </View>
            
            {/* Video Display - Show only if video exists */}
            {videoData && (() => {
              return (
                <View style={{ width: "100%", marginBottom: 10, paddingHorizontal: 16 }}>
                  <VideoWithUploadProgress
                    uri={videoData.compressedUri || videoData.trimmedUri || videoData.uri}
                    uploadProgress={videoData.uploadState.progress}
                    isUploading={videoData.uploadState.isUploading}
                    isProcessing={isVideoProcessing}
                    hasError={!!videoData.uploadState.error}
                    onRemove={clearVideo}
                    onCancelUpload={cancelVideoUpload}
                    onRetryUpload={() => {
                      // For retry, we'd need to re-run the upload
                      // For now, just clear and let user re-select
                      clearVideo();
                    }}
                    maxHeight={400}
                    fullWidth={true}
                    aspectRatio={videoData.width && videoData.height ? videoData.width / videoData.height : undefined}
                  />
                </View>
              );
            })()}
            {/* Images Display - Show only if no video and images exist */}
            {!videoData && imagesData.length > 0 && (
              <View style={{ width: "100%", marginBottom: 10 }}>
                <FlatList
                  data={imagesData}
                  horizontal
                  style={{ paddingLeft: 20, overflow: "visible" }}
                  renderItem={({ item, index }) => (
                    <ImageWithUploadProgress
                      key={index}
                      uri={item.uri}
                      uploadProgress={item.uploadState.progress}
                      isUploading={item.uploadState.isUploading}
                      isMultiple={imagesData.length > 1}
                      totalImages={imagesData.length}
                      maxHeight={150}
                      onRemove={() => removeImageAtIndex(index)}
                      onPress={() =>
                        router.push({
                          pathname: "/media-player",
                          params: {
                            uris: JSON.stringify(imagesData.map((img: any) => img.uri)),
                            index: index,
                            id: `${index}`,
                          },
                        })
                      }
                      style={{ marginRight: 6 }}
                    />
                  )}
                  keyExtractor={(_, index) => index.toString()}
                  showsHorizontalScrollIndicator={false}
                />
              </View>
            )}

            {/* Action buttons - Hide photo/camera when video exists, hide video when photos exist */}
            <View
              style={{
                paddingVertical: 10,
              }}
            >
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  gap: 10,
                  paddingHorizontal: 16,
                }}
              >
                {!videoData && (
                <>
                  <TouchableOpacity
                    onPress={() => pickImages('posts')}
                    style={{
                      paddingVertical: 8,
                      justifyContent: "center",
                      alignItems: "center",
                      flexDirection: "row",
                      borderRadius: 10,
                      paddingHorizontal: 12,
                      gap: 10,
                      minWidth: 110,
                      backgroundColor: Colors[colorScheme].boxBackgroundColor,
                    }}
                    disabled={isAnyImageUploading}
                  >
                    <GalleryIcon color={Colors[colorScheme].textColor} />
                    <Text
                      style={{
                        fontSize: 14,
                        letterSpacing: 0.5,
                        color: Colors[colorScheme].textColor,
                      }}
                    >
                      {t('conf_post.gallery')}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => pickImageFromCamera('posts')}
                    style={{
                      paddingVertical: 8,
                      justifyContent: "center",
                      alignItems: "center",
                      flexDirection: "row",
                      borderRadius: 10,
                      paddingHorizontal: 12,
                      gap: 10,
                      minWidth: 110,
                      backgroundColor: Colors[colorScheme].boxBackgroundColor,
                    }}
                    disabled={isAnyImageUploading}
                  >
                    <CameraIcon color={Colors[colorScheme].textColor} />
                    <Text
                      style={{
                        fontSize: 14,
                        letterSpacing: 0.5,
                        color: Colors[colorScheme].textColor,
                      }}
                    >
                      {t('conf_post.camera')}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
              
              {imagesData.length === 0 && (
                <TouchableOpacity
                  onPress={handleVideoPress}
                  style={{
                    paddingVertical: 8,
                    justifyContent: "center",
                    alignItems: "center",
                    flexDirection: "row",
                    borderRadius: 10,
                    paddingHorizontal: 12,
                    gap: 10,
                    minWidth: 110,
                    backgroundColor: Colors[colorScheme].boxBackgroundColor,
                  }}
                  disabled={isVideoUploading || isVideoProcessing}
                >
                  <VideoIcon color={Colors[colorScheme].textColor} />
                  <Text
                    style={{
                      fontSize: 14,
                      letterSpacing: 0.5,
                      color: Colors[colorScheme].textColor,
                    }}
                  >
                    {t('conf_post.video') || 'Video'}
                  </Text>
                </TouchableOpacity>
              )}
              </ScrollView>
            </View>
          </>
        )}
        </View>
      </KeyboardAvoidingView>
      
      <VideoTrimBottomSheet
        ref={videoTrimRef}
        onTrimComplete={handleTrimComplete}
        onCancel={handleTrimCancel}
      />
      
      <WarningBottomSheet
        ref={warningRef}
        icon={<WarningFilled color={Colors[colorScheme].textColor} backgroundColor="#F09310" width={60} height={60} />}
        title={t('illegal_words.title')}
        description={`${t('illegal_words.description')} ${illegalWords.join(', ')}`}
        buttonText={t('illegal_words.button')}
      />
    </SafeAreaView>
  );
}
