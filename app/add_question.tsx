import CameraIcon from '@/assets/svg/camera';
import GalleryIcon from '@/assets/svg/gallery';
import WarningFilled from '@/assets/svg/warning-filled';
import { postAddQuestion } from '@/axios/services/feedService';
import { ImageWithUploadProgress } from "@/components/ImageWithUploadProgress";
import TextInput from '@/components/text_input';
import { TextLimitsDisplay } from '@/components/TextLimitsDisplay';
import WarningBottomSheet, { WarningBottomSheetRef } from '@/components/warning_bottom_sheet';
import { Colors } from '@/constants/Colors';
import { useEnhancedImagePicker } from '@/hooks/image/useEnhancedImagePicker';
import { useAppDispatch, useAppSelector } from '@/hooks/redux/useRedux';
import { useSearchSequencing } from '@/hooks/search/useSearchSequencing';
import { useColorScheme } from '@/hooks/useColorScheme';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { searchUserMention } from '@/redux/slices/SearchSlice/asyncThunk';
import { selectSearchResult } from '@/redux/slices/SearchSlice/SearchSlice';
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

export default function AddQuestionScreen() {
  const dispatch = useAppDispatch();
  
  // Universal search sequencing for mentions
  const { searchWithSequencing } = useSearchSequencing({
    searchAction: searchUserMention,
    minQueryLength: 1
  });
  
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? 'dark';
  const user = useAppSelector(selectUser);
  const [title, setTitle] = useState('');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [illegalWords, setIllegalWords] = useState<string[]>([]);
  const warningRef = useRef<WarningBottomSheetRef>(null);
  const { t } = useTranslation();
  
  // Check if iOS version is 26+ for glassmorphism
  const shouldUseGlassmorphism = Platform.OS === 'ios' && 
    Platform.Version && 
    parseInt(Platform.Version as string, 10) >= 26;
  const [activeField, setActiveField] = useState<'title' | 'question' | null>(
    null,
  );
  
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

  // Cleanup images when component unmounts or loses focus
  useFocusEffect(
    useCallback(() => {
      return () => {
        // Clear images when navigating away from this screen
        clearAllImages();
      };
    }, [clearAllImages])
  );
  
  const handlePost = useCallback(async () => {
    if (title.trim() === '' || question.trim() === '') return;
    setLoading(true);
    
    try {
      // Check if all images are uploaded (they should be auto-uploaded)
      if (imagesData.length > 0 && !allImagesUploaded) {
        // Images are still uploading, wait for them
        setLoading(false);
        return;
      }

      // Now create the question with uploaded S3 URLs
      const requestData = {
        title: title,
        content: question,
        region: Number(`${user?.edu_info.id?.toString().slice(0, 3)}0000`),
        images: uploadedS3Urls, // Use the uploaded S3 URLs
      };
      
      const response = await postAddQuestion(requestData);
      
      // Success - clear everything and navigate
      setLoading(false);
      setTitle('');
      setQuestion('');
      clearAllImages();
      
      // Navigate back to feed - user can pull-to-refresh to see new question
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
  }, [title, question, imagesData.length, allImagesUploaded, uploadedS3Urls, user?.region, clearAllImages, dispatch]);
  
  useLayoutEffect(() => {
    // Post button is only enabled when:
    // 1. Both title AND question have content
    // 2. No images are currently uploading  
    // 3. If there are images, they must all be uploaded
    const canPost = (title.trim() !== '' && question.trim() !== '') && 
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
            backgroundColor: canPost 
              ? (shouldUseGlassmorphism ? 'transparent' : Colors[colorScheme].buttonBackgroundColor)
              : (shouldUseGlassmorphism ? 'transparent' : Colors[colorScheme].secondaryTextColor),
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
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
            <Text style={{ color: canPost ? shouldUseGlassmorphism ? Colors[colorScheme].ios26textActive : Colors[colorScheme].buttonTextColor: shouldUseGlassmorphism ? Colors[colorScheme].ios26textInactive : Colors[colorScheme].buttonTextColor }}>
              {t('conf_post.post')}
            </Text>
          )}
        </TouchableOpacity>
      ),
      headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
      headerTintColor: Colors[colorScheme].textColor,
    });
  }, [navigation, colorScheme, title, question, loading, handlePost, isAnyImageUploading, allImagesUploaded, imagesData.length, shouldUseGlassmorphism]);

  const detectMentions = (text: string) => {
    const atIndex = text.lastIndexOf('@');
    if (atIndex !== -1) {
      const afterAt = text.slice(atIndex + 1);
      const hasSpaceAfterAt = afterAt.includes(' ');
      if (!hasSpaceAfterAt) {
        setShowMentions(true);
        setMentionFilter(afterAt.toLowerCase());
        // Real-time search - dispatch immediately for any character after @
        searchWithSequencing(afterAt);
      } else {
        setShowMentions(false);
        setMentionFilter('');
        searchWithSequencing(null); // Clear search state
      }
    } else {
      setShowMentions(false);
      setMentionFilter('');
      searchWithSequencing(null); // Clear search state
    }
  };

  const handleTitleChange = (newText: string) => {
    // Enforce 70 character limit for title
    if (newText.length > 70) {
      return;
    }
    const processedText = validateAndProcessText(newText, title);
    setTitle(processedText);
    setActiveField('title');
    detectMentions(processedText);
  };

  const handleQuestionChange = (newText: string) => {
    const processedText = validateAndProcessText(newText, question);
    setQuestion(processedText);
    setActiveField('question');
    detectMentions(processedText);
  };

  const handleMentionSelect = (profile: SuggestedProfile) => {
    if (!activeField) return;

    const currentText = activeField === 'title' ? title : question;
    const atIndex = currentText.lastIndexOf('@');

    if (atIndex !== -1) {
      const beforeAt = currentText.slice(0, atIndex);
      const newText = beforeAt + '@' + profile.nickname + ' ';
      if (activeField === 'title') {
        setTitle(newText);
      } else {
        setQuestion(newText);
      }
      setShowMentions(false);
      setMentionFilter('');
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
        behavior='padding'
        keyboardVerticalOffset={92}
      >
        <View style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={{
              paddingVertical: 36,
              paddingHorizontal: 16,
              gap: 20,
            }}
            style={{ flex: 1, position: 'relative' }}
          >
            <View>
              <TextInput
                placeholder={t('conf_post.title')}
                label={t('edit_title')}
                value={title}
                onChangeText={handleTitleChange}
                onFocus={() => setActiveField('title')}
              />
              <Text
                style={{
                  color: title.length > 60 ? Colors[colorScheme].redColor : Colors[colorScheme].secondaryTextColor,
                  fontSize: 12,
                  textAlign: 'right',
                  marginTop: 4,
                  opacity: 0.7,
                }}
              >
                {title.length}/70
              </Text>
            </View>
            <TextInput
              placeholder={t('conf_post.questions')}
              label={t('edit_harc')}
              multiline
              textInputHeight={274}
              value={question}
              onChangeText={handleQuestionChange}
              onFocus={() => setActiveField('question')}
            />
            <TextLimitsDisplay text={title + '\n' + question} />
          </ScrollView>

          <Svg
            width="100%"
            height={40}
            style={{ position: 'absolute', bottom: 0, left: 0 }}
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
              width: '100%',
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
              style={{ width: '100%' }}
            >
              {filteredProfiles.map((profile, index) => (
                <Pressable
                  key={`mention-${profile.nickname}-${index}`}
                  style={{
                    width: '100%',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                  }}
                  onPress={() => handleMentionSelect(profile)}
                >
                  <SmartImageAvatar imgKey={profile.avatar_url} />
                  <View
                    style={{
                      flex: 1,
                      height: '100%',
                      alignItems: 'center',
                      gap: 10,
                      flexDirection: 'row',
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
                      {profile.full_name}{' '}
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
            {imagesData.length > 0 && (
              <View style={{ width: '100%', marginBottom: 10 }}>
                <FlatList
                  data={imagesData}
                  horizontal
                  style={{ paddingLeft: 20, overflow: 'visible' }}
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
                          pathname: '/media-player',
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

            <View
              style={{
                flexDirection: 'row',
                gap: 10,
                paddingHorizontal: 16,
                paddingBottom: 10,
              }}
            >
              <TouchableOpacity
                onPress={() => pickImages('questions')}
                style={{
                  paddingVertical: 8,
                  justifyContent: 'center',
                  alignItems: 'center',
                  flexDirection: 'row',
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  gap: 10,
                  flexGrow: 1,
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
                onPress={() => pickImageFromCamera('questions')}
                style={{
                  paddingVertical: 8,
                  justifyContent: 'center',
                  alignItems: 'center',
                  flexDirection: 'row',
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  gap: 10,
                  flexGrow: 1,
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
            </View>
          </>
        )}
      </KeyboardAvoidingView>
      
      <WarningBottomSheet
        ref={warningRef}
        icon={<WarningFilled />}
        title={t('illegal_words.title')}
        description={`${t('illegal_words.description')} ${illegalWords.join(', ')}`}
        buttonText={t('illegal_words.button')}
      />
    </SafeAreaView>
  );
}
