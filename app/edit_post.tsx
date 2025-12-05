import CameraIcon from "@/assets/svg/camera";
import GalleryIcon from "@/assets/svg/gallery";
import RemoveMediaIcon from "@/assets/svg/remove-media-icon";
import AutoWidthImage from "@/components/auto_width_image";
import { ImageWithUploadProgress } from "@/components/ImageWithUploadProgress";
import { TextLimitsDisplay } from "@/components/TextLimitsDisplay";
import { Colors } from "@/constants/Colors";
import { useEnhancedImagePicker } from "@/hooks/image/useEnhancedImagePicker";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useSearchSequencing } from '@/hooks/search/useSearchSequencing';
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  editPostThunk,
  getPostByIdThunk,
} from "@/redux/slices/postsSlice/asyncThunk";
import { selectPostById } from "@/redux/slices/postsSlice/PostsSlice";
import { searchUserMention } from '@/redux/slices/SearchSlice/asyncThunk';
import { selectSearchResult } from '@/redux/slices/SearchSlice/SearchSlice';
import { SmartImageAvatar } from '@/utils/imageUtils/smartImageAvatar';
import { validateAndProcessText } from "@/utils/textValidation";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { useSelector } from "react-redux";
export interface SuggestedProfile {
  avatar_url: string;
  full_name: string;
  nickname: string;
}

export default function EditPostScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? "dark";
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const dispatch = useAppDispatch();
  
  // Universal search sequencing for mentions
  const { searchWithSequencing } = useSearchSequencing({
    searchAction: searchUserMention,
    minQueryLength: 1
  });

  const editablePost = useSelector(selectPostById);
  const { t } = useTranslation();
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [showMentions, setShowMentions] = useState<boolean>(false);
  const [mentionFilter, setMentionFilter] = useState<string>("");

  const [existingImages, setExistingImages] = useState<string[]>([]);
  const existingImagesRef = useRef<string[]>([]);
  
  // Check if iOS version is 26+ for glassmorphism
  const shouldUseGlassmorphism = Platform.OS === 'ios' && 
    Platform.Version && 
    parseInt(Platform.Version as string, 10) >= 26;
  
  // Enhanced image picker for new images
  const {
    imagesData,
    allImagesUploaded,
    isAnyImageUploading,
    pickImages,
    pickImageFromCamera,
    removeImage: removeNewImage,
    clearAllImages,
  } = useEnhancedImagePicker();
  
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

  // Combine existing images with new images (use S3 URL if uploaded, otherwise local URI)
  const newImageUris = imagesData.map((img: any) => 
    img.uploadState.s3Url || img.uri
  );
  const allImages = [...existingImages, ...newImageUris];

  useEffect(() => {
    if (postId) {
      dispatch(getPostByIdThunk(+postId));
    }
  }, [postId]);

  useEffect(() => {
    if (editablePost) {
      setText(editablePost.content || "");
      setExistingImages(editablePost.images || []);
    }
  }, [editablePost]);

  // Keep ref updated with current existingImages state
  useEffect(() => {
    existingImagesRef.current = existingImages;
  }, [existingImages]);

  useLayoutEffect(() => {
    return () => {
      clearAllImages(); // cleanup new images
    };
  }, [clearAllImages]);

  // Additional cleanup when component loses focus
  useFocusEffect(
    useCallback(() => {
      return () => {
        // Clear new images when navigating away from this screen
        clearAllImages();
      };
    }, [clearAllImages])
  );

  useLayoutEffect(() => {
    // Edit button is only enabled when:
    // 1. Text is not empty
    // 2. No new images are currently uploading  
    // 3. If there are new images, they must all be uploaded
    const canEdit = text.trim() !== "" && 
                   !isAnyImageUploading && 
                   (imagesData.length === 0 || allImagesUploaded);

    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handlePost}
          style={{
            paddingVertical: 10,
            borderRadius: 10,
            paddingHorizontal: 14,
            backgroundColor: canEdit 
              ? (shouldUseGlassmorphism ? 'transparent' : Colors[colorScheme].buttonBackgroundColor)
              : (shouldUseGlassmorphism ? 'transparent' : Colors[colorScheme].secondaryTextColor),
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            minWidth: 70,
          }}
          disabled={loading || !canEdit}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color={Colors[colorScheme].buttonTextColor}
            />
          ) : (
            <Text style={{ color: canEdit ? shouldUseGlassmorphism ? Colors[colorScheme].ios26textActive : Colors[colorScheme].buttonTextColor: shouldUseGlassmorphism ? Colors[colorScheme].ios26textInactive : Colors[colorScheme].buttonTextColor }}>
              {t('conf_post.edit')}
            </Text>
          )}
        </TouchableOpacity>
      ),
      headerStyle: {
        backgroundColor: Colors[colorScheme].backgroundColor,
      },
      headerTintColor: Colors[colorScheme].textColor,
    });
  }, [navigation, colorScheme, text, loading, isAnyImageUploading, allImagesUploaded, imagesData.length, shouldUseGlassmorphism]);

  const handlePost = useCallback(async () => {
    if (text.trim() === "") return;
    setLoading(true);

    try {
      // Check if all new images are uploaded (they should be auto-uploaded)
      if (imagesData.length > 0 && !allImagesUploaded) {
        // New images are still uploading, wait for them
        setLoading(false);
        return;
      }

      const region = editablePost.region;
      const id = editablePost.id;

      // Calculate fresh allImages to ensure we have the latest state
      const currentNewImageUris = imagesData.map((img: any) => 
        img.uploadState.s3Url || img.uri
      );
      const finalImages = [...existingImagesRef.current, ...currentNewImageUris];

      dispatch(
        editPostThunk({
          id,
          images: finalImages, // Send all image URLs (existing + new)
          content: text,
          region,
        }),
      ).then(() => {
        setLoading(false);
        setText("");
        clearAllImages(); // Clear new images
        router.back();
      });
    } catch (e) {
      setLoading(false);
      Alert.alert("Error", "Something went wrong while editing the post");
    }
  }, [existingImages, imagesData, text, editablePost, allImagesUploaded, clearAllImages, dispatch]);

  const handleTextChange = (newText: string) => {
    const processedText = validateAndProcessText(newText, text);
    setText(processedText);
    const atIndex = processedText.lastIndexOf("@");
    if (atIndex !== -1) {
      const afterAt = processedText.slice(atIndex + 1);
      const hasSpaceAfterAt = afterAt.includes(" ");
      if (!hasSpaceAfterAt) {
        setShowMentions(true);
        setMentionFilter(afterAt.toLowerCase());
        // Real-time search - dispatch immediately for any character after @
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

  const handleRemoveImage = (uri: string) => {
    
    // Check if it's an existing image (HTTP URL)
    if (existingImages.includes(uri)) {
      setExistingImages((prev) => prev.filter((img) => img !== uri));
    } else {
      // It's a new image - find by either local URI or S3 URL
      const imageIndex = imagesData.findIndex((img: any) => 
        img.uri === uri || img.uploadState.s3Url === uri
      );
      if (imageIndex !== -1) {
        removeNewImage(imageIndex);
      } else {
      }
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
        backgroundColor: !showMentions
          ? Colors[colorScheme].backgroundColor
          : Colors[colorScheme].boxBackgroundColor,
        flex: 1,
      }}
    >
      <KeyboardAvoidingView
        style={{
          flex: 1,
          backgroundColor: Colors[colorScheme].backgroundColor,
        }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 92 : 0}
      >
        <View style={{ flex: 1, position: "relative" }}>
          <TextInput
            multiline
            value={text}
            onChangeText={handleTextChange}
            placeholder={t('conf_post.questions')}
            placeholderTextColor={Colors[colorScheme].secondaryTextColor}
            style={{
              flex: 1,
              color: Colors[colorScheme].textColor,
              textAlignVertical: "top",
              fontSize: 14,
              letterSpacing: 0.5,
              paddingHorizontal: 16,
              paddingVertical: 36,
            }}
          />
          <TextLimitsDisplay text={text} />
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
                        fontWeight: "400",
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
            {allImages?.length > 0 && (
              <View style={{ width: "100%", marginBottom: 20 }}>
                <FlatList
                  data={allImages}
                  horizontal
                  style={{ paddingLeft: 20, overflow: "visible" }}
                  renderItem={({ item, index }) => {
                    const isExistingImage = existingImages.includes(item);
                    // Find imageData by either local URI or S3 URL
                    const imageData = imagesData.find((img: any) => 
                      img.uri === item || img.uploadState.s3Url === item
                    );
                    const isUploadedS3Image = imageData?.uploadState?.s3Url === item;
                    
                    return (
                      <TouchableOpacity
                        onPress={() =>
                          router.push({
                            pathname: "/media-player",
                            params: {
                              uris: JSON.stringify(allImages),
                              index: index,
                              id: `${index}`,
                            },
                          })
                        }
                        key={index}
                      >
                        {isExistingImage || isUploadedS3Image ? (
                          <AutoWidthImage
                            source={{ uri: item }}
                            isMultipleImages={allImages.length > 1}
                            totalImages={allImages.length}
                            allImageUrls={allImages}
                            maxHeight={150}
                            style={{ borderRadius: 10 }}
                          />
                        ) : imageData ? (
                          <ImageWithUploadProgress
                            uri={item}
                            uploadProgress={imageData.uploadState?.progress || 0}
                            isUploading={imageData.uploadState?.isUploading === true && imageData.uploadState?.progress < 100}
                            isMultiple={allImages.length > 1}
                            totalImages={allImages.length}
                            maxHeight={150}
                          />
                        ) : (
                          <AutoWidthImage
                            source={{ uri: item }}
                            isMultipleImages={allImages.length > 1}
                            totalImages={allImages.length}
                            allImageUrls={allImages}
                            maxHeight={150}
                            style={{ borderRadius: 10 }}
                          />
                        )}
                      <TouchableOpacity
                        onPress={() => handleRemoveImage(item)}
                        style={{
                          position: "absolute",
                          top: -12,
                          right: -12,
                          borderRadius: 10,
                          width: 24,
                          height: 24,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <RemoveMediaIcon
                          width={16}
                          height={16}
                          color={Colors[colorScheme].textColor}
                        />
                      </TouchableOpacity>
                    </TouchableOpacity>
                  );
                }}
                  contentContainerStyle={{ gap: 6 }}
                  keyExtractor={(_, index) => index.toString()}
                  showsHorizontalScrollIndicator={false}
                />
              </View>
            )}
            <View
              style={{
                flexDirection: "row",
                gap: 10,
                paddingHorizontal: 16,
                paddingBottom: 10,
              }}
            >
              <TouchableOpacity
                onPress={() => pickImages('posts')}
                disabled={isAnyImageUploading}
                style={{
                  paddingVertical: 8,
                  justifyContent: "center",
                  alignItems: "center",
                  flexDirection: "row",
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  gap: 10,
                  flexGrow: 1,
                  backgroundColor: Colors[colorScheme].boxBackgroundColor,
                  opacity: isAnyImageUploading ? 0.6 : 1,
                }}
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
                disabled={isAnyImageUploading}
                style={{
                  paddingVertical: 8,
                  justifyContent: "center",
                  alignItems: "center",
                  flexDirection: "row",
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  gap: 10,
                  flexGrow: 1,
                  backgroundColor: Colors[colorScheme].boxBackgroundColor,
                  opacity: isAnyImageUploading ? 0.6 : 1,
                }}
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
            </View>
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
