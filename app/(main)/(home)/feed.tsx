import { useScrollContext } from "@/app/(main)/_layout";
import {
  useAnswersBottomSheetContext,
  useCommentsBottomSheetContext,
  useFeedOptionsBottomSheetContext,
  useLikesBottomSheetContext,
  useReportBottomSheetContext,
  useRepostBottomSheetContext,
  useWarningBottomSheetContext,
} from "@/app/_layout";
import DeleteOutlinedIcon from "@/assets/svg/delete_outlined";
import EditIcon from "@/assets/svg/edit-icon";
import IonShareOutline from "@/assets/svg/ion_share_outline";
import ReportIcon from "@/assets/svg/report";
import {
  deletePost,
  deleteQuestion,
  deleteRepost,
  getAnswerById,
  postQuestionReact,
} from "@/axios/services/feedService";
import AnimatedDeleteWrapper from "@/components/AnimatedDeleteWrapper";
import Conf from "@/components/Conf";
import { DrawerScreenWrapper } from "@/components/navigation/DrawerScreenWrapper";
import Post from "@/components/Post";
import Question from "@/components/question";
import WithScrollTracking from "@/components/with_scroll_tracking";
import { Colors } from "@/constants/Colors";
import { actions, obj, RATE } from "@/constants/feed/actions";
import { useFeedVideo } from "@/contexts/FeedVideoContext";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useAnimatedDelete } from "@/hooks/useAnimatedDelete";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useCrypto } from "@/hooks/useCripto";
import { useLike } from "@/hooks/uselike";
import { useSaved } from "@/hooks/useSaved";
import { useScrollAnimationControl } from "@/hooks/useScrollAnimationControl";
import {
  getCommentsThunk,
  getLikesThunk,
  getMixedFeedsThunk,
  getRepostPostCommentsThunk,
  refreshMixedFeedsThunk,
} from "@/redux/slices/feedSlice/asyncthunk";
import {
  selectAnswers,
  selectConfLoading,
  selectMixedFeeds,
  selectRefreshing,
  setAnswers,
  setCleanComments,
  setFeedTypeObj,
  setPostId,
  setUpdateMixedFeedQuestionVote,
} from "@/redux/slices/feedSlice/FeedSlice";
import { getMe } from "@/redux/slices/ProfileSlice/asyncthunk";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { shareLink } from "@/utils/share/shareLink";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState } from "react";
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Platform, RefreshControl, View } from "react-native";

function FeedScreen(props: any) {
  const dispatch = useAppDispatch();
  const colorScheme = useColorScheme() ?? "dark";
  const { 
    setScrollToTopAndRefresh 
  } = useScrollContext();
  const flatListRef = useRef<FlashListRef<any>>(null);
  const { 
    openFeedOptions, 
    closeFeedOptions 
  } = useFeedOptionsBottomSheetContext();
  const { openLikes } = useLikesBottomSheetContext(); // Usage example for LikesBottomSheet
  const { openComments } = useCommentsBottomSheetContext(); // Usage example for CommentsBottomSheet
  const { openAnswers } = useAnswersBottomSheetContext();
  const { openRepost } = useRepostBottomSheetContext();
  const { openReport, closeReport } = useReportBottomSheetContext();
  const { openWarning } = useWarningBottomSheetContext();
  const answerList = useAppSelector(selectAnswers);
  const mixedFeeds = useAppSelector(selectMixedFeeds);
  const confLoading = useAppSelector(selectConfLoading);
  const refreshing = useAppSelector(selectRefreshing);
  const user = useAppSelector(selectUser);
  const { saved } = useSaved();
  const { encryptData } = useCrypto();
  const updateLikes = useLike();
  const { t } = useTranslation();
  const { 
    setActiveVideoId,
    preloadVideos,
  } = useFeedVideo();

  const { 
    isScrolling: isScrollingShared, 
    onScrollStart, 
    onScrollEnd 
  } = useScrollAnimationControl();

  // Simplified pagination state - only what's necessary
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const lastRequestTimeRef = useRef(0);
  const lastTriggerScrollY = useRef(0);

  // Track viewable items for preloading
  const viewableItemsRef = useRef<Array<{videoId: string, videoUrl: string}>>([]);

  // Memoized values for performance optimization
  const feedData = useMemo(() => mixedFeeds?.results || [], [mixedFeeds?.results]);

  // Define callbacks early for memoization dependencies
  const handleRefresh = useCallback(() => {
    // Reset pagination tracking when refreshing
    lastTriggerScrollY.current = 0;
    lastRequestTimeRef.current = 0;
    viewableItemsRef.current = [];
    
    dispatch(refreshMixedFeedsThunk());
  }, [dispatch]);

  // Simplified load more with minimal checks
  const handleLoadMore = useCallback(() => {
    // Don't load if already loading or refreshing
    if (isLoadingMore || refreshing) {
      return;
    }
    
    const nextUrl = mixedFeeds?.next;
    if (!nextUrl) {
      return;
    }
    
    // Rate limiting: minimum 3 seconds between requests
    const now = Date.now();
    const timeSinceLastRequest = now - lastRequestTimeRef.current;
    if (timeSinceLastRequest < 3000) {
      if (__DEV__) {
        console.log('🚫 Too soon:', Math.round(timeSinceLastRequest / 1000), 's');
      }
      return;
    }
    
    // Require minimum data before paginating
    if (feedData.length === 0) {
      return;
    }
    
    if (__DEV__) {
      console.log('✅ Loading more:', nextUrl);
    }
    
    // Set loading state and update timestamp
    setIsLoadingMore(true);
    lastRequestTimeRef.current = now;
    
    dispatch(getMixedFeedsThunk(nextUrl))
      .finally(() => {
        // Small delay to prevent rapid consecutive requests
        setTimeout(() => {
          setIsLoadingMore(false);
        }, 300);
      });
  }, [isLoadingMore, refreshing, mixedFeeds?.next, feedData.length, dispatch]);

  // Simplified scroll handler
  const handleScroll = useCallback((event: any) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    
    // Mark as scrolling on UI thread
    onScrollStart();
    
    // Pass scroll event to parent first
    if (props.onScroll) {
      props.onScroll(event);
    }
    
    // Schedule scroll end detection (will execute after scroll stops)
    requestAnimationFrame(() => {
      onScrollEnd();
    });
    
    // Don't paginate if already loading or refreshing
    if (isLoadingMore || refreshing) {
      return;
    }
    
    // Calculate distance from bottom
    const distanceFromEnd = contentSize.height - (contentOffset.y + layoutMeasurement.height);
    
    // Trigger when 2 screen heights from end
    const threshold = layoutMeasurement.height * 2;
    
    // Need enough content to make scrolling meaningful
    const hasEnoughContent = contentSize.height > layoutMeasurement.height * 3;
    
    // Prevent triggering too soon after last trigger (1 screen height)
    const hasScrolledEnough = contentOffset.y > (lastTriggerScrollY.current + layoutMeasurement.height);
    
    if (hasEnoughContent && 
        distanceFromEnd <= threshold && 
        hasScrolledEnough) {
      
      // Update trigger position in next frame to avoid worklet warnings
      requestAnimationFrame(() => {
        lastTriggerScrollY.current = contentOffset.y;
      });
      
      handleLoadMore();
    }
  }, [handleLoadMore, props, isLoadingMore, refreshing, onScrollStart, onScrollEnd]);

  // CRITICAL: Preload videos 2-3 items ahead as they become viewable
  // Run on next tick to prevent blocking UI
  const handleViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    if (!viewableItems || viewableItems.length === 0) return;
    
    // Defer to next frame to prevent blocking scroll
    requestAnimationFrame(() => {
      try {
        const videosToPreload: Array<{videoId: string, videoUrl: string}> = [];
        const activeVideoIds: string[] = [];

        // Get all viewable items indices
        const viewableIndices = viewableItems.map((item: any) => item.index).filter((i: number) => i != null);
        if (viewableIndices.length === 0) return;
        
        const minIndex = Math.min(...viewableIndices);
        const maxIndex = Math.max(...viewableIndices);

        // Preload 2 items ahead (reduced from 3 for better performance)
        for (let i = maxIndex + 1; i <= maxIndex + 2; i++) {
          if (i < feedData.length) {
            const item = feedData[i];
            
            // Only preload if item has video
            if (item?.videos && item.videos.length > 0) {
              const videoId = `${item.id}-${item.feed_type}`;
              videosToPreload.push({
                videoId,
                videoUrl: item.videos[0],
              });
            }

            // Check for repost videos
            if (item?.feed_obj?.videos && item.feed_obj.videos.length > 0) {
              const videoId = `${item.feed_obj.id || item.feed_obj_id}-repost-${item.feed_obj_type}`;
              videosToPreload.push({
                videoId,
                videoUrl: item.feed_obj.videos[0],
              });
            }
          }
        }

        // Track active video IDs (in viewport or close)
        for (let i = Math.max(0, minIndex - 2); i <= Math.min(feedData.length - 1, maxIndex + 2); i++) {
          const item = feedData[i];
          
          if (item?.videos && item.videos.length > 0) {
            activeVideoIds.push(`${item.id}-${item.feed_type}`);
          }

          if (item?.feed_obj?.videos && item.feed_obj.videos.length > 0) {
            activeVideoIds.push(`${item.feed_obj.id || item.feed_obj_id}-repost-${item.feed_obj_type}`);
          }
        }

        // Preload videos if any - run async
        if (videosToPreload.length > 0) {
          setTimeout(() => {
            try {
              preloadVideos(videosToPreload);
              
              if (__DEV__) {
                console.log(`[Feed] Preloading ${videosToPreload.length} videos ahead`);
              }
            } catch (error) {
              console.error('[Feed] Preload error:', error);
            }
          }, 100); // Small delay to not block scroll
        }

        // Fixed pool of 3 players automatically recycles - no manual cleanup needed

        // Store for reference
        viewableItemsRef.current = videosToPreload;
      } catch (error) {
        console.error('[Feed] ViewableItems error:', error);
      }
    });
  }, [feedData, preloadVideos]);

  // Viewability config for onViewableItemsChanged
  // Optimized to prevent too frequent callbacks
  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50, // Item is viewable when 50% visible
    minimumViewTime: 300, // Must be visible for 300ms (increased from 100ms)
    waitForInteraction: false,
  }).current;

  // Memoized values for performance optimization
  
  const colorProps = useMemo(() => ({
    backgroundColor: Colors[colorScheme].backgroundColor,
    textColor: Colors[colorScheme].textColor,
    redColor: Colors[colorScheme].redColor
  }), [colorScheme]);

  const refreshControlProps = useMemo(() => ({
    refreshing,
    onRefresh: handleRefresh,
    tintColor: colorScheme === "light" ? "#C30010" : Colors[colorScheme].redColor,
    colors: colorScheme === "light" 
      ? ["#C30010", "#8B0000"] 
      : [Colors[colorScheme].redColor, Colors[colorScheme].textColor],
    progressBackgroundColor: colorScheme === "dark" ? "#333333" : "#F8F8F8",
    titleColor: Colors[colorScheme].textColor,
    progressViewOffset: Platform.OS === "android" ? 40 : undefined
  }), [refreshing, handleRefresh, colorScheme]);

  // Animation hook for deletion
  const {
    deletingItems,
    markForDeletion,
    onAnimationComplete,
    isItemDeleting,
  } = useAnimatedDelete();

  // Open WarningBottomSheet when component mounts to demonstrate usage

  const scrollToTopAndRefresh = useCallback(() => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    setTimeout(() => {
      handleRefresh();
    }, 300); // Small delay to let scroll animation finish
  }, [handleRefresh]);

  // Memoized translation objects for better performance
  const reportingOptions = useMemo(() => [
    { label: t("reporting.option_1"), needsDescription: false },
    { label: t("reporting.option_2"), needsDescription: false },
    { label: t("reporting.option_3"), needsDescription: false },
    { label: t("reporting.option_4"), needsDescription: false },
    { label: t("reporting.option_5"), needsDescription: false },
    { label: t("reporting.option_6"), needsDescription: false },
    { label: t("reporting.option_7"), needsDescription: true }, // Only this one requires text input
  ], [t]);

  const handleSave = () => console.log("Save pressed");
  const handleShare = (item: any) => {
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
  const handleReport = (item: any) => {
    closeFeedOptions();
    openReport({
      heading: t("reporting.confirm"),
      items: reportingOptions,
      publication: {
        id: item.id,
        feed_type: item.feed_type,
      },
    });
  };
  const handleDelete = (item: any) => {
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

        // Refresh the feed after successful deletion
        dispatch(refreshMixedFeedsThunk());
      } catch (error) {
        // TODO: Show error message to user
        // If deletion fails, refresh to show the item again
        dispatch(refreshMixedFeedsThunk());
      }
    }, 1200); // Same delay as saved-publications animation
  };

  useFocusEffect(
    useCallback(() => {
      setScrollToTopAndRefresh(scrollToTopAndRefresh);

      // Only fetch data if no data exists and not currently loading
      const hasNoData = !mixedFeeds || !mixedFeeds.results || mixedFeeds.results.length === 0;
      const isCurrentlyLoading = isLoadingMore || refreshing;
      
      if (hasNoData && !isCurrentlyLoading) {
        // Reset pagination tracking when loading fresh data
        lastTriggerScrollY.current = 0;
        lastRequestTimeRef.current = 0;
        
        if (__DEV__) {
          console.log('🎯 FOCUS: Loading fresh data');
        }
        
        dispatch(getMe());
        dispatch(getMixedFeedsThunk(null));
      }

      // Cleanup: Pause videos but keep players alive when leaving
      return () => {
        setActiveVideoId(null);
      };
    }, [scrollToTopAndRefresh, setScrollToTopAndRefresh, isLoadingMore, refreshing, mixedFeeds, dispatch, setActiveVideoId]),
  );

  const onLikes = useCallback((item: any) => {
    // Only open likes bottom sheet if there are actual likes
    const likesCount = item?.likes?.count || 0;
    
    if (likesCount > 0) {
      dispatch(
        getLikesThunk({
          id: item.id,
          type: item.feed_type,
        }),
      );
      openLikes({ post: item, users: [] });
    } else {
      // If no likes, trigger like action instead
      const feedObjectType = item.feed_type === obj.REPOST ? obj.REPOST : obj.POST;
      updateLikes({
        obj: feedObjectType,
        isLiked: item?.likes?.is_liked || false, // Pass current state, not toggled
        itemId: item.id,
        from: "Feed" // Make sure it matches the route name exactly
      });
    }
  }, []); // dispatch, openLikes, updateLikes are stable

  const onComment = useCallback((item: any) => {
    dispatch(setPostId(item.id));
    dispatch(setFeedTypeObj(item.feed_type));
    dispatch(setCleanComments());
    if (item.feed_type === obj.REPOST) {
      dispatch(
        getRepostPostCommentsThunk({
          id: item.id,
          url: null,
        }),
      );
    } else {
      dispatch(
        getCommentsThunk({
          id: item.id,
          url: null,
        }),
      );
    }
    openComments({ post: item, comments: [] });
  }, []); // dispatch and openComments are stable

  const onUpVote = useCallback((item: any) => {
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
          setUpdateMixedFeedQuestionVote({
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
          setUpdateMixedFeedQuestionVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Upvote failed:', error);
      });
    }
  }, [user?.id]); // dispatch is stable

  const onDownvote = useCallback((item: any) => {
    const userId = user.id;
    const isCurrentlyUpvoted = item.rating.up.includes(userId);
    const isCurrentlyDownvoted = item.rating.down.includes(userId);


    if (isCurrentlyDownvoted) {
      // Case: Already downvoted → Remove downvote
      const requestData = {
        action: actions.UN_RATE_ACTION,
        rate: RATE.DOWN,
        obj: obj.QUESTION,
        id: item.id,
      };
      
      postQuestionReact(requestData).then((res) => {
        dispatch(
          setUpdateMixedFeedQuestionVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Downvote removal failed:', error);
        console.error('Request was:', requestData);
        console.error('Error details:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          url: error.config?.url,
          method: error.config?.method
        });
      });
    } else {
      // Case: Not downvoted (could be upvoted or neutral) → Add downvote
      // The API will handle removing upvote if it exists
      const requestData = {
        action: actions.RATE_ACTION,
        rate: RATE.DOWN,
        obj: obj.QUESTION,
        id: item.id,
      };
      postQuestionReact(requestData).then((res) => {
        dispatch(
          setUpdateMixedFeedQuestionVote({
            id: item.id,
            rating: res.data.rating,
          }),
        );
      }).catch((error) => {
        console.error('Downvote failed:', error);
        console.error('Request was:', requestData);
        console.error('Error details:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          url: error.config?.url,
          method: error.config?.method
        });
      });
    }
  }, [user?.id]); // dispatch is stable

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
  const onGetAnswer = (id: number) => {
    getAnswerById({
      id: id,
      url: null,
    }).then((res) => {
      // setAnswerList(res.data.results);
      dispatch(setAnswers(res.data));
    });
  };
  const onQuestionSavedPress = useCallback((
    id: any,
    feedType: any,
    isSaved: any,
    savedId: any,
  ) => {
    saved({
      id: id,
      feedType: feedType,
      isSaved: isSaved,
      savedId: savedId,
    });
  }, []); // saved is stable from hook

  const handleEditRepost = useCallback((item: any) => {
    openRepost({ post: item, type: "edit" });
    closeFeedOptions();
  }, []); // Context functions are stable

  const onConfLike = useCallback((isLiked: boolean, id: number) => {
    updateLikes({
      obj: obj.CONF,
      isLiked: !isLiked,
      itemId: id,
      from: "feed",
    });
  }, []); // updateLikes is stable

  const onConfSave = useCallback((
    id: number,
    feedType: string,
    isSaved: boolean,
    savedId: number,
  ) => {
    saved({
      id: id,
      feedType: feedType,
      isSaved: isSaved,
      savedId: savedId,
    });
  }, []); // saved is stable

  const onPostSavedPress = useCallback((
    id: number,
    feedType: string,
    isSaved: boolean,
    savedId: number,
  ) => {
    saved({
      id: id,
      feedType: feedType,
      isSaved: isSaved,
      savedId: savedId,
    });
  }, []); // saved is stable

  // Memoized callbacks for better performance
  const handleQuestionAnswers = useCallback((item: any) => {
    onGetAnswer(item.id);
    openAnswers({
      answers: answerList,
      id: item.id,
      onAnswerOptionsPress: (answerId: string) =>
        openFeedOptions({
          buttonGroups: [
            [
              {
                icon: (
                  <IonShareOutline
                    color={Colors[colorScheme].textColor}
                  />
                ),
                label: t("answer_icons.share"),
                onPress: () => console.log("Share answer", answerId),
              },
            ],
            [
              {
                icon: (
                  <ReportIcon
                    color={Colors[colorScheme].redColor}
                  />
                ),
                label: t("answer_icons.report"),
                onPress: () => console.log("Report answer", answerId),
                labelColor: Colors[colorScheme].redColor,
              },
              {
                icon: (
                  <DeleteOutlinedIcon
                    color={Colors[colorScheme].redColor}
                  />
                ),
                label: t("answer_icons.delete"),
                onPress: () => console.log("Delete answer", answerId),
                labelColor: Colors[colorScheme].redColor,
              },
            ],
          ],
        }),
    });
  }, [colorScheme, answerList]); // Only colorScheme and answerList change

  const handleQuestionOptions = useCallback((item: any) => {
    const isMyPublication = item?.created_by?.id === user?.id;
    const firstGroup = [];

    if (isMyPublication) {
      firstGroup.push({
        icon: <EditIcon color={Colors[colorScheme].textColor} />,
        label: t("edit.edit"),
        onPress: () => handleQuestionEdit(item.id),
      });
    }

    firstGroup.push({
      icon: <IonShareOutline color={Colors[colorScheme].textColor} />,
      label: t("share"),
      onPress: () => handleShare(item),
    });

    const secondGroup = [];

    if (!isMyPublication) {
      secondGroup.push({
        icon: <ReportIcon color={Colors[colorScheme].redColor} />,
        label: t("answer_actions.report"),
        onPress: () => handleReport(item),
        labelColor: Colors[colorScheme].redColor,
      });
    }

    if (isMyPublication) {
      secondGroup.push({
        icon: <DeleteOutlinedIcon color={Colors[colorScheme].redColor} />,
        label: t("answer_actions.delete"),
        onPress: () => handleDelete(item),
        labelColor: Colors[colorScheme].redColor,
      });
    }

    openFeedOptions({
      buttonGroups: [firstGroup, secondGroup],
    });
  }, [user?.id, colorScheme]); // Only user.id and colorScheme change

  const handleConfOptions = useCallback((item: any) => {
    const isMyPublication = item?.created_by?.id === user?.id;
    const firstGroup = [
      {
        icon: <IonShareOutline color={Colors[colorScheme].textColor} />,
        label: t("share"),
        onPress: () => handleShare(item),
      },
    ];

    const secondGroup = [];

    if (!isMyPublication) {
      secondGroup.push({
        icon: <ReportIcon color={Colors[colorScheme].redColor} />,
        label: t("answer_actions.report"),
        onPress: () => handleReport(item),
        labelColor: Colors[colorScheme].redColor,
      });
    }

    if (isMyPublication) {
      secondGroup.push({
        icon: <DeleteOutlinedIcon color={Colors[colorScheme].redColor} />,
        label: t("answer_actions.delete"),
        onPress: () => handleDelete(item),
        labelColor: Colors[colorScheme].redColor,
      });
    }

    openFeedOptions({
      buttonGroups: [firstGroup, secondGroup],
    });
  }, [user?.id, colorScheme]); // Only user.id and colorScheme change

  const handlePostOptions = useCallback((item: any) => {
    const isMyPublication = item?.created_by?.id === user?.id;
    const firstGroup = [];

    if (isMyPublication) {
      firstGroup.push({
        icon: <EditIcon color={Colors[colorScheme].textColor} />,
        label: t("edit.edit"),
        onPress: () => {
          item.feed_type === "post"
            ? handlePostEdit(item.id)
            : handleEditRepost(item);
        },
      });
    }

    firstGroup.push({
      icon: <IonShareOutline color={Colors[colorScheme].textColor} />,
      label: t("share"),
      onPress: () => handleShare(item),
    });

    const secondGroup = [];

    if (!isMyPublication) {
      secondGroup.push({
        icon: <ReportIcon color={Colors[colorScheme].redColor} />,
        label: t("answer_actions.report"),
        onPress: () => handleReport(item),
        labelColor: Colors[colorScheme].redColor,
      });
    }

    if (isMyPublication) {
      secondGroup.push({
        icon: <DeleteOutlinedIcon color={Colors[colorScheme].redColor} />,
        label: t("answer_actions.delete"),
        onPress: () => handleDelete(item),
        labelColor: Colors[colorScheme].redColor,
      });
    }

    openFeedOptions({
      buttonGroups: [firstGroup, secondGroup],
    });
  }, [user?.id, colorScheme]); // Only user.id and colorScheme change

  // Memoized render item to prevent unnecessary re-renders with custom comparison
  const renderFeedItem = useCallback(({ item }: { item: any }) => {
    const itemId = item.id.toString();
    const isDeleting = isItemDeleting(itemId);

    if (item.feed_type === obj.QUESTION) {
      return (
        <AnimatedDeleteWrapper
          isDeleted={isDeleting}
          onAnimationComplete={() => onAnimationComplete(itemId)}
        >
          <Question
            onAnswersPress={() => handleQuestionAnswers(item)}
            onOptionsPress={() => handleQuestionOptions(item)}
            onRepostPress={() => openRepost({ post: item })}
            avatar_url={item.created_by.avatar}
            creator={`${item.created_by.first_name} ${item.created_by.last_name}`}
            created_by={item.created_by}
            title={item.title}
            created_at={item.created_date}
            description={item.content}
            detailed_markdown={item.detailed_markdown}
            media={item.images}
            answersCount={item.answers_count}
            downvotesCount={item?.rating?.down?.length}
            upvotesCount={item?.rating?.up?.length}
            isUpvoted={item?.rating?.up?.includes(user?.id)}
            isDownvoted={item?.rating?.down?.includes(user?.id)}
            onDownvote={() => onDownvote(item)}
            onDownvotesPress={() => console.log("Downvotes")}
            onUpvote={() => onUpVote(item)}
            onUpvotesPress={() => console.log("Upvotes")}
            repostsCount={item.reposts_count}
            feedType={item.feed_type}
            id={item.id}
            isSaved={item.is_saved.saved}
            savedId={item.is_saved.id}
            onSavedPress={onQuestionSavedPress}
            isScrolling={isScrollingShared}
          />
        </AnimatedDeleteWrapper>
      );
    } else if (item.feed_type === obj.CONF) {
      return (
        <AnimatedDeleteWrapper
          isDeleted={isDeleting}
          onAnimationComplete={() => onAnimationComplete(itemId)}
        >
          <Conf
            id={item.id}
            created_at={item.created_date}
            content={item.content}
            detailed_markdown={item.detailed_markdown}
            likesCount={item?.likes?.count}
            commentsCount={item.comments_count}
            repostsCount={item.reposts_count}
            isLiked={item?.likes?.is_liked}
            feedType={item.feed_type}
            isSaved={item.is_saved.saved}
            savedId={item.is_saved.id}
            openFrom="feed"
            onSave={onConfSave}
            onRepostPress={() => openRepost({ post: item })}
            onCommentsPress={() => onComment(item)}
            onOptionsPress={() => handleConfOptions(item)}
            isScrolling={isScrollingShared}
          />
        </AnimatedDeleteWrapper>
      );
    } else {
      return (
        <AnimatedDeleteWrapper
          isDeleted={isDeleting}
          onAnimationComplete={() => onAnimationComplete(itemId)}
        >
          <Post
            avatar_url={item.created_by.avatar}
            creator={`${item.created_by.first_name} ${item.created_by.last_name}`}
            created_by={item.created_by}
            created_at={item.created_date}
            commentsCount={item.comments_count}
            repostsCount={item.reposts_count}
            likesCount={item?.likes?.count}
            isLiked={item?.likes?.is_liked}
            content={item.content}
            detailed_markdown={item.detailed_markdown}
            media={item.images}
            videos={item.videos}
            feedType={item.feed_type}
            id={item.id}
            isSaved={item.is_saved.saved}
            savedId={item.is_saved.id}
            reposted_post={item.feed_type === obj.REPOST}
            onOptionsPress={() => handlePostOptions(item)}
            onLikesPress={() => onLikes(item)}
            onSave={() => onPostSavedPress(item.id, item.feed_type, item.is_saved.saved, item.is_saved.id)}
            onCommentsPress={() => onComment(item)}
            onRepostPress={() => openRepost({ post: item })}
            feed_obj_type={item.feed_obj_type}
            feed_obj_id={item.feed_obj_id}
            feed_obj={item.feed_obj}
            isScrolling={isScrollingShared}
          />
        </AnimatedDeleteWrapper>
      );
    }
  }, [
    isItemDeleting,
    onAnimationComplete,
    handleQuestionAnswers,
    handleQuestionOptions,
    handleConfOptions,
    handlePostOptions,
    openRepost,
    onDownvote,
    onUpVote,
    onQuestionSavedPress,
    onConfSave,
    onComment,
    onPostSavedPress,
    onLikes,
    user?.id,
    obj.REPOST,
    isScrollingShared,
  ]);

  // Optimized key extractor - simpler and faster
  const keyExtractor = useCallback((item: any, index: number) => {
    // Use just the ID - no need for duplicate detection in production
    return `${item.feed_type}-${item.id}`;
  }, []);

  // Optimized footer component - removed unnecessary complexity
  const renderFooter = useCallback(() => {
    if (isLoadingMore) {
      return (
        <View style={{ 
          padding: 20, 
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <ActivityIndicator 
            size="small" 
            color={colorProps.textColor} 
          />
        </View>
      );
    }
    
    // Small spacer when there's more data but not loading
    return <View style={{ height: 20 }} />;
  }, [isLoadingMore, colorProps.textColor]);

  return (
    <DrawerScreenWrapper>
      <View
        style={{
          flex: 1,
          paddingBottom: 16,
          backgroundColor: colorProps.backgroundColor,
        }}
      >
        <FlashList
          ref={flatListRef}
          data={feedData}
          renderItem={renderFeedItem}
          keyExtractor={keyExtractor}
          ListFooterComponent={renderFooter}
          contentContainerStyle={{ paddingVertical: Platform.OS === "ios" ? 5 : 60 }}
          ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          // Viewability tracking for preloading
          onViewableItemsChanged={handleViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          // Prevent unnecessary re-renders
          extraData={feedData.length}
          // CRITICAL: Fix black screens during fast scrolling with video content
          // 
          // 1. drawDistance: SIGNIFICANTLY increased buffer (default ~250px)
          //    3000px = ~4-5 screens of content pre-rendered in each direction
          //    Essential for video content to prevent black boxes during fast scroll
          //    Higher values trade memory for smooth scrolling experience
          drawDistance={2500}
          // 
          // 2. overrideProps: Internal FlashList props override for aggressive buffering
          //    - bufferSize: Controls render buffer multiplier (default 5-10)
          //    - initialDrawBatchSize: Number of items to render initially (default 2)
          //    We increase both to keep more items rendered and prevent recycling
          overrideProps={{
            bufferSize: 10,  // Render 20x the viewport size in buffer
            initialDrawBatchSize: 5,  // Start with 10 items instead of 2
          }}
          // 
          // 3. maxItemsInRecyclePool: Keep unlimited items cached when off-screen
          //    Prevents aggressive unmounting of video components
          //    Items stay in memory (paused) rather than being destroyed
          maxItemsInRecyclePool={Number.MAX_SAFE_INTEGER}
          refreshControl={
            <RefreshControl
              {...refreshControlProps}
            />
          }
        />
      </View>
    </DrawerScreenWrapper>
  );
}

export default WithScrollTracking(FeedScreen);
