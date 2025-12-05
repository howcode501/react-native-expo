import CameraIcon from "@/assets/svg/camera";
import { useSearchSequencing } from '@/hooks/search/useSearchSequencing';

import GalleryIcon from "@/assets/svg/gallery";
import RemoveMediaIcon from "@/assets/svg/remove-media-icon";
import AutoWidthImage from "@/components/auto_width_image";
import { ImageWithUploadProgress } from "@/components/ImageWithUploadProgress";
import { TextLimitsDisplay } from "@/components/TextLimitsDisplay";
import { Colors } from "@/constants/Colors";
import { useEnhancedImagePicker } from "@/hooks/image/useEnhancedImagePicker";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import { SmartImageAvatar } from '@/utils/imageUtils/smartImageAvatar';
import { validateAndProcessText } from "@/utils/textValidation";
import { useNavigation } from "@react-navigation/native";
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
  TouchableOpacity,
  View
} from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { useSelector } from "react-redux";

import TextInput from "@/components/text_input";
import {
  editQuestionThunk,
  getQuestionByIdThunk,
} from "@/redux/slices/postsSlice/asyncThunk";
import { selectQuestionById } from "@/redux/slices/postsSlice/PostsSlice";
import { searchUserMention } from '@/redux/slices/SearchSlice/asyncThunk';
import { selectSearchResult } from '@/redux/slices/SearchSlice/SearchSlice';

export interface SuggestedProfile {
  avatar_url: string;
  full_name: string;
  nickname: string;
}

export default function EditQuestionScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? "dark";
  const { questionId } = useLocalSearchParams<{ questionId: string }>();
  const dispatch = useAppDispatch();
  const { t } = useTranslation();
  
  // Universal search sequencing for mentions
  const { searchWithSequencing } = useSearchSequencing({
    searchAction: searchUserMention,
    minQueryLength: 1
  });
  const editableQuestion = useSelector(selectQuestionById);

  const [title, setTitle] = useState("");
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [existingImages, setExistingImages] = useState<string[]>([]);
  const existingImagesRef = useRef<string[]>([]);

  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("");
  const [activeField, setActiveField] = useState<"title" | "question" | null>(
    null,
  );
  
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

  // Fetch existing question
  useEffect(() => {
    if (questionId) {
      dispatch(getQuestionByIdThunk(+questionId));
    }
  }, [questionId]);

  useEffect(() => {
    if (editableQuestion) {
      setTitle(editableQuestion.title || "");
      setQuestion(editableQuestion.content || "");
      setExistingImages(editableQuestion.images || []);
    }
  }, [editableQuestion]);

  // Keep ref updated with current existingImages state
  useEffect(() => {
    existingImagesRef.current = existingImages;
  }, [existingImages]);

  useLayoutEffect(() => {
    return () => {
      clearAllImages(); // cleanup new images
    };
  }, [clearAllImages]);
  
  // Fetch existing question
  useEffect(() => {
    if (questionId) {
      dispatch(getQuestionByIdThunk(+questionId));
    }
  }, [questionId]);

  // Prefill values
  useEffect(() => {
    if (editableQuestion) {
      setTitle(editableQuestion.title || "");
      setQuestion(editableQuestion.content || "");
      setExistingImages(editableQuestion.images || []);
    }
  }, [editableQuestion]);

  // Header button
  useLayoutEffect(() => {
    // Edit button is only enabled when:
    // 1. Title or question has content
    // 2. No new images are currently uploading  
    // 3. If there are new images, they must all be uploaded
    const hasContent = title.trim() !== "" || question.trim() !== "";
    const canEdit = hasContent && 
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
  }, [navigation, colorScheme, title, question, loading, isAnyImageUploading, allImagesUploaded, imagesData.length, shouldUseGlassmorphism]);

  const handlePost = useCallback(async () => {
    if (title.trim() === "" && question.trim() === "") return;
    if (isAnyImageUploading || (imagesData.length > 0 && !allImagesUploaded)) return;

    setLoading(true);
    try {
      const id = editableQuestion.id;

      // Calculate fresh allImages to ensure we have the latest state
      const currentNewImageUris = imagesData.map((img: any) => 
        img.uploadState.s3Url || img.uri
      );
      const currentAllImages = [...existingImagesRef.current, ...currentNewImageUris];
      dispatch(
        editQuestionThunk({
          id,
          title,
          content: question,
          images: currentAllImages,
          region: editableQuestion.region,
        }),
      ).then(() => {
        setLoading(false);
        setTitle("");
        setQuestion("");
        clearAllImages();
        setExistingImages([]);
        router.back();
      });
    } catch (e) {
      setLoading(false);
      Alert.alert("Error", "Something went wrong while editing the question");
    }
  }, [title, question, isAnyImageUploading, allImagesUploaded, imagesData.length, existingImages, imagesData, editableQuestion, clearAllImages]);

  // Mentions
  const detectMentions = (newText: string, field: "title" | "question") => {
    const currentText = field === "title" ? title : question;
    const processedText = validateAndProcessText(newText, currentText);
    field === "title" ? setTitle(processedText) : setQuestion(processedText);
    setActiveField(field);

    const atIndex = processedText.lastIndexOf("@");
    if (atIndex !== -1) {
      const afterAt = processedText.slice(atIndex + 1);
      const hasSpace = afterAt.includes(" ");
      if (!hasSpace) {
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

  const handleMentionSelect = (profile: SuggestedProfile) => {
    if (!activeField) return;
    const currentText = activeField === "title" ? title : question;
    const atIndex = currentText.lastIndexOf("@");
    if (atIndex !== -1) {
      const beforeAt = currentText.slice(0, atIndex);
      const newText = beforeAt + "@" + profile.nickname + " ";
      activeField === "title" ? setTitle(newText) : setQuestion(newText);
      setShowMentions(false);
      setMentionFilter("");
    }
  };

  const handleRemoveImage = (uri: string) => {
    // Check if it's an existing image (HTTP URL)
    if (existingImages.includes(uri)) {
      setExistingImages(prev => prev.filter(img => img !== uri));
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
        <View style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={{
              paddingVertical: 36,
              paddingHorizontal: 16,
              gap: 20,
            }}
            style={{ flex: 1, position: "relative" }}
          >
            <TextInput
              placeholder={t('conf_post.title')}
              label={t('edit_title')}
              value={title}
              onChangeText={(t) => detectMentions(t, "title")}
              onFocus={() => setActiveField("title")}
            />
            <TextInput
              placeholder={t('conf_post.questions')}
              label={t('edit_harc')}
              multiline
              textInputHeight={274}
              value={question}
              onChangeText={(t) => detectMentions(t, "question")}
              onFocus={() => setActiveField("question")}
            />
            <TextLimitsDisplay text={title + '\n' + question} />
          </ScrollView>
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
            {allImages.length > 0 && (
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
                onPress={() => pickImages("questions")}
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
                onPress={() => pickImageFromCamera("questions")}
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
