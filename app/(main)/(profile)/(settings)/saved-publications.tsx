import {
  useAnswersBottomSheetContext,
  useCommentsBottomSheetContext,
  useFeedOptionsBottomSheetContext,
  useLikesBottomSheetContext,
  useReportBottomSheetContext,
  useRepostBottomSheetContext,
} from "@/app/_layout";
import ConfIcon from "@/assets/svg/confsIcon";
import DeleteOutlinedIcon from "@/assets/svg/delete_outlined";
import EditIcon from "@/assets/svg/edit-icon";
import IonShareOutline from "@/assets/svg/ion_share_outline";
import PostIcon from "@/assets/svg/PostIcon";
import QuestionIcon from "@/assets/svg/question-icon";
import ReportIcon from "@/assets/svg/report";
import RepostIcon from "@/assets/svg/repost-icon";

import { deletePost, deleteQuestion, deleteRepost, getAnswerById, postQuestionReact } from "@/axios/services/feedService";
import AnimatedDeleteWrapper from "@/components/AnimatedDeleteWrapper";
import Conf from "@/components/Conf";
import { Flex, FlexRow } from "@/components/flex";
import Post from "@/components/Post";
import Question from "@/components/question";
import { ProfileTabPostSkeleton, ProfileTabQuestionSkeleton } from "@/components/skeleton/profile-tabs-skeleton";
import { Colors } from "@/constants/Colors";
import { actions, obj, RATE } from "@/constants/feed/actions";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useAnimatedDelete } from "@/hooks/useAnimatedDelete";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useCrypto } from "@/hooks/useCripto";
import { useSaved } from "@/hooks/useSaved";
import {
  getCommentsThunk,
  getConfCommentsThunk,
  getLikesThunk,
  getRepostPostCommentsThunk,
} from "@/redux/slices/feedSlice/asyncthunk";
import {
  setAnswers,
  setCleanComments,
  setFeedTypeObj,
  setPostId,
} from "@/redux/slices/feedSlice/FeedSlice";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { getSavedFeed } from "@/redux/slices/SettingsSlice/asyncthunk";
import { setSavedQuestionVoteUpdate } from "@/redux/slices/SettingsSlice/SettingsSlice";
import { shareLink } from "@/utils/share/shareLink";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, ScrollView, Text, TouchableOpacity, View } from "react-native";

const getType = (
  page: "Posts" | "Confs" | "Questions" | "Repost",
): "post" | "conf" | "question" | "repost" => {
  switch (page) {
    case "Posts":
      return "post";
    case "Confs":
      return "conf";
    case "Questions":
      return "question";
    case "Repost":
      return "repost";
    default:
      return "post";
  }
};
export default function SavedPublications() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];
  const dispatch = useAppDispatch();
  const { openFeedOptions, closeFeedOptions } = useFeedOptionsBottomSheetContext();
  const { openLikes } = useLikesBottomSheetContext();
  const { openComments } = useCommentsBottomSheetContext();
  const { openAnswers } = useAnswersBottomSheetContext();
  const { openRepost } = useRepostBottomSheetContext();
  const { openReport } = useReportBottomSheetContext();
  const { saved } = useSaved();
  const user = useAppSelector(selectUser);
  const { encryptData } = useCrypto();
  const [answerList, setAnswerList] = useState<any>([]);
  
  // Animation hook for deletion
  const { deletingItems, markForDeletion, onAnimationComplete, isItemDeleting } = useAnimatedDelete();

  const [activePage, setActivePage] = useState<
    "Posts" | "Confs" | "Questions" | "Repost"
  >("Posts");

  const {
    savedPosts,
    savedQuestions,
    savedConfs,
    savedReposts,
    pagination,
    loading,
  } = useAppSelector((state) => state.settingsReducer);

  useEffect(() => {
    const type = getType(activePage);
    const arr = {
      post: savedPosts,
      conf: savedConfs,
      question: savedQuestions,
      repost: savedReposts,
    }[type];

    if (!arr || arr.length === 0) {
      dispatch(
        getSavedFeed({ type: getType(activePage), limit: 10, offset: 0 }),
      );
    }
  }, [activePage]);

  const pages = [
    { name: t('settings.personal.posts'), key: "Posts", Icon: PostIcon },
    { name: t('settings.personal.confs'), key: "Confs", Icon: ConfIcon },
    { name: t('settings.personal.questions'), key: "Questions", Icon: QuestionIcon },
    { name: t('settings.personal.reposts'), key: "Repost", Icon: RepostIcon },
  ];

  const getCurrentData = () => {
    switch (activePage) {
      case "Posts":
        return { data: savedPosts, RenderItem: Post };
      case "Questions":
        return { data: savedQuestions, RenderItem: Question };
      case "Confs":
        return { data: savedConfs, RenderItem: Conf };
      case "Repost":
        return { data: savedReposts, RenderItem: Post };
      default:
        return { data: [], RenderItem: View };
    }
  };

  const { data, RenderItem } = getCurrentData();
  
  // Check if we should show skeleton for current tab
  const shouldShowSkeleton = () => {
    // Show skeleton only when loading AND data hasn't been fetched yet
    // If data is an empty array but not loading, it means we fetched and there are no items
    return loading && (!data || data.length === 0);
  };
  
  const onLikes = (item: any) => {
    // This function is for showing the likes modal (same as feed.tsx)
    if (!item || !item.id) {
      return;
    }
    
    dispatch(
      getLikesThunk({
        id: item.id,
        type: item.feed_type || obj.POST,
      }),
    );

    openLikes({ post: item, users: [] });
  };
  const onComment = (item: any) => {
    dispatch(setPostId(item.id));
    dispatch(setFeedTypeObj(item.feed_type));
    dispatch(setCleanComments());
    if (item.feed_type === obj.CONF) {
      dispatch(getConfCommentsThunk({ id: item.id, url: null }));
    } else if (item.feed_type === obj.REPOST) {
      dispatch(getRepostPostCommentsThunk({ id: item.id, url: null }));
    } else {
      dispatch(getCommentsThunk({ id: item.id, url: null }));
    }
    openComments({ post: item, comments: [] });
  };

  const onSaveConf = (
    id: number,
    feedType: string,
    isSaved: boolean,
    savedId: number,
  ) => {
    // If unsaving (removing from saved), trigger animation first and delay ALL updates
    if (isSaved) {
      markForDeletion(id.toString());
      
      // Delay the actual save operation to allow animation to play
      setTimeout(() => {
        saved({
          id: id,
          feedType: feedType,
          isSaved: isSaved,
          savedId: savedId,
          forceRouteName: "(settings)/saved-publications" // Use correct route to update state
        });
      }, 1200); // Delay by animation duration + buffer
    } else {
      // If saving, no animation needed
      saved({
        id: id,
        feedType: feedType,
        isSaved: isSaved,
        savedId: savedId,
        forceRouteName: "(settings)/saved-publications"
      });
    }
  };

  const onPostSave = (
    id: number,
    feedType: string,
    isSaved: boolean,
    savedId: number,
  ) => {
    // If unsaving (removing from saved), trigger animation first and delay ALL updates
    if (isSaved) {
      markForDeletion(id.toString());
      
      // Delay the actual save operation to allow animation to play
      setTimeout(() => {
        saved({
          id: id,
          feedType: feedType,
          isSaved: isSaved,
          savedId: savedId,
          forceRouteName: "(settings)/saved-publications" // Use correct route to update state
        });
      }, 1200); // Delay by animation duration + buffer
    } else {
      // If saving, no animation needed
      saved({
        id: id,
        feedType: feedType,
        isSaved: isSaved,
        savedId: savedId,
        forceRouteName: "(settings)/saved-publications"
      });
    }
  };

  const onQuestionSavedPress = (id: any, feedType: any, isSaved: any, savedId: any) => {
    // If unsaving (removing from saved), trigger animation first and delay ALL updates
    if (isSaved) {
      markForDeletion(id.toString());
      
      // Delay the actual save operation to allow animation to play
      setTimeout(() => {
        saved({
          id: id,
          feedType: feedType,
          isSaved: isSaved,
          savedId: savedId,
          forceRouteName: "(settings)/saved-publications" // Use correct route to update state
        });
      }, 1200); // Delay by animation duration + buffer
    } else {
      // If saving, no animation needed
      saved({
        id: id,
        feedType: feedType,
        isSaved: isSaved,
        savedId: savedId,
        forceRouteName: "(settings)/saved-publications"
      });
    }
  };

  const onUpVote = (item: any) => {
    const userId = user.id;
    const isCurrentlyUpvoted = item.rating.up.includes(userId);
    const isCurrentlyDownvoted = item.rating.down.includes(userId);

    if (isCurrentlyUpvoted) {
      // Case: Already upvoted → Remove upvote
      postQuestionReact({
        action: actions.UN_RATE_ACTION,
        rate: RATE.UP,
        obj: obj.QUESTION,
        id: item.id,
      }).then((res) => {
        dispatch(
          setSavedQuestionVoteUpdate({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Upvote removal failed:', error);
      });
    } else {
      // Case: Not upvoted (could be downvoted or neutral) → Add upvote
      // The API will handle removing downvote if it exists
      postQuestionReact({
        action: actions.RATE_ACTION,
        rate: RATE.UP,
        obj: obj.QUESTION,
        id: item.id,
      }).then((res) => {
        dispatch(
          setSavedQuestionVoteUpdate({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Upvote failed:', error);
      });
    }
  };

  const onGetAnswer = (id: number) => {
    getAnswerById({
      id: id,
      url: null,
    }).then((res) => {
      dispatch(setAnswers(res.data));
    });
  };

  const onDownvote = (item: any) => {
    const userId = user.id;
    const isCurrentlyUpvoted = item.rating.up.includes(userId);
    const isCurrentlyDownvoted = item.rating.down.includes(userId);

    if (isCurrentlyDownvoted) {
      // Case: Already downvoted → Remove downvote
      postQuestionReact({
        action: actions.UN_RATE_ACTION,
        rate: RATE.DOWN,
        obj: obj.QUESTION,
        id: item.id,
      }).then((res) => {
        dispatch(
          setSavedQuestionVoteUpdate({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Downvote removal failed:', error);
      });
    } else {
      // Case: Not downvoted (could be upvoted or neutral) → Add downvote
      // The API will handle removing upvote if it exists
      postQuestionReact({
        action: actions.RATE_ACTION,
        rate: RATE.DOWN,
        obj: obj.QUESTION,
        id: item.id,
      }).then((res) => {
        dispatch(
          setSavedQuestionVoteUpdate({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Downvote failed:', error);
      });
    }
  };

  // Conf handler functions
  const handleShareConf = (item: any) => {
    if (item.feed_type && item.id) {
      const encryptedId = encryptData(item.id);
      if (encryptedId) {
        shareLink({
          type: item.feed_type,
          id: encryptedId,
        });
      }
    }
  };

  const handleReportConf = (item: any) => {
    openReport({
      heading: t("reporting.confirm"),
      items: [
        { label: t("reporting.option_1"), needsDescription: false },
        { label: t("reporting.option_2"), needsDescription: false },
        { label: t("reporting.options_3"), needsDescription: false },
        { label: t("reporting.option_4"), needsDescription: false },
        { label: t("reporting.option_5"), needsDescription: false },
        { label: t("reporting.option_6"), needsDescription: false },
        { label: t("reporting.option_7"), needsDescription: true }, // Only this one requires text input
      ],
      publication: {
        id: item.id,
        feed_type: item.feed_type,
      },
    });
  };

  const handleConfOptions = (item: any) => {
    const isMyPublication = item?.created_by?.id === user?.id;
    const firstGroup = [
      {
        icon: <IonShareOutline color={colors.textColor} />,
        label: t("share"),
        onPress: () => handleShareConf(item),
      },
    ];

    const secondGroup = [];

    if (!isMyPublication) {
      secondGroup.push({
        icon: <ReportIcon color={colors.redColor} />,
        label: t("report"),
        onPress: () => handleReportConf(item),
        labelColor: colors.redColor,
      });
    }

    if (isMyPublication) {
      secondGroup.push({
        icon: <DeleteOutlinedIcon color={colors.redColor} />,
        label: t("answer_actions.delete"),
        onPress: () => onDeletePublication(item),
        labelColor: colors.redColor,
      });
    }

    openFeedOptions({
      buttonGroups: [firstGroup, secondGroup],
    });
  };

  const handlePostEdit = (id: number) => {
    closeFeedOptions();
    router.push({
      pathname: "/edit_post",
      params: { postId: id },
    });
  };

  const handleQuestionEdit = (id: number) => {
    closeFeedOptions();
    router.push({
      pathname: "/edit_question",
      params: { questionId: id },
    });
  };

  const handleEditRepost = (item: any) => {
    openRepost({ post: item, type: "edit", from: "savedPublications" });
    closeFeedOptions();
  };

  const onDeletePublication = (item: any) => {
    // Close the bottom sheet immediately when delete is triggered
    closeFeedOptions();
    
    // Trigger animation first, then delete after animation completes
    markForDeletion(item.id.toString());
    
    // Delay the actual delete operation to allow animation to play
    setTimeout(async () => {
      try {
        const { feed_type, id } = item;
        
        // Call appropriate delete API based on publication type
        if (feed_type === obj.POST) {
          await deletePost(id);
        } else if (feed_type === obj.REPOST) {
          await deleteRepost(id);
        } else if (feed_type === obj.QUESTION) {
          await deleteQuestion(id);
        } else {
          return;
        }

        // Refresh the saved feed after successful deletion
        const type = getType(activePage);
        dispatch(getSavedFeed({ type, limit: 10, offset: 0 }));
      } catch (error) {
        // TODO: Show error message to user
        // If deletion fails, we should refresh to show the item again
        const type = getType(activePage);
        dispatch(getSavedFeed({ type, limit: 10, offset: 0 }));
      }
    }, 1200); // Same delay as unsave animation
  };

  return (
    <Flex
      style={{
        backgroundColor: colors.backgroundColor,
        flex: 1,
        paddingBottom: 100,
      }}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 10,
          paddingVertical: 10,
          gap: 4,
        }}
        style={{
          flexGrow: 0,
        }}
      >
        {pages.map((page) => {
          const isActive = page.key === activePage;
          return (
            <TouchableOpacity
              key={page.key}
              onPress={() => setActivePage(page.key as any)}
            >
              <FlexRow
                alignItems="center"
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 10,
                  borderRadius: 10,
                  gap: 5,
                  backgroundColor: isActive
                    ? colors.skeletonColor
                    : "transparent",
                  marginRight: 4, // Add spacing between tabs
                }}
              >
                <page.Icon
                  color={
                    isActive ? colors.textColor : colors.secondaryTextColor
                  }
                />
                <Text
                  numberOfLines={1}
                  style={{
                    color: isActive
                      ? colors.textColor
                      : colors.secondaryTextColor,
                  }}
                >
                  {page.name}
                </Text>
              </FlexRow>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        contentContainerStyle={{
          gap: 8,
          marginBottom: 80,
          justifyContent: "flex-start",
        }}
        data={shouldShowSkeleton() ? [1, 2, 3, 4] : data} // Show skeleton items or real data
        extraData={shouldShowSkeleton() ? 'skeleton' : data.length} // Force re-render when switching between skeleton and data
        scrollEventThrottle={16} // Enable smooth scroll tracking for video visibility
        showsVerticalScrollIndicator={false}
        keyExtractor={(item: any, index: number) => {
          const isSkeleton = shouldShowSkeleton();
          
          return isSkeleton 
            ? `skeleton-${activePage}-${index}` 
            : `${activePage}-${item?.id || `noId-${index}`}-${item?.is_saved?.saved || 'unsaved'}-${data.length}`;
        }}
        renderItem={({ item, index }: { item: any; index: number }) => {
          // If we're showing skeleton, render skeleton components
          const showSkeleton = shouldShowSkeleton();
          if (showSkeleton) {
            // Always return skeleton component, don't let execution continue
            if (activePage === "Posts" || activePage === "Repost") {
              return <ProfileTabPostSkeleton key={`skeleton-post-${index}`} index={index * 16} />;
            } else if (activePage === "Questions") {
              return <ProfileTabQuestionSkeleton key={`skeleton-question-${index}`} index={index * 16} />;
            } else {
              // For "Confs" or any other case, use post skeleton
              return <ProfileTabPostSkeleton key={`skeleton-conf-${index}`} index={index * 16} />;
            }
          }
          
          // Render real content - check if item has valid id
          if (!item?.id) {
            return null;
          }
          
          const itemId = item.id.toString();
          const isDeleting = isItemDeleting(itemId);
          
          if (activePage === "Posts" || activePage === "Repost") {
            return (
              <AnimatedDeleteWrapper 
                isDeleted={isDeleting}
                onAnimationComplete={() => onAnimationComplete(itemId)}
              >
                <Post
                  avatar_url={item?.created_by?.avatar}
                  creator={`${item?.created_by?.first_name} ${item?.created_by?.last_name}`}
                  created_at={item?.created_date}
                  commentsCount={item?.comments_count}
                  repostsCount={item?.reposts_count}
                  likesCount={item?.likes?.count}
                  isLiked={item?.likes?.is_liked}
                  content={item?.content}
                  detailed_markdown={item?.detailed_markdown}
                  media={item?.images}
                  videos={item?.videos}
                  feedType={item?.feed_type}
                  id={item?.id}
                  isSaved={item?.is_saved?.saved}
                  savedId={item?.is_saved?.id}
                  reposted_post={item?.feed_type === obj.REPOST}
                  feed_obj_type={item?.feed_obj_type}
                  feed_obj_id={item?.feed_obj_id}
                  feed_obj={item?.feed_obj}
                  created_by={item?.created_by}
                  from="(settings)/saved-publications"
                  onSave={onPostSave}
                  onOptionsPress={() => {
                    // Check if current user is the creator of the publication
                    const isMyPublication = item?.created_by?.id === user?.id;
                    
                    // Build button groups conditionally
                    const firstGroup = [];

                    if (isMyPublication) {
                      firstGroup.push({
                        icon: <EditIcon color={colors.textColor} />,
                        label: t("edit.edit"),
                        onPress: () => {
                          item.feed_type === "post"
                            ? handlePostEdit(item.id)
                            : handleEditRepost(item);
                        },
                      });
                    }

                    firstGroup.push({
                      icon: <IonShareOutline color={colors.textColor} />,
                      label: t("share"),
                      onPress: () => {
                        if (item.feed_type && item.id) {
                          const encryptedId = encryptData(item.id);
                          if (encryptedId) {
                            shareLink({
                              type: item.feed_type,
                              id: encryptedId,
                            });
                          }
                        }
                      },
                    });

                    const secondGroup = [];

                    // Only add report button if it's NOT the user's own publication
                    if (!isMyPublication) {
                      secondGroup.push({
                        icon: <ReportIcon color={colors.redColor} />,
                        label: t("report"),
                        onPress: () => openReport({
                          items: [
                            { label: t("reporting.option_1"), needsDescription: false },
                            { label: t("reporting.option_2"), needsDescription: false },
                            { label: t("reporting.options.fake"), needsDescription: false },
                            { label: t("reporting.option_3"), needsDescription: false },
                            { label: t("reporting.option_4"), needsDescription: false },
                            { label: t("reporting.option_5"), needsDescription: false },
                            { label: t("reporting.option_6"), needsDescription: true },
                          ],
                          publication: {
                            id: item.id,
                            feed_type: item.feed_type,
                          },
                        }),
                        labelColor: colors.redColor,
                      });
                    }

                    // Only add delete button if it's the user's own publication
                    if (isMyPublication) {
                      secondGroup.push({
                        icon: <DeleteOutlinedIcon color={colors.redColor} />,
                        label: t("answer_actions.delete"),
                        onPress: () => onDeletePublication(item),
                        labelColor: colors.redColor,
                      });
                    }

                    openFeedOptions({
                      buttonGroups: [firstGroup, secondGroup],
                    });
                  }}
                onRepostPress={() => openRepost({ post: item })}
                onLikesPress={() =>
                  onLikes(item)
                }
                onCommentsPress={() => onComment(item)}
              />
              </AnimatedDeleteWrapper>
            );
          }

          if (activePage === "Confs") {
            return (
              <AnimatedDeleteWrapper 
                isDeleted={isDeleting}
                onAnimationComplete={() => onAnimationComplete(itemId)}
              >
                <Conf
                content={item?.content}
                detailed_markdown={item?.detailed_markdown}
                created_at={item?.created_date}
                commentsCount={item?.comments_count}
                likesCount={item?.likes?.count}
                isLiked={item?.likes?.is_liked}
                repostsCount={item?.reposts_count}
                isConf={true}
                id={item?.id}
                feedType={item?.feed_type}
                isSaved={item?.is_saved?.saved}
                savedId={item?.is_saved?.id}
                openFrom="(settings)/saved-publications"
                onSave={onSaveConf}
                onRepostPress={() => openRepost({ post: item })}
                onCommentsPress={() => onComment(item)}
                onOptionsPress={() => handleConfOptions(item)}
              />
              </AnimatedDeleteWrapper>
            );
          }

          if (activePage === "Questions") {
            return (
              <AnimatedDeleteWrapper 
                isDeleted={isDeleting}
                onAnimationComplete={() => onAnimationComplete(itemId)}
              >
                <Question
                onAnswersPress={() => {
                  onGetAnswer(item.id);
                  openAnswers({
                    answers: answerList,
                    id: item.id,
                  });
                }}
                onOptionsPress={() => {
                  // Check if current user is the creator of the publication
                  const isMyPublication = item?.created_by?.id === user?.id;
                  
                  // Build button groups conditionally
                  const firstGroup = [];

                  if (isMyPublication) {
                    firstGroup.push({
                      icon: <EditIcon color={colors.textColor} />,
                      label: t("edit.edit"),
                      onPress: () => handleQuestionEdit(item.id),
                    });
                  }

                  firstGroup.push({
                    icon: <IonShareOutline color={colors.textColor} />,
                    label: t("share"),
                    onPress: () => {
                      if (item.feed_type && item.id) {
                        const encryptedId = encryptData(item.id);
                        if (encryptedId) {
                          shareLink({
                            type: item.feed_type,
                            id: encryptedId,
                          });
                        }
                      }
                    },
                  });

                  const secondGroup = [];

                  // Only add report button if it's NOT the user's own publication
                  if (!isMyPublication) {
                    secondGroup.push({
                      icon: <ReportIcon color={colors.redColor} />,
                      label: t("answer_actions.report"),
                      onPress: () => openReport({
                        items: [
                          { label: t("reporting.option_1"), needsDescription: false },
                          { label: t("reporting.option_2"), needsDescription: false },
                          { label: t("reporting.option_3"), needsDescription: false },
                          { label: t("reporting.option_4"), needsDescription: false },
                          { label: t("reporting.option_5"), needsDescription: false },
                          { label: t("reporting.option_6"), needsDescription: true },
                        ],
                        publication: {
                          id: item.id,
                          feed_type: item.feed_type,
                        },
                      }),
                      labelColor: colors.redColor,
                    });
                  }

                  // Only add delete button if it's the user's own publication
                  if (isMyPublication) {
                    secondGroup.push({
                      icon: <DeleteOutlinedIcon color={colors.redColor} />,
                      label: t("answer_actions.delete"),
                      onPress: () => onDeletePublication(item),
                      labelColor: colors.redColor,
                    });
                  }

                  openFeedOptions({
                    buttonGroups: [firstGroup, secondGroup],
                  });
                }}
                onRepostPress={() => openRepost({ post: item })}
                avatar_url={item?.created_by?.avatar}
                creator={`${item?.created_by?.first_name} ${item?.created_by?.last_name}`}
                title={item?.title}
                created_at={item?.created_date}
                description={item?.content}
                detailed_markdown={item?.detailed_markdown}
                media={item?.images}
                answersCount={item?.answers_count || item?.comments_count || 0}
                downvotesCount={item?.rating?.down?.length}
                upvotesCount={item?.rating?.up?.length}
                isUpvoted={item?.rating?.up?.includes(user?.id)}
                isDownvoted={item?.rating?.down?.includes(user?.id)}
                onDownvote={() => onDownvote(item)}
                onDownvotesPress={() => console.log("Downvotes")}
                onUpvote={() => onUpVote(item)}
                onUpvotesPress={() => console.log("Upvotes")}
                repostsCount={item?.reposts_count}
                feedType={item?.feed_type}
                id={item?.id}
                isSaved={item?.is_saved?.saved}
                savedId={item?.is_saved?.id}
                created_by={item?.created_by}
                from="(settings)/saved-publications"
                onSavedPress={onQuestionSavedPress}
              />
              </AnimatedDeleteWrapper>
            );
          }

          return null;
        }}
        ListEmptyComponent={
          !shouldShowSkeleton() ? (
            <View style={{ alignItems: "center", marginTop: 60, paddingHorizontal: 20 }}>
              <Text
                style={{
                  color: colors.secondaryTextColor,
                  textAlign: "center",
                  fontSize: 18,
                  fontWeight: "500",
                  marginBottom: 8,
                }}
              >
                {activePage === "Posts" && t("settings.saved.no_saved_posts")}
                {activePage === "Confs" && t("settings.saved.no_saved_confs")}
                {activePage === "Questions" && t("settings.saved.no_saved_questions")}
                {activePage === "Repost" && t("settings.saved.no_saved_reposts")}
              </Text>
              <Text
                style={{
                  color: colors.secondaryTextColor,
                  textAlign: "center",
                  fontSize: 14,
                  opacity: 0.7,
                }}
              >
                {t("settings.saved.start_saving_hint")}
              </Text>
            </View>
          ) : null
        }
        onEndReached={() => {
          const type = getType(activePage);
          const next = pagination?.[type]?.next;

          if (next) {
            const urlParams = new URLSearchParams(next.split("?")[1]);
            const offset = Number(urlParams.get("offset"));
            dispatch(getSavedFeed({ type, limit: 10, offset }));
          }
        }}
        onEndReachedThreshold={0.5}
      />
    </Flex>
  );
}
