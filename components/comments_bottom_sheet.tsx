import CheckmarkSingle from "@/assets/svg/checkmarkSingle";
import GifIcon from "@/assets/svg/gif-icon";
import MediaIcon from "@/assets/svg/media";
import MessageSendIcon from "@/assets/svg/message-send";
import NoPostIcon from "@/assets/svg/no-post-icon";
import RemoveMediaIcon from "@/assets/svg/remove-media-icon";
import XIcon from "@/assets/svg/x-icon";
import {
  deleteConfComment,
  deleteConfReply,
  deletePostComment,
  deletePostReply,
  deleteRepostComment,
  deleteRepostReply,
  editConfComment,
  editConfReply,
  editPostComment,
  editPostReply,
  editRepostComment,
  editRepostReply,
  postConfComments,
  postConfReplay,
  postPostComments,
  postPostReplay,
  postRePostComments,
  postrePostReplay,
} from "@/axios/services/feedService";
import Gutter from "@/components/Gutter";
import { Colors } from "@/constants/Colors";
import { useEnhancedImagePicker } from "@/hooks/image/useEnhancedImagePicker";
import { useImagePicker } from "@/hooks/image/useImagePicker";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useSearchSequencing } from "@/hooks/search/useSearchSequencing";
import { useColorScheme } from "@/hooks/useColorScheme";
import { setReplayBottomSheet } from "@/redux/slices/bottomSheetsSlice/BottomSheetsSlice";
import {
  getCommentsThunk,
  getConfCommentsThunk,
  getRepostPostCommentsThunk,
} from "@/redux/slices/feedSlice/asyncthunk";
import {
  selectComments,
  selectFeedTypeObj,
  selectPostId,
  setAddCommentReply,
  setAddConfCommentCount,
  setAddFeedCommentCount,
  setDeleteComment,
  setDeleteReply,
  setEditComment,
  setEditReply,
  setUpdateComments,
} from "@/redux/slices/feedSlice/FeedSlice";
import {
  removeImage,
  removeImagesAll,
  selectAllImagesUploaded,
  selectImages,
  // New selectors for enhanced system
  selectImagesData,
  selectImagesSizes,
  selectUploadedS3Urls,
} from "@/redux/slices/imageSlice/ImageSlice";
import { IImageData } from '@/redux/slices/imageSlice/types';
import { searchUserMention } from "@/redux/slices/SearchSlice/asyncThunk";
import { selectSearchResult } from "@/redux/slices/SearchSlice/SearchSlice";
import { GiphyGif, giphyService } from '@/services/giphyService';
import { SmartImageAvatar } from '@/utils/imageUtils/smartImageAvatar';
import { validateCommentText } from '@/utils/textValidation';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetFlatList,
  BottomSheetTextInput,
} from "@gorhom/bottom-sheet";
import { router } from 'expo-router';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import CommentActionsBottomSheet, { CommentActionsBottomSheetRef } from "./comment_actions_bottom_sheet";
import CommentItem, { Comment } from "./comment_item";
import { Flex } from "./flex";
import GiphyBottomSheet, { GiphyBottomSheetRef } from "./GiphyBottomSheet";
import { ImageWithUploadProgress } from "./ImageWithUploadProgress";
import { setGlobalGiphyRef } from "./replay_bottom_sheet";

export interface SuggestedProfile {
  avatar_url: string;
  full_name: string;
  nickname: string;
}

interface CommentsBottomSheetProps {
  comments?: Comment[];
  onCommentSend?: (data: {
    comment: string;
    images: string[];
    commentId: string;
  }) => void;
  disableOwnProfileNavigation?: boolean;
}

export interface CommentsBottomSheetRef {
  open: () => void;
  close: () => void;
}

const CommentsBottomSheet = forwardRef<
  CommentsBottomSheetRef,
  CommentsBottomSheetProps
>(({ comments = [], onCommentSend, disableOwnProfileNavigation }, ref) => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();

  // Universal search sequencing for mentions
  const { searchWithSequencing } = useSearchSequencing({
    searchAction: searchUserMention,
    minQueryLength: 1
  });

  const commentsData = useAppSelector(selectComments);
  const sheetRef = useRef<BottomSheet>(null);
  const textInputRef = useRef<any>(null);
  const commentActionsRef = useRef<CommentActionsBottomSheetRef>(null);
  const giphyBottomSheetRef = useRef<GiphyBottomSheetRef>(null);
  const colorScheme = useColorScheme() ?? "dark";
  const insets = useSafeAreaInsets();
  const [comment, setComment] = useState<string>("");
  const [sendingLoading, setSendingLoading] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [showMentions, setShowMentions] = useState<boolean>(false);
  const [mentionFilter, setMentionFilter] = useState<string>("");
  const [replayId, setReplayId] = useState<number | null>(null);

  // Set global GIPHY ref for reply bottom sheet to use
  useEffect(() => {
    setGlobalGiphyRef(giphyBottomSheetRef.current);
    return () => setGlobalGiphyRef(null);
  }, []);

  // For mentions functionality
  const searchResults = useAppSelector(selectSearchResult);
  const filteredProfiles: SuggestedProfile[] = showMentions
    ? searchResults
      .map((user: any) => ({
        avatar_url: user.avatar || user.profile_picture || '',
        full_name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
        nickname: user.username || ''
      }))
      .slice(0, 5) // Limit to 5 results
    : [];

  // Edit mode state
  const [editMode, setEditMode] = useState<{
    isEditing: boolean;
    commentId?: string;
    replyId?: string;
    type?: 'comment' | 'reply';
    originalContent?: string;
  }>({ isEditing: false });
  const selectedImages = useAppSelector(selectImages);
  const imagesSizes = useAppSelector(selectImagesSizes);
  // New enhanced image system
  const imagesData = useAppSelector(selectImagesData);
  const allImagesUploaded = useAppSelector(selectAllImagesUploaded);
  const uploadedS3Urls = useAppSelector(selectUploadedS3Urls);

  const { pickImage, uploadImages } = useImagePicker();
  const {
    pickImages: pickImagesEnhanced,
    pickImageFromCamera,
    removeImage: removeImageEnhanced,
    clearAllImages,
    isAnyImageUploading
  } = useEnhancedImagePicker();
  const postId = useAppSelector(selectPostId);
  const feedTypeObj = useAppSelector(selectFeedTypeObj);
  //   const handlePickImages = async () => {
  //     const result = await ImagePicker.launchImageLibraryAsync({
  //       mediaTypes: ['images'],
  //       allowsMultipleSelection: true,
  //       quality: 1,
  //     });
  //     if (!result.canceled && result.assets) {
  //       setSelectedImages((prev) => [
  //         ...prev,
  //         ...result.assets
  //           .map((asset) => asset.uri)
  //           .filter((uri) => !prev.includes(uri)),
  //       ]);
  //     }
  //   };

  //   const handleRemoveImage = (uri: string) => {
  //     setSelectedImages((prev) => prev.filter((img) => img !== uri));
  //   };

  const commentAction = {
    post: {
      onComment: () => {
        if (replayId) {
          postPostReplay({
            comment: replayId,
            content: comment.trim(),
          })
            .then((res) => {

              setSendingLoading(false);
              setComment("");
              setReplayId(null);
              dispatch(setAddCommentReply({ commentId: replayId, reply: res.data }));
            })
            .catch((err) => {
              setSendingLoading(false);
            });
        } else {
          postPostComments({
            post: postId,
            content: comment.trim(),
            images: uploadedS3Urls, // Use S3 URLs from enhanced system
            // gif_url: selectedGif ? giphyService.getGifUrl(selectedGif, 'medium') : undefined,
          })
            .then((res) => {
              setSendingLoading(false);
              setComment("");
              // No need to upload images - they're already uploaded
              clearAllImages(); // Clear the enhanced image system
              dispatch(setUpdateComments(res.data));
              dispatch(setAddFeedCommentCount(postId));
            })
            .catch((err) => {
              setSendingLoading(false);
            });
        }
      },
    },
    repost: {
      onComment: () => {
        if (replayId) {
          postrePostReplay({
            comment: replayId,
            content: comment.trim(),
          })
            .then((res) => {
              setSendingLoading(false);
              setComment("");
              setReplayId(null);
              dispatch(setAddCommentReply({ commentId: replayId, reply: res.data }));
            })
            .catch((err) => {
              setSendingLoading(false);
            });
        } else {
          postRePostComments({
            repost: postId,
            content: comment.trim(),
            images: uploadedS3Urls, // Use S3 URLs from enhanced system
          })
            .then((res) => {
              setSendingLoading(false);
              setComment("");
              // No need to upload images - they're already uploaded
              clearAllImages(); // Clear the enhanced image system

              dispatch(setUpdateComments(res.data));
              dispatch(setAddFeedCommentCount(postId));
            })
            .catch((err) => {
              setSendingLoading(false);
            });
        }
      },
    },
    conf: {
      onComment: () => {
        if (replayId) {
          postConfReplay({
            comment: replayId,
            content: comment.trim(),
          })
            .then((res) => {
              setSendingLoading(false);
              setComment("");
              setReplayId(null);
              dispatch(setAddCommentReply({ commentId: replayId, reply: res.data }));
            })
            .catch((err) => {
              setSendingLoading(false);
              // Reset reply state on error
              setReplayId(null);
              setComment("");
            });
        } else {
          postConfComments({
            conf: postId,
            content: comment.trim(),
            // No images for conf comments as per requirements
          })
            .then((res) => {
              setSendingLoading(false);
              setComment("");
              // No image upload for conf comments
              clearAllImages(); // Clear the enhanced image system

              dispatch(setUpdateComments(res.data));
              dispatch(setAddConfCommentCount(postId));
            })
            .catch((err) => {
              setSendingLoading(false);
            });
        }
      },
    },
  };

  const loadMoreComments = () => {
    if (!commentsData?.next || loadingMore) return;

    setLoadingMore(true);

    const loadMoreAction = {
      conf: () => {
        dispatch(getConfCommentsThunk({ id: postId, url: commentsData.next }))
          .finally(() => setLoadingMore(false));
      },
      post: () => {
        dispatch(getCommentsThunk({ id: postId, url: commentsData.next }))
          .finally(() => setLoadingMore(false));
      },
      repost: () => {
        dispatch(getRepostPostCommentsThunk({ id: postId, url: commentsData.next }))
          .finally(() => setLoadingMore(false));
      },
    };

    const action = loadMoreAction[feedTypeObj as keyof typeof loadMoreAction];
    if (action) {
      action();
    } else {
      setLoadingMore(false);
    }
  };

  const handleReply = (id: number, username: string) => {
    // Close 3-dot menu options bottom sheet if it's open
    commentActionsRef.current?.close();

    setReplayId(id);
    const newComment = comment + `@${username} `;
    setComment(newComment);

    setTimeout(() => {
      textInputRef.current?.focus();
    }, 100);
  };

  const handleCommentChange = (text: string) => {
    const processedText = validateCommentText(text, comment);
    setComment(processedText);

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
    const atIndex = comment.lastIndexOf("@");
    if (atIndex !== -1) {
      const beforeAt = comment.slice(0, atIndex);
      const newComment = beforeAt + "@" + profile.nickname + " ";
      setComment(newComment);
      setShowMentions(false);
      setMentionFilter("");
    }
  };

  const handleSendComment = async () => {
    // Prevent sending if no text
    if (!comment.trim()) return;

    // Prevent sending if images are still uploading
    if (isAnyImageUploading) return;

    setSendingLoading(true);

    if (editMode.isEditing) {
      // Handle edit mode
      handleEditComment();
    } else {
      // Handle normal comment sending
      commentAction[feedTypeObj as keyof typeof commentAction].onComment();
    }
  };

  const handleEditComment = async () => {
    if (!editMode.commentId || !comment.trim()) return;

    try {
      const editActions = {
        post: {
          comment: () => editPostComment(+editMode.commentId!, comment.trim()),
          reply: () => editPostReply(+editMode.replyId!, comment.trim()),
        },
        repost: {
          comment: () => editRepostComment(+editMode.commentId!, comment.trim()),
          reply: () => editRepostReply(+editMode.replyId!, comment.trim()),
        },
        conf: {
          comment: () => editConfComment(+editMode.commentId!, comment.trim()),
          reply: () => editConfReply(+editMode.replyId!, comment.trim()),
        },
      };

      const actionType = editMode.type || 'comment';
      await editActions[feedTypeObj as keyof typeof editActions][actionType]();

      // Update Redux state
      if (editMode.type === 'comment') {
        dispatch(setEditComment({
          commentId: +editMode.commentId!,
          content: comment.trim()
        }));
      } else if (editMode.type === 'reply') {
        dispatch(setEditReply({
          commentId: +editMode.commentId!,
          replyId: +editMode.replyId!,
          content: comment.trim()
        }));
      }

      // Reset edit mode
      setEditMode({ isEditing: false });
      setComment("");
      setSendingLoading(false);

    } catch (error) {
      setSendingLoading(false);
    }
  };

  const handleDeleteComment = async (data: { commentId: string; replyId?: string; type: 'comment' | 'reply' }) => {
    try {
      const deleteActions = {
        post: {
          comment: () => deletePostComment(+data.commentId),
          reply: () => deletePostReply(+data.replyId!),
        },
        repost: {
          comment: () => deleteRepostComment(+data.commentId),
          reply: () => deleteRepostReply(+data.replyId!),
        },
        conf: {
          comment: () => deleteConfComment(+data.commentId),
          reply: () => deleteConfReply(+data.replyId!),
        },
      };

      await deleteActions[feedTypeObj as keyof typeof deleteActions][data.type]();

      // Update Redux state
      if (data.type === 'comment') {
        dispatch(setDeleteComment(+data.commentId));
      } else if (data.type === 'reply') {
        dispatch(setDeleteReply({
          commentId: +data.commentId,
          replyId: +data.replyId!
        }));
      }

    } catch (error) {
    }
  };

  const handleCommentActions = (data: { commentId: string; replyId?: string; content: string; type: 'comment' | 'reply' }) => {
    // Close reply bottom sheet if it's open
    dispatch(setReplayBottomSheet({ data: null, isOpen: false }));

    commentActionsRef.current?.open(data);
  };

  const handleCommentEdit = (data: { commentId: string; replyId?: string; content: string; type: 'comment' | 'reply' }) => {
    setEditMode({
      isEditing: true,
      commentId: data.commentId,
      replyId: data.replyId,
      type: data.type,
      originalContent: data.content,
    });
    setComment(data.content);
    setTimeout(() => {
      textInputRef.current?.focus();
    }, 100);
  };

  const handleCancelEdit = () => {
    setEditMode({ isEditing: false });
    setComment("");
  };

  // GIF handling functions
  const handleOpenGiphyPicker = () => {
    giphyBottomSheetRef.current?.open();
  };

  const handleGifSelect = async (gif: GiphyGif) => {
    // Import global variables from replay_bottom_sheet
    const { globalReplyCommentId, globalFeedType } = await import('./replay_bottom_sheet').then(m => ({ 
      globalReplyCommentId: (m as any).globalReplyCommentId, 
      globalFeedType: (m as any).globalFeedType 
    }));
    
    // Get the GIF URL
    const gifUrl = giphyService.getGifUrl(gif, 'medium');
    
    // Format content with special GIF tag
    const gifContent = `<~comment_gif~>url="${gifUrl}"<~comment_gif~>`;
    
    // Set loading state
    setSendingLoading(true);
    
    // Check if this is from reply bottom sheet
    const isFromReply = globalReplyCommentId !== null;
    const effectiveFeedType = isFromReply ? globalFeedType : feedTypeObj;
    const effectiveCommentId = isFromReply ? globalReplyCommentId : replayId;
    
    // Send based on feed type
    const sendGifComment = async () => {
      if (effectiveCommentId) {
        // For replies (either from main comments or from reply sheet)
        const feedTypeMapping = {
          'post': 'post',
          'post_comment': 'post',
          'repost': 'repost',
          'repost_comment': 'repost',
          'conf': 'conf',
          'conf_comment': 'conf',
        };
        
        const mappedType = feedTypeMapping[effectiveFeedType as keyof typeof feedTypeMapping] || effectiveFeedType;
        
        const replayActions = {
          post: () => postPostReplay({ comment: effectiveCommentId, content: gifContent }),
          repost: () => postrePostReplay({ comment: effectiveCommentId, content: gifContent }),
          conf: () => postConfReplay({ comment: effectiveCommentId, content: gifContent }),
        };
        
        const action = replayActions[mappedType as keyof typeof replayActions];
        if (action) {
          const res = await action();
          dispatch(setAddCommentReply({ commentId: effectiveCommentId, reply: res.data }));
          if (!isFromReply) {
            setReplayId(null);
          }
        }
      } else {
        // For main comments
        const commentActions = {
          post: () => postPostComments({
            post: postId,
            content: gifContent,
            images: [], // No images with GIF
          }),
          repost: () => postRePostComments({
            repost: postId,
            content: gifContent,
            images: [],
          }),
          conf: () => postConfComments({
            conf: postId,
            content: gifContent,
          }),
        };
        
        const action = commentActions[effectiveFeedType as keyof typeof commentActions];
        if (action) {
          const res = await action();
          dispatch(setUpdateComments(res.data));
          
          // Update comment count
          if (effectiveFeedType === 'conf') {
            dispatch(setAddConfCommentCount(postId));
          } else {
            dispatch(setAddFeedCommentCount(postId));
          }
        }
      }
    };
    
    try {
      await sendGifComment();
      
      // Clear global variables if from reply
      if (isFromReply) {
        const { clearGlobalReplyState } = await import('./replay_bottom_sheet');
        clearGlobalReplyState?.();
      }
      
      // Clear states after successful send
      setComment(''); // Clear any text
      setSendingLoading(false);
      
    } catch (error) {
      console.error('Error sending GIF comment:', error);
      setSendingLoading(false);
    }
  };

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
            // Ensure keyboard is dismissed when backdrop is pressed
            Keyboard.dismiss();
            textInputRef.current?.blur();
            // Reset edit mode
            setEditMode({ isEditing: false });
            setComment("");
            // Reset mention state
            setShowMentions(false);
            setMentionFilter("");
          }}
        />
      );
    },
    []
  );

  useImperativeHandle(ref, () => ({
    open: () => sheetRef.current?.snapToIndex(0),
    close: () => {
      // Force keyboard dismiss immediately
      Keyboard.dismiss();
      // Also blur the text input to ensure keyboard closes
      textInputRef.current?.blur();
      // Reset edit mode
      setEditMode({ isEditing: false });
      setComment("");
      // Reset mention state
      setShowMentions(false);
      setMentionFilter("");
      // Close the replay bottom sheet if it's open
      dispatch(setReplayBottomSheet({ data: null, isOpen: false }));
      // Close the sheet
      sheetRef.current?.close();
    },
  }));

  const handleCloseComments = () => {
    // Force keyboard dismiss immediately and blur input
    Keyboard.dismiss();
    textInputRef.current?.blur();

    // Clear both old and new image systems when closing
    dispatch(removeImagesAll());
    clearAllImages();

    // Reset other states
    setComment("");
    setEditMode({ isEditing: false });
    setReplayId(null);
    setShowMentions(false);
    setMentionFilter("");

    // Close the replay bottom sheet if it's open
    dispatch(setReplayBottomSheet({ data: null, isOpen: false }));

    // Close the sheet
    sheetRef.current?.close();
  };

  // Helper function to open media player
  const openMediaPlayer = (images: string[], startIndex: number) => {
    // On Android, close the bottom sheet first to prevent zIndex issues
    // where the modal appears behind the bottom sheet
    if (Platform.OS === 'android') {
      handleCloseComments();
      // Add a small delay to ensure the bottom sheet closes before opening media player
      setTimeout(() => {
        router.push({
          pathname: '/media-player',
          params: {
            uris: JSON.stringify(images),
            index: startIndex,
            id: `comment-images-${Date.now()}`,
          },
        });
      }, 150);
    } else {
      // On iOS, the modal system handles zIndex correctly, so we can open directly
      router.push({
        pathname: '/media-player',
        params: {
          uris: JSON.stringify(images),
          index: startIndex,
          id: `comment-images-${Date.now()}`,
        },
      });
    }
  };

  // Get all images for media player (combine both systems)
  const getAllImages = () => {
    const allImages = [...selectedImages];
    imagesData.forEach((imageData: IImageData) => {
      if (imageData.uploadState.s3Url) {
        allImages.push(imageData.uploadState.s3Url);
      } else {
        allImages.push(imageData.uri);
      }
    });
    return allImages;
  };



  const emptyComponent = useCallback(
    () => (
      <Flex justifyContent={"center"} alignItems={"center"}>
        <Gutter size={8} />
        <NoPostIcon color={Colors[colorScheme].textColor} />
        <Gutter size={3} />
        <Text style={{ fontSize: 20, color: Colors[colorScheme].textColor }}>{t('settings.comments_bottom_sheet.noComments')}</Text>
      </Flex>
    ),
    [],
  );

  const renderFooter = useCallback(() => {
    if (!loadingMore) return null;

    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <ActivityIndicator color={Colors[colorScheme].textColor} />
      </View>
    );
  }, [loadingMore, colorScheme]);



  return (
    <BottomSheet
      ref={sheetRef}
      enableDynamicSizing={false}
      enablePanDownToClose={true}
      snapPoints={["100%"]}
      detached={true}
      index={-1}
      handleIndicatorStyle={{ backgroundColor: Colors[colorScheme].textColor }}
      backgroundStyle={{
        backgroundColor: Colors[colorScheme].backgroundColor,
        alignContent: "center",
        justifyContent: "center",
      }}
      containerStyle={{
        maxWidth: 768,
        marginHorizontal: "auto",
        width: "100%",
        zIndex: 10000,
        marginTop: insets.top,
      }}
      backdropComponent={renderBackdrop}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      onClose={() => {
        // Ensure keyboard is dismissed when sheet closes by any method
        Keyboard.dismiss();
        textInputRef.current?.blur();
        // Reset edit mode
        setEditMode({ isEditing: false });
        setComment("");
        // Reset mention state
        setShowMentions(false);
        setMentionFilter("");
        // Close the replay bottom sheet if it's open
        dispatch(setReplayBottomSheet({ data: null, isOpen: false }));
      }}
      onChange={(index) => {
        // If sheet is being closed (index -1), ensure keyboard is dismissed
        if (index === -1) {
          Keyboard.dismiss();
          textInputRef.current?.blur();
          // Reset edit mode
          setEditMode({ isEditing: false });
          setComment("");
          // Reset mention state
          setShowMentions(false);
          setMentionFilter("");
          // Close the replay bottom sheet if it's open
          dispatch(setReplayBottomSheet({ data: null, isOpen: false }));
        }
      }}
    >
      <Text
        style={{
          width: "100%",
          textAlign: "center",
          color: Colors[colorScheme].textColor,
          fontSize: 16,
          fontWeight: "500",
          letterSpacing: 0.15,
          marginBottom: 8,
        }}
      >
        {t("settings.comments_bottom_sheet.title")}
      </Text>

      <View style={{ flex: 1, width: "100%" }}>
        {/* {commentsData === null ? (
          // Show skeleton when comments are loading initially
          <CommentsSkeleton />
        ) : (

        )} */}

        <BottomSheetFlatList
          ListEmptyComponent={emptyComponent}
          ListFooterComponent={renderFooter}
          data={commentsData?.results}
          showsVerticalScrollIndicator={false}
          keyExtractor={(item: any, index: number) => item.id ? `comment-${item.id}` : `comment-index-${index}`}
          style={{ width: "100%" }}
          contentContainerStyle={{
            padding: 16,
            paddingRight: 16,
            gap: 10,
            width: "100%",
          }}
          onEndReached={loadMoreComments}
          onEndReachedThreshold={0.1}
          renderItem={({ item }: { item: any }) => (
            <CommentItem
              comment={item as Comment}
              onReply={handleReply}
              onOptions={handleCommentActions}
              onCloseComments={handleCloseComments}
              disableOwnProfileNavigation={disableOwnProfileNavigation}
            />
          )}
        />
      </View>
      <View
        style={{
          width: "100%",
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
            width: "100%",
            paddingVertical: 10,
            flexDirection: "column",
            gap: 6,
          }}
        >
          {/* Hide image preview for conf comments */}
          {feedTypeObj !== 'conf' && (selectedImages.length > 0 || imagesData.length > 0) && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                gap: 8,
                paddingVertical: 0, // Increased padding to accommodate X buttons
                paddingHorizontal: 12, // Increased padding to accommodate X buttons
              }}
              style={{
                maxHeight: 132, // Increased height to accommodate X buttons (120 + 12 padding)
              }}
            >
              {/* Legacy images (old system) */}
              {selectedImages.map((uri: string, index: number) => (
                <Pressable
                  key={`legacy-image-${index}-${uri}`}
                  style={{
                    position: "relative",
                    width: 160, // Fixed smaller width
                    height: 100,
                    borderRadius: 8,
                    // Removed overflow: 'hidden' to allow X button to be fully visible
                  }}
                  onPress={() => openMediaPlayer(getAllImages(), index)}
                >
                  <Image
                    source={{ uri }}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: 8,
                    }}
                    resizeMode="cover"
                  />

                  {/* Remove button */}
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      dispatch(removeImage({ index }));
                    }}
                    style={{
                      position: "absolute",
                      top: -8,
                      right: -8,
                      borderRadius: 16,
                      width: 28,
                      height: 28,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: 'rgba(0,0,0,0.8)',
                      borderWidth: 2,
                      borderColor: '#fff',
                    }}
                  >
                    <RemoveMediaIcon
                      width={16}
                      height={16}
                      color="#fff"
                    />
                  </TouchableOpacity>
                </Pressable>
              ))}

              {/* Enhanced images (new system) with progress indicators */}
              {imagesData.map((imageData: IImageData, index: number) => (
                <Pressable
                  key={`enhanced-image-${index}-${imageData.uri}`}
                  style={{
                    position: "relative",
                    width: 160, // Fixed smaller width
                    height: 100,
                    borderRadius: 8,
                    // Removed overflow: 'hidden' to allow X button to be fully visible
                  }}
                  onPress={() => {
                    if (!imageData.uploadState.isUploading) {
                      openMediaPlayer(getAllImages(), selectedImages.length + index);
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
                      borderRadius: 8,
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
              style={{ width: "100%", maxHeight: 100 }}
              keyboardShouldPersistTaps="handled"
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
          )}
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-end",
              width: "100%",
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
              value={comment}
              onChangeText={handleCommentChange}
              style={{
                flex: 1,
                color: Colors[colorScheme].textColor,
                fontSize: 12,
                fontWeight: "400",
                letterSpacing: 0.4,
                paddingVertical: 6,
                paddingLeft: 0,
                paddingRight: 0,
                textAlignVertical: "center",
              }}
              placeholder={t("settings.comments_bottom_sheet.writeAComment")}
              placeholderTextColor="#BDBDBD"
              selectionColor={Colors[colorScheme].textColor}
              multiline={true}
            />

            {!sendingLoading && !isAnyImageUploading ? (
              <View style={{ flexDirection: "row" }}>
                {editMode.isEditing ? (
                  // Apply button on the right side in edit mode
                  <TouchableOpacity
                    style={{
                      paddingVertical: 6,
                      paddingHorizontal: 2,
                      borderRadius: 4,
                      opacity: !comment.trim() ? 0.5 : 1
                    }}
                    onPress={handleSendComment}
                    disabled={!comment.trim()}
                  >
                    <CheckmarkSingle color={Colors[colorScheme].textColor} />
                  </TouchableOpacity>
                ) : (
                  // Normal mode buttons
                  <>
                    {/* Hide media button for conf comments */}
                    {feedTypeObj !== 'conf' && (
                      <TouchableOpacity
                        style={{ marginLeft: 16 }}
                        onPress={() => pickImagesEnhanced('posts')}
                      >
                        <MediaIcon color={Colors[colorScheme].textColor} />
                      </TouchableOpacity>
                    )}
                    
                    {/* GIF & Sticker button - available for all feed types including conf */}
                    <TouchableOpacity
                      style={{ marginLeft: 16 }}
                      onPress={handleOpenGiphyPicker}
                    >
                      <GifIcon color={Colors[colorScheme].textColor} width={24} height={24} />
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={{
                        marginLeft: 16,
                        opacity: !comment.trim() ? 0.5 : 1
                      }}
                      onPress={handleSendComment}
                      disabled={!comment.trim()}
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

      <CommentActionsBottomSheet
        ref={commentActionsRef}
        onEdit={handleCommentEdit}
        onDelete={handleDeleteComment}
      />
      
      <GiphyBottomSheet
        ref={giphyBottomSheetRef}
        onGifSelect={handleGifSelect}
      />
    </BottomSheet>
  );
});

export default CommentsBottomSheet;
