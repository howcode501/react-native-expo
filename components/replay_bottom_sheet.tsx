import { anonymousImages } from "@/assets/images/imagesAnonymousUsers";
import GifIcon from "@/assets/svg/gif-icon";
import MessageSendIcon from "@/assets/svg/message-send";
import RemoveMediaIcon from "@/assets/svg/remove-media-icon";
import {
  postConfReplay,
  postPostReplay,
  postrePostReplay
} from "@/axios/services/feedService";
import { Colors } from "@/constants/Colors";
import { randomName } from "@/constants/feed/randomName";
import { useImagePicker } from "@/hooks/image/useImagePicker";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useSearchSequencing } from "@/hooks/search/useSearchSequencing";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  selectBottomSheetsReplaySheet,
  setReplayBottomSheet,
} from "@/redux/slices/bottomSheetsSlice/BottomSheetsSlice";
import {
  selectFeedTypeObj,
  selectPostId,
  setAddCommentReply
} from "@/redux/slices/feedSlice/FeedSlice";
import {
  removeImage,
  selectImages,
  selectImagesSizes
} from "@/redux/slices/imageSlice/ImageSlice";
import { searchUserMention } from '@/redux/slices/SearchSlice/asyncThunk';
import { selectSearchResult } from '@/redux/slices/SearchSlice/SearchSlice';
import { SmartImageAvatar } from "@/utils/imageUtils/smartImageAvatar";
import { SmartImageSmall } from "@/utils/imageUtils/smartImageSmall";
import { SmartImageUtil } from "@/utils/imageUtils/smartImageUtil";
import { validateCommentText } from '@/utils/textValidation';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetTextInput,
  BottomSheetView,
} from "@gorhom/bottom-sheet";
import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SuggestedProfile } from "./answers_bottom_sheet";
import { GiphyBottomSheetRef } from "./GiphyBottomSheet";

// Separate GIPHY bottom sheet ref that persists outside component
let globalGiphySheetRef: GiphyBottomSheetRef | null = null;
let globalReplyCommentId: number | null = null;
let globalFeedType: string | null = null;

export const setGlobalGiphyRef = (ref: GiphyBottomSheetRef | null) => {
  globalGiphySheetRef = ref;
};

export const openGiphyFromReply = (commentId: number, feedType: string) => {
  globalReplyCommentId = commentId;
  globalFeedType = feedType;
  setTimeout(() => {
    globalGiphySheetRef?.open();
  }, 300);
};

export const clearGlobalReplyState = () => {
  globalReplyCommentId = null;
  globalFeedType = null;
};

export { globalFeedType, globalReplyCommentId };

export const ReplayBottomSheet = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const sheetRef = useRef<BottomSheet>(null);
  const colorScheme = useColorScheme() ?? "dark";
  const insets = useSafeAreaInsets();
  const [comment, setComment] = useState<string>("");
  
  // Universal search sequencing for mentions
  const { searchWithSequencing } = useSearchSequencing({
    searchAction: searchUserMention,
    minQueryLength: 1
  });
  const { pickImage, uploadImages } = useImagePicker();
  const selectedImages = useAppSelector(selectImages);
  const imagesSizes = useAppSelector(selectImagesSizes);
  const [mentionFilter, setMentionFilter] = useState<string>("");
  const [showMentions, setShowMentions] = useState<boolean>(false);
  const [sendingLoading, setSendingLoading] = useState<boolean>(false);
  const postId = useAppSelector(selectPostId);
  const feedTypeObj = useAppSelector(selectFeedTypeObj);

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

  const replaySheet = useAppSelector(selectBottomSheetsReplaySheet);
 
  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        onPress={() =>
          dispatch(setReplayBottomSheet({ data: null, isOpen: false }))
        }
        animatedIndex={props.animatedIndex}
        animatedPosition={props.animatedPosition}
        style={{ backgroundColor: "rgba(0, 0, 0, 0.2)", flex: 1 }}
      />
    ),
    [],
  );
  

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
    const atIndex = comment.lastIndexOf("@");
    if (atIndex !== -1) {
      const beforeAt = comment.slice(0, atIndex);
      const newComment = beforeAt + "@" + profile.nickname + " ";
      setComment(newComment);
      setShowMentions(false);
      setMentionFilter("");
    }
  };

  const commentAction = {
    post_comment: {
      onComment: () => {
        postPostReplay({
          comment: replaySheet.data?.id,
          content: comment.trim(),
        })
          .then((res) => {
            setSendingLoading(false);
            setComment("");
            dispatch(setReplayBottomSheet({ data: null, isOpen: false }));
            dispatch(
              setAddCommentReply({
                commentId: replaySheet.data?.id,
                reply: res.data,
              }),
            );
          })
          .catch((err) => {
            setSendingLoading(false);
          });
      },
    },
    repost_comment: {
      onComment: () => {
        postrePostReplay({
          comment: replaySheet.data?.id,
          content: comment.trim(),
        })
          .then((res) => {
            setSendingLoading(false);
            setComment("");
            dispatch(setReplayBottomSheet({ data: null, isOpen: false }));
            dispatch(
              setAddCommentReply({
                commentId: replaySheet.data?.id,
                reply: res.data,
              }),
            );
          })
          .catch((err) => {
            setSendingLoading(false);
          });
      },
    },
    conf_comment: {
      onComment: () => {
        postConfReplay({
          comment: replaySheet.data?.id,
          content: comment.trim(),
        })
          .then((res) => {
            setSendingLoading(false);
            setComment("");
            dispatch(setReplayBottomSheet({ data: null, isOpen: false }));
            dispatch(
              setAddCommentReply({
                commentId: replaySheet.data?.id,
                reply: res.data,
              }),
            );
          })
          .catch((err) => {
            setSendingLoading(false);
          });
      },
    },
  };

  // GIF handling functions
  const handleOpenGiphyPicker = () => {
    // Store current comment ID and feed type in global variables
    openGiphyFromReply(replaySheet.data?.id, feedTypeObj);
    // Close reply bottom sheet
    dispatch(setReplayBottomSheet({ data: null, isOpen: false }));
  };

  const handleSendComment = async () => {
    if (!comment.trim() && selectedImages.length === 0) return;
    setSendingLoading(true);

    // Map the feed_type to the correct action key
    const feedTypeMapping = {
      'post': 'post_comment',
      'repost': 'repost_comment', 
      'conf': 'conf_comment'
    };
    
    const actionKey = feedTypeMapping[feedTypeObj as keyof typeof feedTypeMapping] || feedTypeObj;

    const action = commentAction[actionKey as keyof typeof commentAction];
    if (action) {
      action.onComment();
    } else {
      setSendingLoading(false);
    }
  };

  const getAnonymousImage = (timestamp: Date) => {
    const date = new Date(timestamp);
    return date.getSeconds() % 25;
  };

  // Helper function to parse GIF URL from content string
  const parseGifUrl = (content: string): string | null => {
    const gifPattern = /<~comment_gif~>url="([^"]+)"<~comment_gif~>/;
    const match = content?.match(gifPattern);
    return match ? match[1] : null;
  };

  // Helper function to check if content contains GIF
  const hasGifContent = (content: string): boolean => {
    return content?.includes('<~comment_gif~>') || false;
  };

  useEffect(() => {
    if (replaySheet.isOpen) {
      sheetRef.current?.expand();
    } else {
      sheetRef.current?.close();
    }
  }, [replaySheet.isOpen]);

  return (
    <BottomSheet
      ref={sheetRef}
      enableDynamicSizing={true}
      enablePanDownToClose={true}
      detached={true}
      index={-1}
      onClose={() =>
        dispatch(setReplayBottomSheet({ data: null, isOpen: false }))
      }
     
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
      <BottomSheetView
        style={{
          width: "100%",
          paddingTop: 8,
          paddingHorizontal: 8,
          paddingBottom: insets.bottom,
          gap: 12,
        }}
      >
        <View style={{ width: "100%", gap: 10 }}>
          <View
            style={{
              width: "100%",
              gap: 6,
              alignItems: "center",
              flexDirection: "row",
            }}
          >
            {replaySheet.data?.created_by?.avatar ? (
              <SmartImageSmall imgKey={replaySheet.data?.created_by?.avatar} />
            ) : (
              <Image
                source={
                  anonymousImages[
                    getAnonymousImage(
                      replaySheet.data?.created_date || new Date(),
                    ) as keyof typeof anonymousImages
                  ]
                }
                style={{
                  width: 40,
                  height: 40,
                  objectFit: "cover",
                  borderRadius: 20,
                }}
              />
            )}
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={{
                flexGrow: 1,
                flexShrink: 1,
                minWidth: 0,
                fontSize: 14,
                letterSpacing: 0.5,
                fontWeight: "500",
                color: Colors[colorScheme].textColor,
              }}
            >
              {`${replaySheet.data?.created_by?.first_name || ""} ${replaySheet.data?.created_by?.last_name || ""}`.trim() ||
                randomName[
                  getAnonymousImage(
                    replaySheet.data?.created_date || new Date(),
                  )
                ]}
            </Text>
          </View>
        </View>
        <View>
          {/* Show GIF if content contains GIF tag, otherwise show text */}
          {(() => {
            const gifUrl = hasGifContent(replaySheet.data?.content || '') 
              ? parseGifUrl(replaySheet.data?.content || '') 
              : null;
            
            if (gifUrl) {
              return (
                <Image
                  source={{ uri: gifUrl }}
                  style={{
                    width: 150,
                    height: 150,
                    borderRadius: 8,
                    alignSelf: 'flex-start',
                  }}
                  resizeMode="contain"
                />
              );
            } else {
              return (
                <Text
                  style={{
                    width: "100%",
                    fontSize: 14,
                    letterSpacing: 0.5,
                    color: Colors[colorScheme].textColor,
                  }}
                >
                  {replaySheet.data?.content}
                </Text>
              );
            }
          })()}
        </View>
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
          {replaySheet?.data?.feed_type !== "conf" &&
            selectedImages.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingVertical: 10 }}
              >
                {selectedImages.map((uri: string, index: number) => (
                  <View key={uri} style={{ position: "relative" }}>
                    <SmartImageUtil
                      imgKey={uri}
                      borderRadius={12}
                      width={100}
                      height={70}
                      onLoad={() => {}}
                      onError={() => {}}
                      style={{}}
                    />
                    <TouchableOpacity
                      onPress={() => dispatch(removeImage({ index }))}
                      style={{
                        position: "absolute",
                        top: -10,
                        right: -10,
                        borderRadius: 10,
                        width: 20,
                        height: 20,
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
                  </View>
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
                  key={index}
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
            <BottomSheetTextInput
              value={comment}
              onChangeText={handleCommentChange}
              style={{
                flex: 1,
                color: Colors[colorScheme].textColor,
                fontSize: 12,
                fontWeight: "400",
                letterSpacing: 0.4,
                paddingVertical: 6,
                textAlignVertical: "center",
              }}
              placeholder="Type comment..."
              placeholderTextColor="#BDBDBD"
              selectionColor={Colors[colorScheme].textColor}
              multiline={true}
            />
            {!sendingLoading ? (
              <View style={{ flexDirection: "row" }}>
                {/* GIF & Sticker button - available for all feed types including conf */}
                <TouchableOpacity
                  style={{ marginLeft: 16 }}
                  onPress={handleOpenGiphyPicker}
                >
                  <GifIcon color={Colors[colorScheme].textColor} width={24} height={24} />
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={{ marginLeft: 16 }}
                  onPress={handleSendComment}
                >
                  <MessageSendIcon color={Colors[colorScheme].textColor} />
                </TouchableOpacity>
              </View>
            ) : (
              <ActivityIndicator color={Colors[colorScheme].textColor} />
            )}
          </View>
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
};
