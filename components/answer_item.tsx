import DownvoteIcon from '@/assets/svg/downvote';
import HeartFilledIcon from '@/assets/svg/heart_filled';
import HeartOutlinedIcon from '@/assets/svg/heart_outlined';
import ReplyIcon from '@/assets/svg/reply_icon';
import ThreeDotsHorizontal from '@/assets/svg/three_dots_horizontal';
import UpvoteIcon from '@/assets/svg/upvote';
import { Colors } from '@/constants/Colors';
import { UseParsed } from "@/hooks/text/usePased";
import { formatRelativeTime } from '@/utils/formatRelativeTime';

import { getAnswerReplay } from '@/axios/services/feedService';
import { useAppDispatch, useAppSelector } from '@/hooks/redux/useRedux';
import {
  setAnswerReplayBottomSheet
} from "@/redux/slices/bottomSheetsSlice/BottomSheetsSlice";
import { setAnswerReplies } from "@/redux/slices/feedSlice/FeedSlice";
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { SmartImageSmall } from '@/utils/imageUtils/smartImageSmall';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Platform,
  Text,
  TouchableOpacity,
  useColorScheme,
  View
} from 'react-native';
import MediaCarouselSmall from './media_carousel_small';

export interface IReplies {
  count: number;
  next: string;
  previews: string;
  results: {
    id: number;
    created_date: string;
    updated_at: string;
    likes: {
      is_liked?: boolean;
      count?: number;
    };
    content: string;
    images: string[];
    answer: number;
    created_by: {
      id: number;
      badges: any;
      username: string;
      first_name: string;
      last_name: string;
      avatar: string;
    };
    censor_check?: string;
    detailed_markdown?: any;
    feed_type?: string;
    isShowReply?: boolean;
  }[];
}
export interface Answer {
  id: string;
  created_by: {
    id: number;
    badges: any;
    username: string;
    first_name: string;
    last_name: string;
    avatar: string;
  };

  avatar_url: string;
  commenter: string;
  isUpvoted: boolean;
  isDownvoted: boolean;
  content: string;
  commented_at: Date;
  created_date?: Date;
  upvotesCount: number;
  repliesCount: number;
  media: string[];
  images?: string[]; // API might return images in this field
  replies?: IReplies; // Replies loaded from Redux or API
  detailed_markdown?: any; // Markdown content for mentions
}

export interface AnswerItemProps {
  answer: Answer;
  onReply: (id: string, username: string) => void;
  onLike: (id: string) => void;
  onOptions: (data: { answerId: string; replyId?: string; content: string; type: 'answer' | 'reply' }) => void;
  onAnswer: (id: string) => void;
  onUpvote: (id: string) => void;
  onDownvote: (id: string) => void;
  onNavigateToProfile: (userId: string) => void;
  onCloseBottomSheet?: () => void;
  isUpvoted?: boolean;
  isDownvoted?: boolean;
  upvotesCount?: Number;
  downvotesCount?: Number;
  disableOwnProfileNavigation?: boolean;
}

export default function AnswerItem({
  answer,
  onReply,
  onLike,
  onOptions,
  onAnswer,
  onUpvote,
  onDownvote,
  onNavigateToProfile,
  onCloseBottomSheet,
  isDownvoted,
  isUpvoted,
  downvotesCount,
  upvotesCount,
  disableOwnProfileNavigation,
}: AnswerItemProps) {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() as keyof typeof Colors;
  const router = useRouter();
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(selectUser);
  const [replies, setReplies] = useState<IReplies>();
  const [loadingMoreReplies, setLoadingMoreReplies] = useState(false);

  useEffect(() => {
    if (answer) {
      // Check if answer already has replies from Redux state
      if (answer.replies && answer.replies.results) {
        // Use replies from Redux state (updated when new replies are added)
        setReplies(answer.replies);
      } else {
        // Fetch replies from API if not available in Redux
        getAnswerReplay({
          id: +answer?.id,
          url: null,
        }).then((res) => {
          setReplies(res.data);
          // Store replies in Redux so new replies can be appended
          dispatch(setAnswerReplies({
            answerId: +answer.id,
            replies: res.data,
          }));
        });
      }
    }
  }, [answer, answer?.replies]);

  const handleLoadMoreReplies = () => {
    if (!replies?.next || loadingMoreReplies) return;
    
    setLoadingMoreReplies(true);
    getAnswerReplay({
      id: +answer?.id,
      url: replies.next,
    }).then((res) => {
      const updatedReplies = {
        ...res.data,
        results: [
          ...(replies.results || []),
          ...(res.data.results || []),
        ],
      };
      setReplies(updatedReplies);
      // Update Redux state with the new replies
      dispatch(setAnswerReplies({
        answerId: +answer.id,
        replies: updatedReplies,
      }));
    }).finally(() => {
      setLoadingMoreReplies(false);
    });
  };

  return (
    <View
      style={{
        width: '100%',
        flexDirection: 'row',
        flex: 1,
        alignItems: 'flex-start',
      }}
    >
      <TouchableOpacity onPress={() => onNavigateToProfile(answer?.created_by.id.toString())}>
        <TouchableOpacity onPress={() => onNavigateToProfile(answer?.created_by.id.toString())}>
        <SmartImageSmall imgKey={answer?.created_by?.avatar} />
      </TouchableOpacity>
      </TouchableOpacity>
      <View style={{ paddingLeft: 12, flex: 1, width: '100%' }}>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => onNavigateToProfile(answer?.created_by.id.toString())}>
              <Text
                numberOfLines={1}
                style={{
                  color: Colors[colorScheme].textColor,
                  fontWeight: 400,
                  fontSize: 14,
                  letterSpacing: 0.5,
                }}
              >
                {answer?.created_by?.first_name} {answer?.created_by?.last_name}
              </Text>
            </TouchableOpacity>
            <Text
              numberOfLines={1}
              style={{
                color: Colors[colorScheme].secondaryTextColor,
                letterSpacing: 0.5,
                marginLeft: 4,
              }}
            >
              {(() => {
                const dateValue = answer?.commented_at || answer?.created_date;
                const date = dateValue ? new Date(dateValue) : new Date();
                return formatRelativeTime(date, t);
              })()}
            </Text>
          </View>
          {currentUser?.id === answer?.created_by?.id && (
            <TouchableOpacity
              style={{ paddingHorizontal: 16, paddingVertical: 8 }}
              onPress={() => {
                onOptions({
                  answerId: answer?.id?.toString(),
                  content: answer?.content,
                  type: 'answer'
                });
              }}
            >
              <ThreeDotsHorizontal color={Colors[colorScheme].textColor} />
            </TouchableOpacity>
          )}
        </View>
        <UseParsed
          text={answer?.content || ""}
          markdownList={answer?.detailed_markdown?.content || []}
          isExpanded={true}
          onNavigateToProfile={onCloseBottomSheet}
          disableOwnProfileNavigation={disableOwnProfileNavigation}
          textStyle={{
            marginTop: 4,
            color: Colors[colorScheme].textColor,
            fontWeight: 400,
            fontSize: 14,
            letterSpacing: 0.5,
            width: '100%',
          }}
        />
        {(answer?.media?.length > 0 || (answer?.images && answer?.images?.length > 0)) && (
          <MediaCarouselSmall 
            media={answer?.media || answer?.images || []}
            onPress={(index: number) => {
              const imageArray = answer?.media || answer?.images || [];
              // On Android, close the bottom sheet first to prevent zIndex issues
              if (Platform.OS === 'android' && onCloseBottomSheet) {
                onCloseBottomSheet();
                // Add a small delay to ensure the bottom sheet closes before opening media player
                setTimeout(() => {
                  router.push({
                    pathname: '/media-player',
                    params: {
                      uris: JSON.stringify(imageArray),
                      index: index,
                      id: `answer-${answer?.id}-${index}`,
                    },
                  });
                }, 150);
              } else {
                // On iOS or when not in bottom sheet, open directly
                router.push({
                  pathname: '/media-player',
                  params: {
                    uris: JSON.stringify(imageArray),
                    index: index,
                    id: `answer-${answer?.id}-${index}`,
                  },
                });
              }
            }} 
          />
        )}
        <View style={{ flexDirection: 'row', gap: 20, marginTop: 8 }}>
          <View
            style={{
              flexDirection: 'row',
              gap: 6,
              alignItems: 'center',
              backgroundColor: Colors[colorScheme].disabledBackgroundColor,
              paddingVertical: 8,
              paddingHorizontal: 10,
              borderRadius: 20,
            }}
          >
            <TouchableOpacity onPress={() => onUpvote(answer?.id)}>
              <UpvoteIcon
                color={
                  isUpvoted
                    ? Colors[colorScheme].redColor
                    : Colors[colorScheme].textColor
                }
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                height: '100%',
                flexDirection: 'row',
                alignItems: 'center',
              }}
              onPress={() => onAnswer(answer?.id)}
            >
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontWeight: 400,
                  fontSize: 12,
                  letterSpacing: 0.5,
                }}
              >
                {t('vote')} • {(upvotesCount as number || 0) - (downvotesCount as number || 0)}
              </Text>
            </TouchableOpacity>
            <View
              style={{
                height: '100%',
                backgroundColor: Colors[colorScheme].disabledTextColor,
                width: 1,
              }}
            />
            <TouchableOpacity onPress={() => onDownvote(answer.id)}>
              <DownvoteIcon
                color={
                  isDownvoted
                    ? Colors[colorScheme].redColor
                    : Colors[colorScheme].textColor
                }
              />
            </TouchableOpacity>
          </View>

          <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
            <TouchableOpacity
              onPress={() => {
                dispatch(setAnswerReplayBottomSheet({data: answer, isOpen: true}));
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
              {answer?.repliesCount}
            </Text>
          </View>
        </View>
        <View style={{ width: '100%', marginTop: 20 }}>
          {replies &&
            replies?.results?.length > 0 &&
            replies?.results?.map((reply) => (
              <View
                key={reply.id}
                style={{
                  width: '100%',
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  marginBottom: 16,
                }}
              >
                <TouchableOpacity onPress={() => onNavigateToProfile(reply.created_by.id.toString())}>
                  <SmartImageSmall imgKey={reply.created_by?.avatar} />
                </TouchableOpacity>

                <View style={{ paddingLeft: 12, flex: 1, width: '100%' }}>
                  <View
                    style={{
                      flex: 1,
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
                      <TouchableOpacity onPress={() => onNavigateToProfile(reply.created_by.id.toString())}>
                        <Text
                          numberOfLines={1}
                          style={{
                            color: Colors[colorScheme].textColor,
                            fontWeight: 400,
                            fontSize: 14,
                            letterSpacing: 0.5,
                          }}
                        >
                          {reply.created_by?.first_name} {reply.created_by?.last_name}
                        </Text>
                      </TouchableOpacity>
                      <Text
                        numberOfLines={1}
                        style={{
                          color: Colors[colorScheme].secondaryTextColor,
                          letterSpacing: 0.5,
                          marginLeft: 4,
                        }}
                      >
                        {formatRelativeTime(new Date(reply.created_date), t)}
                      </Text>
                    </View>
                    {currentUser?.id === reply.created_by.id && (
                      <TouchableOpacity
                        style={{ paddingHorizontal: 16, paddingVertical: 8 }}
                        onPress={() => {
                          onOptions({
                            answerId: answer.id.toString(),
                            replyId: reply.id.toString(),
                            content: reply.content,
                            type: 'reply'
                          });
                        }}
                      >
                        <ThreeDotsHorizontal
                          color={Colors[colorScheme].textColor}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                  <UseParsed
                    text={reply.content}
                    markdownList={reply.detailed_markdown?.content || []}
                    isExpanded={true}
                    onNavigateToProfile={onCloseBottomSheet}
                    disableOwnProfileNavigation={disableOwnProfileNavigation}
                    textStyle={{
                      marginTop: 4,
                      color: Colors[colorScheme].textColor,
                      fontWeight: 400,
                      fontSize: 14,
                      letterSpacing: 0.5,
                      width: '100%',
                    }}
                  />
                  {reply.images.length > 0 && (
                    <MediaCarouselSmall 
                      media={reply.images}
                      onPress={(index: number) => {
                        // On Android, close the bottom sheet first to prevent zIndex issues
                        if (Platform.OS === 'android' && onCloseBottomSheet) {
                          onCloseBottomSheet();
                          // Add a small delay to ensure the bottom sheet closes before opening media player
                          setTimeout(() => {
                            router.push({
                              pathname: '/media-player',
                              params: {
                                uris: JSON.stringify(reply.images),
                                index: index,
                                id: `reply-${reply.id}-${index}`,
                              },
                            });
                          }, 150);
                        } else {
                          // On iOS or when not in bottom sheet, open directly
                          router.push({
                            pathname: '/media-player',
                            params: {
                              uris: JSON.stringify(reply.images),
                              index: index,
                              id: `reply-${reply.id}-${index}`,
                            },
                          });
                        }
                      }} 
                    />
                  )}
                  <View style={{ flexDirection: 'row', gap: 20, marginTop: 8 }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        gap: 4,
                        alignItems: 'center',
                      }}
                    >
                      <TouchableOpacity onPress={() => onLike(`${answer?.id}-${reply.id}`)}>
                        {reply.likes?.is_liked ? (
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
                        {reply.likes?.count}
                      </Text>
                    </View>
                    <View
                      style={{
                        flexDirection: 'row',
                        gap: 4,
                        alignItems: 'center',
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          // For reply-to-reply, use mention system (@username)  
                          const username = reply?.created_by?.username || 
                            reply?.created_by?.first_name || 
                            "user";
                          
                          onReply(answer?.id, username);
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
                        0
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          {replies?.next && (
            <TouchableOpacity
              style={{ paddingBottom: 16, paddingHorizontal: 8 }}
              onPress={handleLoadMoreReplies}
              disabled={loadingMoreReplies}
            >
              <Text
                style={{
                  color: loadingMoreReplies 
                    ? Colors[colorScheme].secondaryTextColor 
                    : Colors[colorScheme].textColor,
                  fontWeight: 400,
                  fontSize: 14,
                  letterSpacing: 0.5,
                }}
              >
                {loadingMoreReplies ? t('answers_bottom_sheet.loading') : t('answers_bottom_sheet.moreReplies')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}
