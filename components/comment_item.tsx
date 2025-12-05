import { useScrollContext } from "@/app/(main)/_layout";
import { anonymousImages } from "@/assets/images/imagesAnonymousUsers";
import HeartFilledIcon from "@/assets/svg/heart_filled";
import HeartOutlinedIcon from "@/assets/svg/heart_outlined";
import ReplyIcon from "@/assets/svg/reply_icon";
import ThreeDotsHorizontal from "@/assets/svg/three_dots_horizontal";
import { Colors } from "@/constants/Colors";
import { randomName } from "@/constants/feed/randomName";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { UseParsed } from "@/hooks/text/usePased";
import { useLike } from "@/hooks/uselike";
import { setReplayBottomSheet } from "@/redux/slices/bottomSheetsSlice/BottomSheetsSlice";
import {
  getConfReplayThunk,
  getPostReplayThunk,
  getrePostReplayThunk,
} from "@/redux/slices/feedSlice/asyncthunk";
import {
  selectFeedTypeObj,
  setUpdatedCommentReplies
} from "@/redux/slices/feedSlice/FeedSlice";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { copyToClipboard } from "@/utils/clipboard";
import { formatRelativeTime } from "@/utils/formatRelativeTime";
import { SmartImageSmall } from "@/utils/imageUtils/smartImageSmall";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from 'react-i18next';
import {
  Image,
  Platform,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import MediaCarouselSmall from "./media_carousel_small";

export interface Comment {
  id: string;
  avatar_url: string;
  created_by: {
    id: number;
    first_name: string;
    last_name: string;
    username: string;
    avatar: string;
  };
  likes: {
    is_liked: true;
    count: 9;
  };
  feed_type: string;
  content: string;
  detailed_markdown?: {
    content: Array<{
      user?: {
        id: number;
        username: string;
      };
      text?: string;
      tag_name?: string;
      attributes?: {
        url?: string;
        [key: string]: any;
      };
    }>;
  };
  created_date: Date;
  repliesCount: number;
  images: string[];
  replies: IReplies;
}

interface IReplies {
  count: number;
  next: string;
  previews: string;
  results: {
    id: string;
    avatar_url: string;
    commenter: string;
    likes: {
      is_liked: true;
      count: 9;
    };
    created_by: {
      id: number;
      first_name: string;
      last_name: string;
      username: string;
      avatar: string;
    };
    content: string;
    detailed_markdown?: {
      content: Array<{
        user?: {
          id: number;
          username: string;
        };
        text?: string;
        tag_name?: string;
        attributes?: {
          url?: string;
          [key: string]: any;
        };
      }>;
    };
    images: string[];
    created_date: Date;
    repliesCount: number;
  }[];
}

export interface CommentItemProps {
  comment: Comment;
  onReply: (id: number, username: string) => void;
  onOptions: (data: { commentId: string; replyId?: string; content: string; type: 'comment' | 'reply' }) => void;
  onCloseComments?: () => void;
  disableOwnProfileNavigation?: boolean;
}

export default function CommentItem({
  comment,
  onReply,
  onOptions,
  onCloseComments,
  disableOwnProfileNavigation,
}: CommentItemProps) {
  const colorScheme = useColorScheme() as keyof typeof Colors;
  const { t } = useTranslation();
  const updateLikes = useLike();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [replies, setReplies] = useState({} as IReplies);
  const feedTypeObj = useAppSelector(selectFeedTypeObj);
  const currentUser = useAppSelector(selectUser);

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

  const commentAction = {
    post: {
      onMoreReplies: (url: string | null) => {
        dispatch(
          getPostReplayThunk({
            id: +comment.id,
            url: url,
          }),
        )
          .unwrap()
          .then((res) => {
            if (url === null) {
              dispatch(
                setUpdatedCommentReplies({
                  commentId: +comment.id,
                  newReply: res,
                }),
              );
            } else {
              dispatch(
                setUpdatedCommentReplies({
                  commentId: +comment.id,
                  newReply: {
                    ...res,
                    results: [
                      ...(comment.replies?.results || []),
                      ...(res.results || []),
                    ],
                  },
                }),
              );
            }
          });
      },
    },
    repost: {
      onMoreReplies: (url: string | null) => {
        dispatch(
          getrePostReplayThunk({
            id: +comment.id,
            url: url,
          }),
        )
          .unwrap()
          .then((res) => {
            if (url === null) {
              dispatch(
                setUpdatedCommentReplies({
                  commentId: +comment.id,
                  newReply: res,
                }),
              );
            } else {
              dispatch(
                setUpdatedCommentReplies({
                  commentId: +comment.id,
                  newReply: {
                    ...res,
                    results: [
                      ...(comment.replies?.results || []),
                      ...(res.results || []),
                    ],
                  },
                }),
              );
            }
          });
      },
    },
    conf: {
      onMoreReplies: (url: string | null) => {
        dispatch(
          getConfReplayThunk({
            id: +comment.id,
            url: url,
          }),
        )
          .unwrap()
          .then((res) => {
            if (url === null) {
              dispatch(
                setUpdatedCommentReplies({
                  commentId: +comment.id,
                  newReply: res,
                }),
              );
            } else {
              dispatch(
                setUpdatedCommentReplies({
                  commentId: +comment.id,
                  newReply: {
                    ...res,
                    results: [
                      ...(comment.replies?.results || []),
                      ...(res.results || []),
                    ],
                  },
                }),
              );
            }
          });
      },
    },
  };

  const getAnonymousImage = (timestamp: Date) => {
    const date = new Date(timestamp);
    return date.getSeconds() % 25;
  };

  // Navigation handler for comment author
  // Use scroll context if available, otherwise fallback to null
  let setScrollDirection: ((direction: 'up' | 'down' | null) => void) | null = null;
  try {
    const scrollContext = useScrollContext();
    setScrollDirection = scrollContext.setScrollDirection;
  } catch (error) {
    // ScrollContext not available, that's okay
    setScrollDirection = null;
  }
  
  const handleCommentUserPress = () => {
    if (!comment?.created_by?.id) return;
    
    // Close comments bottom sheet before navigation
    onCloseComments?.();
    
    // Check if it's the current user
    if (comment.created_by.id === currentUser?.id) {
      // Don't navigate to own profile if disabled
      if (disableOwnProfileNavigation) {
        return;
      }
      // Navigate to own profile
      setScrollDirection?.(null); // Show bottom tab bar if context is available
      router.push("/(main)/(profile)/userProfile/UserProfile");
    } else {
      // Navigate to other user's profile
      setScrollDirection?.(null); // Show bottom tab bar if context is available
      const timestamp = Date.now();
      router.push({
        pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
        params: { 
          id: comment.created_by.id.toString(),
          key: `${comment.created_by.id}-${timestamp}` // Force new instance
        },
      });
    }
  };

  // Navigation handler for reply author
  const handleReplyUserPress = (reply: any) => {
    if (!reply?.created_by?.id) return;
    
    // Close comments bottom sheet before navigation
    onCloseComments?.();
    
    // Check if it's the current user
    if (reply.created_by.id === currentUser?.id) {
      // Don't navigate to own profile if disabled
      if (disableOwnProfileNavigation) {
        return;
      }
      // Navigate to own profile
      setScrollDirection?.(null); // Show bottom tab bar if context is available
      router.push("/(main)/(profile)/userProfile/UserProfile");
    } else {
      // Navigate to other user's profile
      setScrollDirection?.(null); // Show bottom tab bar if context is available
      const timestamp = Date.now();
      router.push({
        pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
        params: { 
          id: reply.created_by.id.toString(),
          key: `${reply.created_by.id}-${timestamp}` // Force new instance
        },
      });
    }
  };

  const onLikeComment = () => {
    // Determine the correct obj type based on feedTypeObj
    const objType = feedTypeObj === 'post' ? 'post_comment' : 
                   feedTypeObj === 'repost' ? 'repost_comment' : 
                   feedTypeObj === 'conf' ? 'conf_comment' : comment.feed_type;

    // Make API call - the optimistic update is handled by updateLikes
    updateLikes({
      obj: objType,
      itemId: +comment.id,
      isLiked: comment?.likes?.is_liked,
      from: "comment",
    });
  };
  const onLikeReplay = (item: any) => {
    // Determine the correct obj type for reply based on feedTypeObj
    const objType = feedTypeObj === 'post' ? 'post_reply' : 
                   feedTypeObj === 'repost' ? 'repost_reply' : 
                   feedTypeObj === 'conf' ? 'conf_reply' : item.feed_type;

    // Make API call - the optimistic update is handled by updateLikes
    updateLikes({
      obj: objType,
      itemId: +comment.id,
      isLiked: item?.likes?.is_liked,
      from: "comment",
      replyId: +item.id,
    });
  };

  const handleCopyComment = () => {
    copyToClipboard(comment.content || '');
  };

  const handleCopyReply = (reply: any) => {
    copyToClipboard(reply.content || '');
  };

  useEffect(() => {
    commentAction[feedTypeObj as keyof typeof commentAction].onMoreReplies(
      null,
    );
  }, []);
  return (
    <View
      style={{
        width: "100%",
        flexDirection: "row",
        flex: 1,
        alignItems: "flex-start",
      }}
    >
      {comment?.created_by?.avatar ? (
        <TouchableOpacity onPress={handleCommentUserPress}>
          <SmartImageSmall imgKey={comment?.created_by?.avatar} />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity onPress={handleCommentUserPress}>
          <Image
            source={
              anonymousImages[
                getAnonymousImage(
                  comment.created_date,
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
        </TouchableOpacity>
      )}
      <View style={{ paddingLeft: 12, flex: 1, width: "100%" }}>
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <TouchableOpacity onPress={handleCommentUserPress}>
            <Text
              numberOfLines={1}
              style={{
                color: Colors[colorScheme].textColor,
                fontWeight: 400,
                fontSize: 14,
                letterSpacing: 0.5,
                flex: 1,
              }}
            >
              {comment?.created_by?.first_name && comment?.created_by?.last_name
                ? `${comment.created_by.first_name} ${comment.created_by.last_name}`
                : randomName[
                    getAnonymousImage(comment?.created_date || new Date())
                  ]}
              <Text
                numberOfLines={1}
                style={{
                  color: Colors[colorScheme].secondaryTextColor,
                  letterSpacing: 0.5,
                }}
              >
                {" "}
                {formatRelativeTime(new Date(comment?.created_date),t)}
              </Text>
            </Text>
          </TouchableOpacity>
          {currentUser?.id === comment?.created_by?.id && (
            <TouchableOpacity
              style={{ paddingHorizontal: 12, paddingVertical: 8 }}
              onPress={() => onOptions({
                commentId: comment?.id,
                content: comment?.content,
                type: 'comment'
              })}
            >
              <ThreeDotsHorizontal color={Colors[colorScheme].textColor} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          onLongPress={handleCopyComment}
          delayLongPress={500}
          activeOpacity={1}
        >
          <UseParsed
            text={hasGifContent(comment?.content || '') ? '' : (comment?.content || '')}
            markdownList={comment?.detailed_markdown?.content || []}
            isExpanded={true}
            onNavigateToProfile={onCloseComments}
            textStyle={{
              marginTop: 4,
              color: Colors[colorScheme].textColor,
              fontWeight: 400,
              fontSize: 14,
              letterSpacing: 0.5,
              width: "100%",
            }}
          />
        </TouchableOpacity>
        
        {/* Render GIF - either from detailed_markdown or parsed from content string */}
        {(() => {
          // Check if GIF exists in detailed_markdown (from server)
          const hasDetailedMarkdownGif = !comment?.content && comment?.detailed_markdown?.content?.some(item => item.tag_name === 'comment_gif');
          
          // Check if content contains GIF tag (immediately after sending)
          const gifUrl = hasGifContent(comment?.content) ? parseGifUrl(comment?.content) : null;
          
          if (hasDetailedMarkdownGif) {
            // Render from detailed_markdown (server response)
            return (
              <View style={{ marginTop: 8, marginBottom: 4, alignSelf: 'flex-start', maxWidth: 280 }}>
                {comment.detailed_markdown!.content
                  .filter(item => item.tag_name === 'comment_gif' && item.attributes?.url)
                  .map((gifItem, index) => (
                    <Image
                      key={`comment-gif-${comment.id}-${index}`}
                      source={{ uri: gifItem.attributes!.url }}
                      style={{
                        width: '100%',
                        height: undefined,
                        aspectRatio: 1,
                        borderRadius: 8,
                        backgroundColor: Colors[colorScheme].boxBackgroundColor,
                      }}
                      resizeMode="contain"
                    />
                  ))
                }
              </View>
            );
          } else if (gifUrl) {
            // Render from parsed content string (immediately after sending)
            return (
              <View style={{ marginTop: 8, marginBottom: 4, alignSelf: 'flex-start', maxWidth: 280 }}>
                <Image
                  key={`comment-gif-parsed-${comment.id}`}
                  source={{ uri: gifUrl }}
                  style={{
                    width: '100%',
                    height: undefined,
                    aspectRatio: 1,
                    borderRadius: 8,
                    backgroundColor: Colors[colorScheme].boxBackgroundColor,
                  }}
                  resizeMode="contain"
                />
              </View>
            );
          }
          return null;
        })()}
        
        {comment?.images?.length > 0 && (
          <MediaCarouselSmall 
            media={comment?.images} 
            onPress={(index: number) => {
              // On Android, close the comments bottom sheet first to prevent zIndex issues
              if (Platform.OS === 'android' && onCloseComments) {
                onCloseComments();
                // Add a small delay to ensure the bottom sheet closes before opening media player

                  router.push({
                    pathname: '/media-player',
                    params: {
                      uris: JSON.stringify(comment?.images),
                      index: index,
                      id: `comment-${comment?.id}-${index}`,
                    },
                  });

              } else {
                // On iOS or when not in bottom sheet, open directly
                router.push({
                  pathname: '/media-player',
                  params: {
                    uris: JSON.stringify(comment?.images),
                    index: index,
                    id: `comment-${comment?.id}-${index}`,
                  },
                });
              }
            }} 
          />
        )}
        <View style={{ flexDirection: "row", gap: 20, marginTop: 4 }}>
          <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
            <TouchableOpacity onPress={onLikeComment}>
              {comment?.likes?.is_liked ? (
                <HeartFilledIcon color="#E50914" />
              ) : (
                <HeartOutlinedIcon color={Colors[colorScheme].textColor} />
              )}
            </TouchableOpacity>
            <Text
              style={{
                color: Colors[colorScheme].textColor,
                fontWeight: 400,
                fontSize: 14,
                letterSpacing: 0.5,
              }}
            >
              {comment?.likes?.count?.toString()}
            </Text>
          </View>
          <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
            <TouchableOpacity
              onPress={() => {
                dispatch(setReplayBottomSheet({data: comment, isOpen: true}));
              }}
            >
              <ReplyIcon color={Colors[colorScheme].textColor} />
            </TouchableOpacity>
            <Text
              style={{
                color: Colors[colorScheme].textColor,
                fontWeight: 400,
                fontSize: 14,
                letterSpacing: 0.5,
              }}
            >
              {comment?.repliesCount?.toString()}
            </Text>
          </View>
        </View>
        <View style={{ width: "100%", marginTop: 20 }}>
          {comment?.replies?.results &&
            comment?.replies?.results.length > 0 &&
            comment?.replies?.results.map((reply, index) => (
              <View
                key={reply?.id ? `reply-${comment.id}-${reply.id}` : `reply-${comment.id}-index-${index}`}
                style={{
                  width: "100%",
                  flexDirection: "row",
                  alignItems: "flex-start",
                  marginBottom: 16,
                }}
              >
                {reply?.created_by?.avatar ? (
                  <TouchableOpacity onPress={() => handleReplyUserPress(reply)}>
                    <SmartImageSmall imgKey={reply?.created_by?.avatar} />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity onPress={() => handleReplyUserPress(reply)}>
                    <Image
                      source={
                        anonymousImages[
                          getAnonymousImage(
                            reply?.created_date || new Date(),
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
                  </TouchableOpacity>
                )}
                <View style={{ flex: 1, paddingLeft: 12, width: "100%" }}>
                  <TouchableOpacity onPress={() => handleReplyUserPress(reply)}>
                    <Text
                      numberOfLines={1}
                      style={{
                        color: Colors[colorScheme].textColor,
                        fontWeight: 400,
                        fontSize: 14,
                        letterSpacing: 0.5,
                        width: "100%",
                      }}
                    >
                      {reply?.created_by?.first_name &&
                      reply?.created_by?.last_name
                        ? `${reply.created_by.first_name} ${reply.created_by.last_name}`
                        : randomName[
                            getAnonymousImage(reply?.created_date || new Date())
                          ]}
                      <Text
                        numberOfLines={1}
                        style={{
                          color: Colors[colorScheme].secondaryTextColor,
                          letterSpacing: 0.5,
                          width: "100%",
                        }}
                      >
                        {" "}
                        {/* {formatRelativeTime(new Date(comment?.created_date))} */}
                      </Text>
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onLongPress={() => handleCopyReply(reply)}
                    delayLongPress={500}
                    activeOpacity={1}
                  >
                    <UseParsed
                      text={hasGifContent(reply?.content || '') ? '' : (reply?.content || '')}
                      markdownList={reply?.detailed_markdown?.content || []}
                      isExpanded={true}
                      onNavigateToProfile={onCloseComments}
                      textStyle={{
                        marginTop: 4,
                        color: Colors[colorScheme].textColor,
                        fontWeight: 400,
                        fontSize: 14,
                        letterSpacing: 0.5,
                        width: "100%",
                      }}
                    />
                  </TouchableOpacity>
                  
                  {/* Render GIF for reply - either from detailed_markdown or parsed from content string */}
                  {(() => {
                    // Check if GIF exists in detailed_markdown (from server)
                    const hasDetailedMarkdownGif = !reply?.content && reply?.detailed_markdown?.content?.some(item => item.tag_name === 'comment_gif');
                    
                    // Check if content contains GIF tag (immediately after sending)
                    const gifUrl = hasGifContent(reply?.content) ? parseGifUrl(reply?.content) : null;
                    
                    if (hasDetailedMarkdownGif) {
                      // Render from detailed_markdown (server response)
                      return (
                        <View style={{ marginTop: 8, marginBottom: 4, alignSelf: 'flex-start', maxWidth: 280 }}>
                          {reply.detailed_markdown!.content
                            .filter(item => item.tag_name === 'comment_gif' && item.attributes?.url)
                            .map((gifItem, index) => (
                              <Image
                                key={`reply-gif-${reply.id}-${index}`}
                                source={{ uri: gifItem.attributes!.url }}
                                style={{
                                  width: '100%',
                                  height: undefined,
                                  aspectRatio: 1,
                                  borderRadius: 8,
                                }}
                                resizeMode="contain"
                              />
                            ))
                          }
                        </View>
                      );
                    } else if (gifUrl) {
                      // Render from parsed content string (immediately after sending)
                      return (
                        <View style={{ marginTop: 8, marginBottom: 4, alignSelf: 'flex-start', maxWidth: 280 }}>
                          <Image
                            key={`reply-gif-parsed-${reply.id}`}
                            source={{ uri: gifUrl }}
                            style={{
                              width: '100%',
                              height: undefined,
                              aspectRatio: 1,
                              borderRadius: 8,
                            }}
                            resizeMode="contain"
                          />
                        </View>
                      );
                    }
                    return null;
                  })()}
                  
                  {/* {reply?.images?.length > 0 && (
                    <MediaCarousel media={reply?.images} onPress={() => {}} />
                  )} */}
                  <View style={{ flexDirection: "row", gap: 20, marginTop: 4 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 4,
                        alignItems: "center",
                      }}
                    >
                      <TouchableOpacity onPress={() => onLikeReplay(reply)}>
                        {reply?.likes?.is_liked ? (
                          <HeartFilledIcon color="#E50914" />
                        ) : (
                          <HeartOutlinedIcon
                            color={Colors[colorScheme].textColor}
                          />
                        )}
                      </TouchableOpacity>
                      <Text
                        style={{
                          color: Colors[colorScheme].textColor,
                          fontWeight: 400,
                          fontSize: 14,
                          letterSpacing: 0.5,
                        }}
                      >
                        {reply?.likes?.count?.toString() || "0"}
                      </Text>
                    </View>
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 4,
                        alignItems: "center",
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          onReply(
                            +comment?.id,
                            reply?.created_by?.username ||
                              randomName[
                                getAnonymousImage(
                                  reply?.created_date || new Date(),
                                )
                              ],
                          );
                        }}
                      >
                        <ReplyIcon color={Colors[colorScheme].textColor} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {currentUser?.id === reply?.created_by?.id && (
                  <TouchableOpacity
                    style={{ paddingBottom: 16, paddingHorizontal: 12, paddingTop: 8 }}
                    onPress={() => onOptions({
                      commentId: comment?.id,
                      replyId: reply?.id,
                      content: reply?.content,
                      type: 'reply'
                    })}
                  >
                    <ThreeDotsHorizontal color={Colors[colorScheme].textColor} />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          {comment?.replies?.next && (
            <TouchableOpacity
              style={{ paddingBottom: 16, paddingHorizontal: 8 }}
              onPress={() => {
                commentAction[
                  feedTypeObj as keyof typeof commentAction
                ].onMoreReplies(comment?.replies?.next);
              }}
            >
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontWeight: 400,
                  fontSize: 14,
                  letterSpacing: 0.5,
                }}
              >
                 {t('View more replies')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}
