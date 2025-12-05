import { useScrollContext } from '@/app/(main)/_layout';
import CheckmarkSingle from '@/assets/svg/checkmarkSingle';
import MediaIcon from '@/assets/svg/media';
import MessageSendIcon from '@/assets/svg/message-send';
import NoPostIcon from '@/assets/svg/no-post-icon';
import XIcon from '@/assets/svg/x-icon';
import {
  deleteAnswer,
  deleteAnswerReply,
  editAnswer,
  editAnswerReply,
  postAnswer,
  postAnswerReplay,
  postQuestionReact,
} from '@/axios/services/feedService';
import AutoWidthImage from '@/components/auto_width_image';
import Gutter from '@/components/Gutter';
import { Colors } from '@/constants/Colors';
import { actions, obj, RATE } from '@/constants/feed/actions';
import { useEnhancedImagePicker } from '@/hooks/image/useEnhancedImagePicker';
import { useAppDispatch, useAppSelector } from '@/hooks/redux/useRedux';
import { useSearchSequencing } from '@/hooks/search/useSearchSequencing';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useLike } from '@/hooks/uselike';
import { setAnswerReplayBottomSheet } from '@/redux/slices/bottomSheetsSlice/BottomSheetsSlice';
import {
  selectAnswers,
  setAddAnswer,
  setAddAnswerReply,
  setDeleteAnswer,
  setDeleteAnswerReply,
  setEditAnswer,
  setEditAnswerReply,
  setUpdateAnswerQuestionVote,
} from '@/redux/slices/feedSlice/FeedSlice';
import {
  selectAllImagesUploaded,
  selectImages,
  selectImagesData,
  selectImagesSizes,
  selectUploadedS3Urls
} from '@/redux/slices/imageSlice/ImageSlice';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { searchUserMention } from '@/redux/slices/SearchSlice/asyncThunk';
import { selectSearchResult } from '@/redux/slices/SearchSlice/SearchSlice';
import { SmartImageAvatar } from '@/utils/imageUtils/smartImageAvatar';
import { validateCommentText } from '@/utils/textValidation';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetFlatList,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import { useRouter } from 'expo-router';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Pressable,
  Text,
  TouchableOpacity,
  View,
  Platform
} from 'react-native';
import { ScrollView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AnswerActionsBottomSheet, { AnswerActionsBottomSheetRef } from './answer_actions_bottom_sheet';
import AnswerItem, { Answer } from './answer_item';
import { Flex } from './flex';
import { ImageWithUploadProgress } from './ImageWithUploadProgress';
import * as Device from 'expo-device';
export interface SuggestedProfile {
  avatar_url: string;
  full_name: string;
  nickname: string;
}

interface AnswersBottomSheetProps {
  answers?: Answer[];
  id: number;
  onAnswerSend?: (data: {
    answer: string;
    images: string[];
    answerId: string;
  }) => void;
  onAnswerOptionsPress?: (answerId: string) => void;
  disableOwnProfileNavigation?: boolean;
}

export interface AnswersBottomSheetRef {
  open: () => void;
  close: () => void;
}

const AnswersBottomSheet = forwardRef<
  AnswersBottomSheetRef,
  AnswersBottomSheetProps
>(({ answers = [], id, onAnswerSend, onAnswerOptionsPress, disableOwnProfileNavigation }, ref) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();

  // Universal search sequencing for mentions
  const { searchWithSequencing } = useSearchSequencing({
    searchAction: searchUserMention,
    minQueryLength: 1
  });

  const router = useRouter();
  const sheetRef = useRef<BottomSheet>(null);
  const textInputRef = useRef<any>(null);
  const answerActionsRef = useRef<AnswerActionsBottomSheetRef>(null);
  const colorScheme = useColorScheme() ?? 'dark';
  const insets = useSafeAreaInsets();
  const [answer, setAnswer] = useState<string>('');
  const [sendingLoading, setSendingLoading] = useState<boolean>(false);
  const [localImagesSizes, setLocalImagesSizes] = useState<string[]>([]);
  const [showMentions, setShowMentions] = useState<boolean>(false);
  const [mentionFilter, setMentionFilter] = useState<string>('');
  // Edit mode state
  const [editMode, setEditMode] = useState<{
    isEditing: boolean;
    answerId?: string;
    replyId?: string;
    type?: 'answer' | 'reply';
    originalContent?: string;
  }>({ isEditing: false });
  const user = useAppSelector(selectUser);
  const answersList = useAppSelector(selectAnswers);
  const media = useAppSelector(selectImages);
  const updateLikes = useLike();
  const selectedImages = useAppSelector(selectImages);
  const imagesSizes = useAppSelector(selectImagesSizes);
  // New enhanced image system
  const imagesData = useAppSelector(selectImagesData);
  const allImagesUploaded = useAppSelector(selectAllImagesUploaded);
  const uploadedS3Urls = useAppSelector(selectUploadedS3Urls);

  const {
    pickImages: pickImagesEnhanced,
    pickImageFromCamera,
    removeImage: removeImageEnhanced,
    clearAllImages,
    isAnyImageUploading
  } = useEnhancedImagePicker();
  const [answerId, setAnswerId] = useState<null | string>(null);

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

  // Синхронизируем локальное состояние с Redux для размеров изображений
  useEffect(() => {
    if (imagesSizes.length > 0 && imagesSizes.length !== localImagesSizes.length) {
      setLocalImagesSizes([...imagesSizes]);
    }
  }, [media, imagesSizes, localImagesSizes]);

  const handleReply = (id: string, username: string) => {
    setAnswerId(id);
    const newAnswer = answer + `@${username} `;
    setAnswer(newAnswer);

    setTimeout(() => {
      textInputRef.current?.focus();
    }, 100);
  };

  const handleAnswerChange = (text: string) => {
    const processedText = validateCommentText(text, answer);
    setAnswer(processedText);

    const atIndex = processedText.lastIndexOf('@');
    if (atIndex !== -1) {
      const afterAt = processedText.slice(atIndex + 1);
      const beforeAt = processedText.slice(0, atIndex);

      const hasSpaceAfterAt = afterAt.includes(' ');

      if (!hasSpaceAfterAt) {
        setShowMentions(true);
        setMentionFilter(afterAt.toLowerCase());
        // Use sequenced search instead of direct dispatch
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

  const handleMentionSelect = (profile: SuggestedProfile) => {
    const atIndex = answer.lastIndexOf('@');
    if (atIndex !== -1) {
      const beforeAt = answer.slice(0, atIndex);
      const newAnswer = beforeAt + '@' + profile.nickname + ' ';
      setAnswer(newAnswer);
      setShowMentions(false);
      setMentionFilter('');
    }
  };

  // Get all images for media player (combine both systems)
  const getAllImages = () => {
    const allImages = [...selectedImages];
    imagesData.forEach((imageData: any) => {
      if (imageData.uploadState.s3Url) {
        allImages.push(imageData.uploadState.s3Url);
      } else {
        allImages.push(imageData.uri);
      }
    });
    return allImages;
  };

  const handleSendAnswer = useCallback(async () => {
    // Check both old and new image systems
    const hasImages = selectedImages.length > 0 || imagesData.length > 0;
    if (!answer.trim() && !hasImages) return;

    // If using enhanced system, wait for uploads to complete
    if (imagesData.length > 0 && !allImagesUploaded) {
      // Prevent sending if images are still uploading
      return;
    }

    setSendingLoading(true);

    if (editMode.isEditing) {
      // Handle edit mode
      await handleEditAnswer();
      return;
    }

    // Combine images from both systems
    let imagesToSend = [...uploadedS3Urls]; // Enhanced system S3 URLs

    // Add selectedImages (legacy system) if any exist
    if (selectedImages.length > 0) {
      imagesToSend = [...imagesToSend, ...selectedImages];
    }

    if (answerId) {
      postAnswerReplay({
        answer: parseInt(answerId),
        content: answer.trim(),
        images: imagesToSend,
      })
        .then((res) => {
          setSendingLoading(false);
          setAnswer('');
          setAnswerId(null);
          dispatch(setAddAnswerReply({
            answerId: parseInt(answerId),
            reply: res.data,
          }));
          clearAllImages(); // Clear enhanced image system
        })
        .catch((err) => {
          setSendingLoading(false);
        });
    } else {
      postAnswer({
        question: id,
        content: answer.trim(),
        images: imagesToSend,
      })
        .then((res) => {
          dispatch(setAddAnswer({ data: res.data, images: res.data.images || [] }));
          setSendingLoading(false);
          setAnswer('');
          clearAllImages(); // Clear enhanced image system
        })
        .catch(() => {
          setSendingLoading(false);
        });
    }
  }, [answer, localImagesSizes, imagesSizes, answerId, id, media, selectedImages, dispatch, imagesData, allImagesUploaded, uploadedS3Urls, clearAllImages, editMode]);


  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => {
      return (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={1}
          opacity={1}
          style={{ zIndex: 100 }}
          pressBehavior="close"
          onPress={() => {
            textInputRef.current?.blur(); // Dismiss keyboard when backdrop is pressed
          }}
        />
      );
    },
    []
  );
  useImperativeHandle(ref, () => ({
    open: () => sheetRef.current?.expand(),
    close: () => {
      textInputRef.current?.blur(); // Dismiss keyboard
      sheetRef.current?.close();
    },
  }));

  const onUpVote = (item: any) => {
    if (item.rating.up.includes(user.id)) {
      postQuestionReact({
        action: actions.UN_RATE_ACTION,
        rate: RATE.UP,
        obj: obj.QUESTION_ANSWER,
        id: item.id,
      }).then((res) => {
        dispatch(
          setUpdateAnswerQuestionVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      });
    } else {
      postQuestionReact({
        action: actions.RATE_ACTION,
        rate: RATE.UP,
        obj: obj.QUESTION_ANSWER,
        id: item.id,
      }).then((res) => {
        dispatch(
          setUpdateAnswerQuestionVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      });
    }
  };

  const onDownvote = (item: any) => {
    if (item.rating.down.includes(user.id)) {
      postQuestionReact({
        action: actions.UN_RATE_ACTION,
        rate: RATE.DOWN,
        obj: obj.QUESTION_ANSWER,
        id: item.id,
      }).then((res) => {
        dispatch(
          setUpdateAnswerQuestionVote({
            id: item.id,
            rating: res?.data.rating,
          }),
        );
      });
    } else {
      postQuestionReact({
        action: actions.RATE_ACTION,
        rate: RATE.DOWN,
        obj: obj.QUESTION_ANSWER,
        id: item.id,
      }).then((res) => {
        dispatch(
          setUpdateAnswerQuestionVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      });
    }
  };



  // Use scroll context if available, otherwise fallback to null
  let setScrollOffset: ((offset: number) => void) | null = null;
  try {
    const scrollContext = useScrollContext();
    setScrollOffset = scrollContext.setScrollOffset;
  } catch (error) {
    // ScrollContext not available, that's okay
    setScrollOffset = null;
  }

  const handleNavigateToProfile = (userId: string) => {
    // Dismiss keyboard and close the bottom sheet
    textInputRef.current?.blur();
    sheetRef.current?.close();

    // Check if it's the current user's ID
    if (user?.id && user.id.toString() === userId) {
      // Don't navigate to own profile if disabled
      if (disableOwnProfileNavigation) {
        return;
      }
      // Navigate to own profile
      setScrollOffset?.(0); // Reset scroll position to show input bar
      router.push("/(main)/(profile)/userProfile/UserProfile");
    } else {
      // Navigate to other user's profile
      setScrollOffset?.(0); // Reset scroll position to show input bar
      const timestamp = Date.now();
      router.push({
        pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
        params: {
          id: userId,
          key: `${userId}-${timestamp}` // Force new instance
        },
      });
    }
  };

  const handleReplyLike = (compositeId: string) => {
    // Parse the composite ID (format: "answerId-replyId")
    const [answerId, replyId] = compositeId.split('-');

    if (!answerId || !replyId) {
      console.error('Invalid composite ID format:', compositeId);
      return;
    }

    // Find the reply to get its current like status
    const answer = answersList.results.find((a: any) => a.id.toString() === answerId);
    if (!answer?.replies?.results) {
      console.error('Answer or replies not found for ID:', answerId);
      return;
    }

    const reply = answer.replies.results.find((r: any) => r.id.toString() === replyId);
    if (!reply) {
      console.error('Reply not found for ID:', replyId);
      return;
    }

    // Use the same pattern as comment replies
    updateLikes({
      obj: 'question_reply',
      itemId: parseInt(answerId),
      isLiked: reply?.likes?.is_liked,
      from: "answer",
      replyId: parseInt(replyId),
    });
  };

  const handleEditAction = (data: { answerId: string; replyId?: string; content: string; type: 'answer' | 'reply' }) => {
    setEditMode({
      isEditing: true,
      answerId: data.answerId,
      replyId: data.replyId,
      type: data.type,
      originalContent: data.content,
    });
    setAnswer(data.content);
    answerActionsRef.current?.close();
    setTimeout(() => {
      textInputRef.current?.focus();
    }, 100);
  };

  const handleDeleteAction = async (data: { answerId: string; replyId?: string; type: 'answer' | 'reply' }) => {
    try {
      if (data.type === 'answer') {
        await deleteAnswer(parseInt(data.answerId));
        dispatch(setDeleteAnswer(parseInt(data.answerId)));
      } else {
        await deleteAnswerReply(parseInt(data.replyId!));
        dispatch(setDeleteAnswerReply({
          answerId: parseInt(data.answerId),
          replyId: parseInt(data.replyId!)
        }));
      }
      answerActionsRef.current?.close();
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  const handleCancelEdit = () => {
    setEditMode({ isEditing: false });
    setAnswer("");
  };

  const handleEditAnswer = async () => {
    if (!editMode.answerId || !answer.trim()) {
      setSendingLoading(false);
      return;
    }

    try {
      if (editMode.type === 'answer') {
        await editAnswer(parseInt(editMode.answerId), answer.trim());
        dispatch(setEditAnswer({
          answerId: parseInt(editMode.answerId),
          content: answer.trim()
        }));
      } else if (editMode.type === 'reply') {
        await editAnswerReply(parseInt(editMode.replyId!), answer.trim());
        dispatch(setEditAnswerReply({
          answerId: parseInt(editMode.answerId),
          replyId: parseInt(editMode.replyId!),
          content: answer.trim()
        }));
      }

      // Reset edit mode
      setEditMode({ isEditing: false });
      setAnswer("");
      setSendingLoading(false);

    } catch (error) {
      console.error('Edit error:', error);
      setSendingLoading(false);
    }
  };

  const emptyComponent = useCallback(
    () => (
      <Flex justifyContent={"center"} alignItems={"center"}>
        <Gutter size={8} />
        <NoPostIcon color={Colors[colorScheme].textColor} />
        <Gutter size={3} />
        <Text style={{ fontSize: 20, color: Colors[colorScheme].textColor }}>
          {t("answers_bottom_sheet.noAnswers")}
        </Text>
      </Flex>
    ),
    [colorScheme, t],
  );

  return (
    <BottomSheet
      ref={sheetRef}
      enableDynamicSizing={false}
      enablePanDownToClose={true}
      snapPoints={['100%']}
      detached={true}
      index={-1}
      handleIndicatorStyle={{ backgroundColor: Colors[colorScheme].textColor }}
      backgroundStyle={{
        backgroundColor: Colors[colorScheme].backgroundColor,
        alignContent: 'center',
        justifyContent: 'center',
      }}
      containerStyle={{
        maxWidth: 768,
        marginHorizontal: 'auto',
        width: '100%',
        zIndex: 10000,
        marginTop: insets.top,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.18,
        shadowRadius: 12,
        elevation: 8,
      }}
      backdropComponent={renderBackdrop}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
    >
      <Text
        style={{
          width: '100%',
          textAlign: 'center',
          color: Colors[colorScheme].textColor,
          fontSize: 16,
          fontWeight: '500',
          letterSpacing: 0.15,
          marginBottom: 8,
        }}
      >
        {t("answers_bottom_sheet.title")}
      </Text>

      <View style={{ flex: 1, width: '100%' }}>
        <BottomSheetFlatList
          ListEmptyComponent={emptyComponent}
          data={answersList.results}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item: any, index: number) => item.id ? item.id.toString() : index.toString()}
          style={{ width: '100%' }}
          contentContainerStyle={{
            padding: 16,
            paddingRight: 16,
            gap: 10,
            width: '100%',
          }}
          renderItem={({ item }: { item: any }) => (
            <AnswerItem
              key={item.id}
              answer={item}
              onReply={handleReply}
              onLike={handleReplyLike}
              onOptions={(data) => {
                // Close answer replay bottom sheet if it's open
                dispatch(setAnswerReplayBottomSheet({ data: null, isOpen: false }));
                answerActionsRef.current?.open(data);
              }}
              onAnswer={() => console.log('Answer content pressed')}
              onUpvote={() => onUpVote(item)}
              onDownvote={() => onDownvote(item)}
              onNavigateToProfile={handleNavigateToProfile}
              onCloseBottomSheet={() => sheetRef.current?.close()}
              isUpvoted={item?.rating?.up?.includes(user?.id)}
              isDownvoted={item?.rating?.down?.includes(user?.id)}
              downvotesCount={item?.rating?.down?.length}
              upvotesCount={item?.rating?.up?.length}
              disableOwnProfileNavigation={disableOwnProfileNavigation}
            />
          )}
        />
      </View>
      <View
        style={{
          width: '100%',
          backgroundColor: Colors[colorScheme].backgroundColor,
          paddingHorizontal: 8,
          paddingTop: 8,
          paddingBottom: insets.bottom,
        }}
      >
        <View
          style={{
            backgroundColor: Colors[colorScheme].boxBackgroundColor,
            borderRadius: 22,
            paddingHorizontal: 24,
            width: '100%',
            paddingVertical: 10,
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {(selectedImages.length > 0 || imagesData.length > 0) && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingVertical: 10 }}
            >
              {/* Selected images (immediate display) */}
              {selectedImages.map((uri: string, index: number) => (
                <Pressable
                  key={`selected-${index}`}
                  style={{
                    width: 100,
                    height: 100,
                    borderRadius: 12,
                    overflow: 'hidden',
                  }}
                  onPress={() => {
                    // Could open media player here if needed
                  }}
                >
                  <AutoWidthImage
                    source={{ uri }}
                    maxHeight={150}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: 12,
                    }}
                  />
                </Pressable>
              ))}

              {/* Enhanced system images with upload progress */}
              {imagesData.map((imageData: any, index: number) => (
                <Pressable
                  key={`enhanced-${index}`}
                  style={{
                    width: 100,
                    height: 70,
                    borderRadius: 12,
                  }}
                  onPress={() => {
                    if (!imageData.uploadState.isUploading) {
                      // Could open media player here if needed
                    }
                  }}
                  disabled={imageData.uploadState.isUploading}
                >
                  <ImageWithUploadProgress
                    uri={imageData.uri}
                    uploadProgress={imageData.uploadState.progress}
                    isUploading={imageData.uploadState.isUploading}
                    isMultiple={imagesData.length > 1}
                    totalImages={imagesData.length}
                    maxHeight={150}
                    onRemove={() => removeImageEnhanced(index)}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: 12,
                    }}
                    useFixedSize={true}
                  />
                </Pressable>
              ))}
            </ScrollView>
          )}
          {showMentions && (
            <ScrollView
              contentContainerStyle={{ gap: 10, paddingBottom: 10 }}
              style={{ width: '100%', maxHeight: 100 }}
              keyboardShouldPersistTaps="handled"
            >
              {filteredProfiles.map((profile, index) => (
                <Pressable
                  key={index}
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
                        fontWeight: 400,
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
                          width: '100%',
                        }}
                      >
                        @{profile.nickname}
                      </Text>
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          )}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-end',
              width: '100%',
            }}
          >
            {/* Cancel button on the left side in edit mode */}
            {editMode.isEditing && (
              <TouchableOpacity
                style={{
                  paddingVertical: 0,
                  paddingHorizontal: 0,
                  borderRadius: 4,
                  marginRight: 6,
                  marginLeft: -12,
                }}
                onPress={handleCancelEdit}
              >
                <XIcon
                  color={Colors[colorScheme].textColor}
                  width={25}
                  height={25}
                />
              </TouchableOpacity>
            )}

            <BottomSheetTextInput
              ref={textInputRef}
              value={answer}
              onChangeText={handleAnswerChange}
              style={{
                flex: 1,
                color: Colors[colorScheme].textColor,
                fontSize: 12,
                fontWeight: '400',
                letterSpacing: 0.4,
                paddingVertical: 6,
                paddingLeft: 0,
                paddingRight: 0,
                textAlignVertical: 'center',
              }}
              placeholder={editMode.isEditing ? "Edit your content..." : "Type answer..."}
              placeholderTextColor="#BDBDBD"
              selectionColor={Colors[colorScheme].textColor}
              multiline={true}
            />

            {!sendingLoading && !isAnyImageUploading ? (
              <View style={{ flexDirection: 'row' }}>
                {editMode.isEditing ? (
                  // Apply button on the right side in edit mode
                  <TouchableOpacity
                    style={{
                      paddingVertical: 6,
                      paddingHorizontal: 2,
                      borderRadius: 4,
                      opacity: !answer.trim() ? 0.5 : 1
                    }}
                    onPress={handleSendAnswer}
                    disabled={!answer.trim()}
                  >
                    <CheckmarkSingle color={Colors[colorScheme].textColor} />
                  </TouchableOpacity>
                ) : (
                  // Normal mode buttons
                  <>
                    <TouchableOpacity
                      style={{ marginLeft: 16 }}
                      onPress={() => pickImagesEnhanced('questions')}
                    >
                      <MediaIcon color={Colors[colorScheme].textColor} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{
                        marginLeft: 16,
                        opacity: (!answer.trim() || isAnyImageUploading) ? 0.5 : 1
                      }}
                      onPress={handleSendAnswer}
                      disabled={!answer.trim() || isAnyImageUploading}
                    >
                      <MessageSendIcon color={Colors[colorScheme].textColor} />
                    </TouchableOpacity>
                  </>
                )}
              </View>
            ) : (
              <ActivityIndicator color={Colors[colorScheme].textColor} />
            )}
          </View>
        </View>
      </View>

      <AnswerActionsBottomSheet
        ref={answerActionsRef}
        onEdit={handleEditAction}
        onDelete={handleDeleteAction}
      />
    </BottomSheet>
  );
});

export default AnswersBottomSheet;
