import BurgerIcon from "@/assets/svg/burger";
import DeleteOutlinedIcon from "@/assets/svg/delete_outlined";
import EditIcon from "@/assets/svg/edit-icon";
import Information from "@/assets/svg/information";
import IonShareOutline from "@/assets/svg/ion_share_outline";
import NoPostIcon from "@/assets/svg/no-post-icon";
import PostEditIcon from "@/assets/svg/post-edit-icon";
import QuestionIcon from "@/assets/svg/question-icon";
import ReportIcon from "@/assets/svg/report";
import RepostIcon from "@/assets/svg/repost";
import { Button } from "@/components/button";
import Post from "@/components/Post";
import Question from "@/components/question";
import { Colors } from "@/constants/Colors";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import {
  getMe,
  getMyPostProfileThunk,
  getMyProfile,
  getMyQuestionProfileThunk,
  getMyRepostProfileThunk,
  getMyUnionProfileThunk,
} from "@/redux/slices/ProfileSlice/asyncthunk";
import {
  selectMyInfo,
  selectMyProfilePosts,
  selectMyProfileQuestions,
  selectMyProfileReposts,
  selectUser,
  setCleanAllProfileData,
  setCleanMyProfilePosts,
  setCleanMyProfileUnions,
  setUpdateMyProfileQuestionVote,
} from "@/redux/slices/ProfileSlice/ProfileSlice";
import { clearAllSecureData } from "@/utils/secureStoreUtil";
import { FlashList } from "@shopify/flash-list";
import { useFocusEffect, useNavigation, useRouter } from "expo-router";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  BackHandler,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSelector } from "react-redux";

import {
  useAnswersBottomSheetContext,
  useCommentsBottomSheetContext,
  useFeedOptionsBottomSheetContext,
  useFriendsBottomSheetContext,
  useInformationBottomSheetContext,
  useLikesBottomSheetContext,
  useReportBottomSheetContext,
  useRepostBottomSheetContext,
} from "@/app/_layout";
import {
  deletePost,
  deleteQuestion,
  deleteRepost,
  getAnswerById,
  postQuestionReact,
} from "@/axios/services/feedService";
import AnimatedDeleteWrapper from "@/components/AnimatedDeleteWrapper";
import {
  ProfileTabPostSkeleton,
  ProfileTabQuestionSkeleton,
  ProfileTabRepostSkeleton,
} from "@/components/skeleton/profile-tabs-skeleton";
import { actions, obj, RATE } from "@/constants/feed/actions";
import { useAnimatedDelete } from "@/hooks/useAnimatedDelete";
import { useCrypto } from "@/hooks/useCripto";
import { useSaved } from "@/hooks/useSaved";
import {
  getCommentsThunk,
  getLikesThunk,
  getRepostPostCommentsThunk,
} from "@/redux/slices/feedSlice/asyncthunk";
import {
  selectAnswers,
  setAnswers,
  setCleanComments,
  setCleanFeed,
  setFeedTypeObj,
  setPostId,
} from "@/redux/slices/feedSlice/FeedSlice";
import { getProcessedImageUri } from "@/utils/imageUtils/imageUriProcessor";
import { SmartImageUtil } from "@/utils/imageUtils/smartImageUtil";
import { shareLink } from "@/utils/share/shareLink";

export default function ProfileIndex() {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const dispatch = useAppDispatch();
  const myInfo = useSelector(selectMyInfo); // Basic profile data from Redux

  // Local state for complete profile data (including secondary photos)
  const [completeProfileData, setCompleteProfileData] = useState<any>(null);

  // Use complete profile data if available, otherwise fall back to basic myInfo
  const profileInfo = completeProfileData || myInfo;

  // Use Redux state directly instead of local state to ensure save action updates are reflected
  // The Redux state is properly updated by the save actions in useSaved hook

  // selectProfileInfo is now for current user's complete profile data
  // selectOtherUserProfileInfo is for other users' profile data
  // This ensures complete independence between user profiles
  const colorScheme = useColorScheme() ?? "dark";

  // Scroll direction setter is not available in profile stack
  const setScrollDirection = () => {};

  // Video context no longer needed for viewability - VisibilitySensor handles it

  const { openFeedOptions, closeFeedOptions } =
    useFeedOptionsBottomSheetContext();
  const { openLikes } = useLikesBottomSheetContext();
  const { openComments } = useCommentsBottomSheetContext();
  const { openAnswers } = useAnswersBottomSheetContext();
  const { openRepost, closeRepost } = useRepostBottomSheetContext();
  const { openReport, closeReport } = useReportBottomSheetContext();
  const answerList = useAppSelector(selectAnswers);
  const profilePosts = useAppSelector(selectMyProfilePosts);
  const profileReposts = useAppSelector(selectMyProfileReposts);
  const user = useAppSelector(selectUser);
  const { saved } = useSaved();
  const { encryptData } = useCrypto();

  // Animation hook for deletion
  const {
    deletingItems,
    markForDeletion,
    onAnimationComplete,
    isItemDeleting,
  } = useAnimatedDelete();
  const profileQuestions = useAppSelector(selectMyProfileQuestions);
  // Using profileInfo.friend_list instead of profileUnions for now
  const [refreshing, setRefreshing] = useState(false);
  const { openInformation, closeInformation } =
    useInformationBottomSheetContext();
  const { openFriends, closeFriends } = useFriendsBottomSheetContext();
  const [selectedTab, setSelectedTab] = useState<
    "posts" | "questions" | "reposts"
  >("posts");
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lastLoadTime, setLastLoadTime] = useState(0); // Throttling mechanism
  const hasReachedEnd = useRef(false); // Track if we've reached the end
  const [isNavigating, setIsNavigating] = useState(false); // Prevent double navigation

  // Cache tracking: track which tabs have been loaded
  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(new Set());

  // Function to clear all cache
  const clearAllCache = useCallback(() => {
    setLoadedTabs(new Set());
    dispatch(setCleanMyProfilePosts());
  }, [dispatch]);

  // CRITICAL: Clear other user's profile data when entering own profile
  // This prevents showing other user's publications in your own profile
  useFocusEffect(
    useCallback(() => {
      // Clear other user's profile data to prevent data contamination
      dispatch(setCleanAllProfileData());
    }, [dispatch]),
  );

  // Disable Android back button on this screen
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        // Return true to prevent default back action
        return true;
      };

      // Add event listener
      const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);

      // Cleanup function
      return () => backHandler.remove();
    }, [])
  );

  // Refresh profile data when screen comes back into focus (for avatar updates)
  useFocusEffect(
    useCallback(() => {
      // Only refresh if we already have profile info (avoid initial load conflicts)
      if (myInfo?.id) {
        dispatch(getMe());
        dispatch(getMyProfile(myInfo.id)).then((profileResult) => {
          if (profileResult.payload) {
            setCompleteProfileData(profileResult.payload);
          }
        });
      }
    }, [dispatch, myInfo?.id]),
  );

  const navigation = useNavigation();

  // No need to sync to local state anymore - using Redux state directly

  const handleLogout = async () => {
    await clearAllSecureData();
    dispatch(setCleanFeed());
    router.replace("/(registration)");
  };

  const handleNavigateToSettings = async () => {
    // Prevent double navigation
    if (isNavigating) {
      return;
    }
    
    setIsNavigating(true);
    //@ts-ignore
    router.push("/(settings)");
    
    // Reset after a delay to allow navigation to complete
    setTimeout(() => {
      setIsNavigating(false);
    }, 1000);
  };

  const onLikes = (item: any) => {
    dispatch(
      getLikesThunk({
        id: item.id,
        type: item.feed_type,
      }),
    );
    openLikes({ post: item, users: [], disableOwnProfileNavigation: true });
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: profileInfo?.username || myInfo?.username || "",
      headerRight: () => (
        <TouchableOpacity
          onPress={handleNavigateToSettings}
          disabled={isNavigating}
          style={{ paddingHorizontal: 8, opacity: isNavigating ? 0.5 : 1 }}
        >
          <BurgerIcon color={Colors[colorScheme].textColor} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, profileInfo?.username, myInfo?.username, colorScheme, isNavigating]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);

    // Clear the cache for current tab and force refresh
    setLoadedTabs((prev) => {
      const newSet = new Set(prev);
      newSet.delete(selectedTab);
      return newSet;
    });

    // Refresh with limit/offset
    const limit = 10;
    const offset = 0;

    const refreshPromise =
      selectedTab === "posts"
        ? dispatch(
            getMyPostProfileThunk({
              id: profileInfo?.id || myInfo?.id,
              url: null,
              limit,
              offset,
            }),
          )
        : selectedTab === "questions"
          ? dispatch(
              getMyQuestionProfileThunk({
                id: profileInfo?.id || myInfo?.id,
                url: null,
                limit,
                offset,
              }),
            )
          : dispatch(
              getMyRepostProfileThunk({
                id: profileInfo?.id || myInfo?.id,
                url: null,
                limit,
                offset,
              }),
            );

    await Promise.all([refreshPromise, dispatch(getMe())]);

    // Redux state will be automatically updated by the thunk

    // Mark as loaded again
    setLoadedTabs((prev) => {
      const newSet = new Set(prev);
      newSet.add(selectedTab);
      return newSet;
    });

    setRefreshing(false);
  }, [dispatch, selectedTab, profileInfo?.id, myInfo?.id]);

  // Memoized handlers for FeedOptionsBottomSheet actions - optimized like feed implementation
  const handleShare = useCallback(
    (item: any) => {
      if (item?.feed_type && item?.id) {
        const encryptedId = encryptData(item.id);
        if (encryptedId) {
          shareLink({
            type: item.feed_type,
            id: encryptedId,
          });
        }
      }
    },
    [encryptData],
  );

  const handleReport = useCallback(
    (item: any) => {
      closeFeedOptions();
      openReport({
        heading: t("reporting.confirm"),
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
      });
    },
    [closeFeedOptions, openReport, t],
  );

  const handleDelete = useCallback(
    (item: any) => {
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

          // Refresh the profile data after successful deletion
          onRefresh();
        } catch (error) {
          // Handle error
        }
      }, 600); // 600ms delay to allow animation to play
    },
    [closeFeedOptions, markForDeletion, onRefresh],
  );

  // Edit handlers for different publication types
  const handlePostEdit = useCallback(
    (id: number) => {
      closeFeedOptions();
      router.push({
        pathname: "/edit_post",
        params: { postId: id },
      });
    },
    [closeFeedOptions, router],
  );

  const handleQuestionEdit = useCallback(
    (id: number) => {
      closeFeedOptions();
      router.push({
        pathname: "/edit_question",
        params: { questionId: id },
      });
    },
    [closeFeedOptions, router],
  );

  const handleEditRepost = useCallback(
    (item: any) => {
      closeFeedOptions();
      openRepost({ post: item, type: "edit", from: "myProfile" });
    },
    [closeFeedOptions, openRepost],
  );

  // Memoized handlers for Post component actions - following feed optimization pattern
  const handlePostOptions = useCallback(
    (item: any) => {
      // Check if current user is the creator of the publication
      const isMyPublication = item?.created_by?.id === user?.id;

      // Build button groups conditionally
      const firstGroup = [];

      // Add edit button for own publications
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

      // Only add report button if it's NOT the user's own publication
      if (!isMyPublication) {
        secondGroup.push({
          icon: <ReportIcon color={Colors[colorScheme].redColor} />,
          label: t("answer_icons.report"),
          onPress: () => handleReport(item),
          labelColor: Colors[colorScheme].redColor,
        });
      }

      // Only add delete button if it's the user's own publication
      if (isMyPublication) {
        secondGroup.push({
          icon: <DeleteOutlinedIcon color={Colors[colorScheme].redColor} />,
          label: t("answer_icons.delete"),
          onPress: () => handleDelete(item),
          labelColor: Colors[colorScheme].redColor,
        });
      }

      closeFeedOptions();
      openFeedOptions({
        buttonGroups: [firstGroup, secondGroup],
      });
    },
    [
      user?.id,
      Colors,
      colorScheme,
      t,
      handleShare,
      handleReport,
      handleDelete,
      handlePostEdit,
      handleEditRepost,
      closeFeedOptions,
      openFeedOptions,
    ],
  );

  const handleQuestionOptions = useCallback(
    (item: any) => {
      // Check if current user is the creator of the publication
      const isMyPublication = item?.created_by?.id === user?.id;

      // Build button groups conditionally
      const firstGroup = [];

      // Add edit button for own publications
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

      // Only add report button if it's NOT the user's own publication
      if (!isMyPublication) {
        secondGroup.push({
          icon: <ReportIcon color={Colors[colorScheme].redColor} />,
          label: t("answer_icons.report"),
          onPress: () => handleReport(item),
          labelColor: Colors[colorScheme].redColor,
        });
      }

      // Only add delete button if it's the user's own publication
      if (isMyPublication) {
        secondGroup.push({
          icon: <DeleteOutlinedIcon color={Colors[colorScheme].redColor} />,
          label: t("answer_icons.delete"),
          onPress: () => handleDelete(item),
          labelColor: Colors[colorScheme].redColor,
        });
      }

      closeFeedOptions();
      openFeedOptions({
        buttonGroups: [firstGroup, secondGroup],
      });
    },
    [
      user?.id,
      Colors,
      colorScheme,
      t,
      handleShare,
      handleReport,
      handleDelete,
      handleQuestionEdit,
      closeFeedOptions,
      openFeedOptions,
    ],
  );

  const handleRepostPress = useCallback(
    (item: any) => {
      openRepost({ post: item });
    },
    [openRepost],
  );

  const handleLikesPress = useCallback((item: any) => {
    onLikes(item);
  }, []);

  const handleCommentsPress = useCallback((item: any) => {
    onComment(item);
  }, []);

  const handleAnswersPress = useCallback(
    (item: any) => {
      onGetAnswer(item?.id);
      openAnswers({
        answers: answerList,
        id: item?.id,
        disableOwnProfileNavigation: true,
      });
    },
    [answerList],
  );

  const handleUpvotesPress = useCallback(() => {
  }, []);

  const handleDownvotesPress = useCallback(() => {
  }, []);

  const handleUpvote = useCallback((item: any) => {
    onUpVote(item);
  }, []);

  const handleDownvote = useCallback((item: any) => {
    onDownvote(item);
  }, []);

  // Save handlers for posts and reposts - using useSaved hook for optimistic updates
  const handlePostSave = useCallback(
    (item: any) => {
      saved({
        id: item.id,
        feedType: item.feed_type,
        isSaved: item?.is_saved?.saved,
        savedId: item?.is_saved?.id,
        forceRouteName: "myProfile",
      });
    },
    [saved],
  );

  const handleRepostSave = useCallback(
    (item: any) => {
      saved({
        id: item.id,
        feedType: item.feed_type,
        isSaved: item?.is_saved?.saved,
        savedId: item?.is_saved?.id,
        forceRouteName: "myProfile",
      });
    },
    [saved],
  );

  const onSelectTab = (tab: "posts" | "questions" | "reposts") => {
    setSelectedTab(tab);

    // Only fetch data if this tab hasn't been loaded yet and we have a valid user ID
    if (!loadedTabs.has(tab) && myInfo?.id) {
      // Load data based on tab type with limit/offset
      const limit = 10;
      const offset = 0;

      const loadPromise =
        tab === "posts"
          ? dispatch(
              getMyPostProfileThunk({
                id: myInfo.id,
                url: null,
                limit,
                offset,
              }),
            )
          : tab === "questions"
            ? dispatch(
                getMyQuestionProfileThunk({
                  id: myInfo.id,
                  url: null,
                  limit,
                  offset,
                }),
              )
            : dispatch(
                getMyRepostProfileThunk({
                  id: myInfo.id,
                  url: null,
                  limit,
                  offset,
                }),
              );

      loadPromise.then((result) => {
        // Redux state will be automatically updated by the thunk

        setLoadedTabs((prev) => {
          const newSet = new Set(prev);
          newSet.add(tab);
          return newSet;
        });
      });
    } else {
    }
  };

  const loadMore = useCallback(() => {
    const now = Date.now();

    // Throttling: prevent calls within 2 seconds of last call
    if (now - lastLoadTime < 2000) {
      return;
    }

    // Early exit conditions
    if (isLoadingMore) {
      return;
    }

    if (!profileInfo?.id) {
      return;
    }

    // Get current data for selected tab from Redux state
    const dataSources = {
      posts: profilePosts,
      questions: profileQuestions,
      reposts: profileReposts,
    };

    const currentData = dataSources[selectedTab];
    const nextUrl = currentData?.next;
    const hasResults = currentData?.results?.length > 0;

    // Exit if no next page available or no current data
    if (!nextUrl || !hasResults) {
      return;
    }

    // Update last load time and set loading state
    setLastLoadTime(now);
    setIsLoadingMore(true);

    // Call appropriate thunk with the next URL to trigger pagination logic
    const loadPromise =
      selectedTab === "posts"
        ? dispatch(getMyPostProfileThunk({ id: profileInfo.id, url: nextUrl }))
        : selectedTab === "questions"
          ? dispatch(
              getMyQuestionProfileThunk({ id: profileInfo.id, url: nextUrl }),
            )
          : dispatch(
              getMyRepostProfileThunk({ id: profileInfo.id, url: nextUrl }),
            );

    loadPromise
      .then((result) => {
        // Redux state will be automatically updated by the thunk with merged results
        setIsLoadingMore(false);
      })
      .catch((error) => {
        setIsLoadingMore(false);
      });
  }, [
    selectedTab,
    isLoadingMore,
    lastLoadTime,
    profileInfo?.id,
    profilePosts,
    profileQuestions,
    profileReposts,
    dispatch,
  ]);

  // Add scroll handler similar to WithScrollTracking
  const handleScroll = useCallback(
    (event: any) => {
      const { layoutMeasurement, contentOffset, contentSize } =
        event.nativeEvent;
      const isCloseToBottom =
        layoutMeasurement.height + contentOffset.y >= contentSize.height - 20;

      if (isCloseToBottom && !hasReachedEnd.current) {
        loadMore();
        hasReachedEnd.current = true;
      } else if (!isCloseToBottom) {
        hasReachedEnd.current = false;
      }
    },
    [loadMore],
  );

  const onQuestionSavedPress = (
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
      forceRouteName: "myProfile",
    });
  };
  const onComment = (item: any) => {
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
    openComments({
      post: item,
      comments: [],
      disableOwnProfileNavigation: true,
    });
  };

  const onUpVote = (item: any) => {
    const userId = profileInfo.id;
    const isCurrentlyUpvoted = item.rating.up.includes(userId);
    const isCurrentlyDownvoted = item.rating.down.includes(userId);

    if (isCurrentlyUpvoted) {
      // Case: Already upvoted → Remove upvote
      postQuestionReact({
        action: actions.UN_RATE_ACTION,
        rate: RATE.UP,
        obj: obj.QUESTION,
        id: item.id,
      })
        .then((res) => {
          dispatch(
            setUpdateMyProfileQuestionVote({
              id: item.id,
              rating: res.data.rating,
            }),
          );
        })
        .catch((error) => {
          console.error("Upvote removal failed:", error);
        });
    } else {
      // Case: Not upvoted (could be downvoted or neutral) → Add upvote
      // The API will handle removing downvote if it exists
      postQuestionReact({
        action: actions.RATE_ACTION,
        rate: RATE.UP,
        obj: obj.QUESTION,
        id: item.id,
      })
        .then((res) => {
          dispatch(
            setUpdateMyProfileQuestionVote({
              id: item.id,
              rating: res.data.rating,
            }),
          );
        })
        .catch((error) => {
          console.error("Upvote failed:", error);
        });
    }
  };

  const onDownvote = (item: any) => {
    const userId = profileInfo.id;
    const isCurrentlyUpvoted = item.rating.up.includes(userId);
    const isCurrentlyDownvoted = item.rating.down.includes(userId);

    if (isCurrentlyDownvoted) {
      // Case: Already downvoted → Remove downvote
      postQuestionReact({
        action: actions.UN_RATE_ACTION,
        rate: RATE.DOWN,
        obj: obj.QUESTION,
        id: item.id,
      })
        .then((res) => {
          dispatch(
            setUpdateMyProfileQuestionVote({
              id: item.id,
              rating: res.data.rating,
            }),
          );
        })
        .catch((error) => {
          console.error("Downvote removal failed:", error);
        });
    } else {
      // Case: Not downvoted (could be upvoted or neutral) → Add downvote
      // The API will handle removing upvote if it exists
      postQuestionReact({
        action: actions.RATE_ACTION,
        rate: RATE.DOWN,
        obj: obj.QUESTION,
        id: item.id,
      })
        .then((res) => {
          dispatch(
            setUpdateMyProfileQuestionVote({
              id: item.id,
              rating: res.data.rating,
            }),
          );
        })
        .catch((error) => {
          console.error("Downvote failed:", error);
        });
    }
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

  // Function to get all user media URIs from profile data
  // Helper function to check if avatar is default
  const isDefaultAvatar = useCallback((avatarUrl: string | null | undefined) => {
    if (!avatarUrl) return true;
    return avatarUrl.endsWith('media/default_components/avatar.png');
  }, []);

  const getAllUserMedia = useCallback(() => {
    const allMediaUris = [];
    const allMediaData = [];

    // Try to get avatar data from completeProfileData first, then fallback to profileInfo
    const avatarData = completeProfileData?.avatar || profileInfo?.avatar;

    // Add current profile avatar first
    const avatarUrl =
      avatarData?.current?.url || avatarData?.url || profileInfo?.avatar;
    const avatarId = avatarData?.current?.photo_id || avatarData?.photo_id;

    if (avatarUrl) {
      const processedUri = getProcessedImageUri(avatarUrl) || avatarUrl;
      allMediaUris.push(processedUri);
      allMediaData.push({
        uri: processedUri,
        id: avatarId,
        isMainAvatar: true,
      });
    }

    // Add secondary photos from avatar if available
    const secondaryPhotos = avatarData?.secondary || [];
    if (secondaryPhotos && Array.isArray(secondaryPhotos)) {
      secondaryPhotos.forEach((photo: any, index: number) => {
        if (photo?.url) {
          const processedUri = getProcessedImageUri(photo.url) || photo.url;
          allMediaUris.push(processedUri);
          allMediaData.push({
            uri: processedUri,
            id: photo.photo_id,
            isMainAvatar: false,
          });
        }
      });
    }

    return { uris: allMediaUris, data: allMediaData };
  }, [profileInfo, completeProfileData]);

  // Load profile data only on component mount - avoid navigation interference
  useLayoutEffect(() => {
    // Set header configuration
    navigation.setOptions({
      headerTitle: profileInfo?.username || myInfo?.username || "",
      headerRight: () => (
        <TouchableOpacity 
          onPress={handleNavigateToSettings}
          disabled={isNavigating}
          style={{ paddingHorizontal: 8, opacity: isNavigating ? 0.5 : 1 }}
        >
          <BurgerIcon color={Colors[colorScheme].textColor} />
        </TouchableOpacity>
      ),
    });

    // Clear any contaminated profile data from other users
    dispatch(setCleanMyProfilePosts());
    dispatch(setCleanMyProfileUnions());

    // Reset loaded tabs to ensure fresh loading
    setLoadedTabs(new Set());

    // Always show the nav bar when this screen is focused
    setScrollDirection();

    // Load YOUR profile data (never interfere with other user data)
    dispatch(getMe())
      .then((result) => {
        if (result.payload?.id) {
          const userId = result.payload.id;

          // Get complete profile data including secondary photos
          dispatch(getMyProfile(userId))
            .then((profileResult) => {
              // Store the complete profile data in local state
              if (profileResult.payload) {
                setCompleteProfileData(profileResult.payload);
              }

              // 🔍 COMPREHENSIVE PROFILE DATA LOGGING

              if (profileResult.payload) {
                if (profileResult.payload.avatar?.secondary) {
                  profileResult.payload.avatar.secondary.forEach(
                    (photo: any, index: number) => {},
                  );
                }
              }
            })
            .catch((profileError) => {});

          // Load posts data with limit/offset
          const limit = 10;
          const offset = 0;
          dispatch(
            getMyPostProfileThunk({ id: userId, url: null, limit, offset }),
          ).then((postsResult) => {
            // Redux state will be automatically updated by the thunk
            setLoadedTabs((prev) => {
              const newSet = new Set(prev);
              newSet.add("posts");
              return newSet;
            });
          });
        } else {
        }
      })
      .catch((error) => {});
  }, [navigation, myInfo?.username, colorScheme]); // Add navigation dependencies for route checking

  // Create header component for FlatList
  const renderHeader = () => {
    if (!profileInfo) {
      return (
        <View
          style={{
            padding: 40,
            alignItems: "center",
            backgroundColor: Colors[colorScheme].backgroundColor,
          }}
        >
          <Text
            style={{
              color: Colors[colorScheme].textColor,
              fontSize: 18,
              textAlign: "center",
            }}
          >
            {t("settings.personal.loading")}
          </Text>
        </View>
      );
    }

    return (
      <View style={{ paddingTop: 40 }}>
        {/* User Info Section */}
        <View
          style={{
            width: "100%",
            alignItems: "center",
            gap: 6,
            marginBottom: 10,
          }}
        >
          {isDefaultAvatar(profileInfo?.avatar?.current?.url || profileInfo?.avatar) ? (
            <View style={{ borderRadius: 100, overflow: "hidden" }}>
              <SmartImageUtil
                imgKey={
                  profileInfo?.avatar?.current?.url || profileInfo?.avatar
                }
                borderRadius={10}
                width={140}
                height={140}
                onLoad={() => {}}
                onError={() => {}}
                style={{}}
              />
            </View>
          ) : (
            <Pressable
              onPress={() => {
                const allMediaResult = getAllUserMedia();
                if (allMediaResult.uris.length > 0) {
                  router.push({
                    pathname: "/profile-media-player",
                    params: {
                      uris: JSON.stringify(allMediaResult.uris),
                      avatarData: JSON.stringify(allMediaResult.data),
                      id: `profile-${Date.now()}-0`, // Required id parameter
                      index: "0", // Start from first image
                    },
                  });
                } else {
                }
              }}
            >
              <View style={{ borderRadius: 100, overflow: "hidden" }}>
                <SmartImageUtil
                  imgKey={
                    profileInfo?.avatar?.current?.url || profileInfo?.avatar
                  }
                  borderRadius={10}
                  width={140}
                  height={140}
                  onLoad={() => {}}
                  onError={() => {}}
                  style={{}}
                />
              </View>
            </Pressable>
          )}
          <Text
            numberOfLines={1}
            style={{
              color: Colors[colorScheme].textColor,
              fontSize: 20,
              letterSpacing: 0.5,
              width: "100%",
              textAlign: "center",
              fontWeight: "600",
            }}
          >
            {profileInfo?.first_name} {profileInfo?.last_name}
          </Text>
          <Text
            style={{
              color: Colors[colorScheme].textColor,
              fontSize: 12,
              letterSpacing: 0.5,
              width: "100%",
              maxWidth: 280, // Limit width to ensure proper wrapping around 70 chars
              textAlign: "center",
              opacity: 0.6,
              lineHeight: 16,
              flexWrap: "wrap",
            }}
          >
            {profileInfo?.bio_info || `@${profileInfo?.username}`}
          </Text>
        </View>

        {/* University Info */}
        <View style={{ width: "100%", alignItems: "center", marginBottom: 10 }}>
          <TouchableOpacity
            onPress={() => {
              // Split learning_program into program name and degree
              const fullLearningProgram =
                profileInfo?.education?.[i18n.language]?.learning_program;
              const originalDegree =
                profileInfo?.education?.[i18n.language]?.degree || "";
              let learningProgram = "";
              let combinedDegree = originalDegree;

              if (fullLearningProgram) {
                // Extract program name and degree from format like "Mathematics [Bachelor's degree]"
                const match = fullLearningProgram.match(/^(.+?)\s*\[(.+?)\]$/);
                if (match) {
                  learningProgram = match[1].trim();
                  const extractedDegree = match[2].trim();
                  // Combine extracted degree with original degree
                  combinedDegree = originalDegree
                    ? `${extractedDegree} ${originalDegree}`
                    : extractedDegree;
                } else {
                  learningProgram = fullLearningProgram;
                }
              }

              // Format date of birth if available
              let formattedBirthdate = "";
              const dateOfBirth = profileInfo?.date_of_birth;
              if (dateOfBirth) {
                try {
                  const date = new Date(dateOfBirth);
                  const day = date.getDate();
                  const month = date.toLocaleDateString("en-US", {
                    month: "short",
                  });
                  const year = date.getFullYear();
                  formattedBirthdate = `${day} ${month} ${year}`;
                } catch (error) {}
              }

              openInformation({
                university: profileInfo?.education?.[i18n.language]?.university,
                faculty: profileInfo?.education?.[i18n.language]?.faculty,
                learningProgram: learningProgram,
                degree: combinedDegree,
                group: profileInfo?.education?.[i18n.language]?.group,
                course: profileInfo?.education?.[i18n.language]?.course,
                additional_university:
                  profileInfo?.education?.[i18n.language]
                    ?.additional_university,
                additional_faculty:
                  profileInfo?.education?.[i18n.language]?.additional_faculty,
                birthdate: formattedBirthdate,
              });
            }}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Information color={Colors[colorScheme].secondaryTextColor} />
            <Text
              style={{
                color: Colors[colorScheme].secondaryTextColor,
                fontSize: 12,
                letterSpacing: 0.5,
              }}
            >
              {profileInfo?.education?.[i18n.language]?.university}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Buttons Section */}
        <View
          style={{
            width: "100%",
            gap: 8,
            paddingHorizontal: 16,
            marginBottom: 10,
          }}
        >
          <Button
            label={t("edit.edit_profile")}
            secondary={true}
            onPress={() =>
              router.push("/(main)/(profile)/(settings)/personal-information")
            }
          />
          <TouchableOpacity
            onPress={() => {
              // Only open friends list if there are friends
              if (profileInfo?.friend_list?.count > 0) {
                dispatch(setCleanMyProfileUnions());
                dispatch(
                  getMyUnionProfileThunk({ id: profileInfo?.id, url: null }),
                );
                openFriends({
                  profileId: profileInfo?.id,
                  onUserPress: (userId: string) => {
                    closeFriends();
                    // Check if it's the current user
                    if (parseInt(userId) === user?.id) {
                      // Navigate to own profile (stay on same screen - don't navigate)
                      return;
                    } else {
                      // Navigate to other user's profile
                      const timestamp = Date.now();
                      router.push({
                        pathname:
                          "/(main)/anotherUserProfile/AnotherUserProfile",
                        params: {
                          id: userId,
                          key: `${userId}-${timestamp}`, // Force new instance
                        },
                      });
                    }
                  },
                });
              }
            }}
            style={{
              paddingVertical: 10,
              flexDirection: "row",
              width: "100%",
              paddingHorizontal: 16,
              backgroundColor: Colors[colorScheme].boxBackgroundColor,
              borderRadius: 8,
              alignItems: "center",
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
              {t("settings.personal.friends")} •{" "}
            </Text>
            <Text
              style={{
                color: Colors[colorScheme].textColor,
                fontSize: 12,
                letterSpacing: 0.5,
                flexGrow: 1,
              }}
            >
              {profileInfo?.friend_list?.count}
            </Text>
            {profileInfo?.friend_list?.first_three_friends?.length > 0 && (
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                {profileInfo?.friend_list?.first_three_friends.map(
                  (friend: any, index: number) => (
                    <View
                      key={index}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        marginLeft: index === 0 ? 0 : -8,
                        borderWidth: 2,
                        borderColor: Colors[colorScheme].backgroundColor,
                        overflow: "hidden",
                      }}
                    >
                      <SmartImageUtil
                        imgKey={friend?.avatar}
                        borderRadius={10}
                        width={24}
                        height={24}
                        onLoad={() => {}}
                        onError={() => {}}
                        style={{}}
                      />
                    </View>
                  ),
                )}
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Tabs Section */}
        <View
          style={{
            width: "100%",
            backgroundColor: Colors[colorScheme].boxBackgroundColor,
            paddingTop: 16,
          }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ width: "100%", paddingBottom: 12 }}
            contentContainerStyle={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              gap: 25,
            }}
          >
            <TouchableOpacity
              onPress={() => onSelectTab("posts")}
              style={{
                paddingVertical: 8,
                gap: 6,
                paddingHorizontal: 10,
                alignItems: "center",
                flexDirection: "row",
                borderRadius: 10,
                backgroundColor:
                  selectedTab == "posts"
                    ? Colors[colorScheme].tabBackgroundColor
                    : "transparent",
                opacity: selectedTab == "posts" ? 1 : 0.3,
              }}
            >
              <PostEditIcon
                width={20}
                height={20}
                color={Colors[colorScheme].textColor}
              />
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontSize: 12,
                  letterSpacing: 0.5,
                }}
              >
                {t("settings.personal.posts")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onSelectTab("questions")}
              style={{
                paddingVertical: 8,
                gap: 6,
                paddingHorizontal: 10,
                alignItems: "center",
                flexDirection: "row",
                borderRadius: 10,
                backgroundColor:
                  selectedTab == "questions"
                    ? Colors[colorScheme].tabBackgroundColor
                    : "transparent",
                opacity: selectedTab == "questions" ? 1 : 0.3,
              }}
            >
              <QuestionIcon
                width={20}
                height={20}
                color={Colors[colorScheme].textColor}
              />
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontSize: 12,
                  letterSpacing: 0.5,
                }}
              >
                {t("settings.personal.questions")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onSelectTab("reposts")}
              style={{
                paddingVertical: 8,
                gap: 6,
                paddingHorizontal: 10,
                alignItems: "center",
                flexDirection: "row",
                borderRadius: 10,
                backgroundColor:
                  selectedTab == "reposts"
                    ? Colors[colorScheme].tabBackgroundColor
                    : "transparent",
                opacity: selectedTab == "reposts" ? 1 : 0.3,
              }}
            >
              <RepostIcon
                width={20}
                height={20}
                color={Colors[colorScheme].textColor}
              />
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontSize: 12,
                  letterSpacing: 0.5,
                }}
              >
                {t("settings.personal.reposts")}
              </Text>
            </TouchableOpacity>
          </ScrollView>
          <View style={{ width: "100%", paddingHorizontal: 16 }}>
            <View
              style={{
                height: 1,
                width: "100%",
                backgroundColor: Colors[colorScheme].disabledBorderColor,
              }}
            />
          </View>
        </View>
      </View>
    );
  };

  const getFlatListData = () => {
    const data =
      selectedTab == "posts"
        ? profilePosts?.results || []
        : selectedTab == "questions"
          ? profileQuestions?.results || []
          : profileReposts?.results || [];

    return data;
  };

  // Check if we should show skeleton for current tab
  const shouldShowSkeleton = () => {
    const currentData =
      selectedTab === "posts"
        ? profilePosts
        : selectedTab === "questions"
          ? profileQuestions
          : profileReposts;

    // Show skeleton if data is null (not loaded yet) or if results array is undefined
    const shouldShow = !currentData || currentData.results === undefined;

    return shouldShow;
  };
  // Video visibility is now handled by VisibilitySensor in FeedVideoPlayer
  // No need for FlashList viewability callbacks

  return (
    <FlashList
      style={{ flex: 1, backgroundColor: Colors[colorScheme].backgroundColor }}
      contentContainerStyle={{ paddingBottom: 78 }}
      ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
      ListHeaderComponent={renderHeader}
      data={shouldShowSkeleton() ? [1, 2, 3] : getFlatListData()} // Show skeleton items or real data
      renderItem={({ item, index }: any) => {
        // If we're showing skeleton, render skeleton components
        if (shouldShowSkeleton()) {
          if (selectedTab === "posts") {
            return (
              <ProfileTabPostSkeleton
                key={`skeleton-post-${index}`}
                index={index * 16}
              />
            );
          } else if (selectedTab === "questions") {
            return (
              <ProfileTabQuestionSkeleton
                key={`skeleton-question-${index}`}
                index={index * 16}
              />
            );
          } else {
            return (
              <ProfileTabRepostSkeleton
                key={`skeleton-repost-${index}`}
                index={index * 16}
              />
            );
          }
        }

        // Render real content
        const itemId = item?.id?.toString();
        const isDeleting = isItemDeleting(itemId);
        return selectedTab == "posts" ? (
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
              feedType={item?.feed_type}
              id={item?.id}
              isSaved={item?.is_saved?.saved}
              savedId={item?.is_saved?.id}
              created_by={item?.created_by}
              onOptionsPress={() => handlePostOptions(item)}
              onRepostPress={() => handleRepostPress(item)}
              onLikesPress={() => handleLikesPress(item)}
              onCommentsPress={() => handleCommentsPress(item)}
              onSave={() => handlePostSave(item)}
              feed_obj_type={item?.feed_obj_type}
              feed_obj_id={item?.feed_obj_id}
              feed_obj={item?.feed_obj}
              from="myProfile"
              disableOwnProfileNavigation={true}
              videos={item.videos}
            />
          </AnimatedDeleteWrapper>
        ) : selectedTab == "questions" ? (
          <AnimatedDeleteWrapper
            isDeleted={isDeleting}
            onAnimationComplete={() => onAnimationComplete(itemId)}
          >
            <Question
              avatar_url={item?.created_by?.avatar}
              creator={`${item?.created_by?.first_name} ${item?.created_by?.last_name}`}
              title={item?.title}
              created_at={item?.created_date}
              description={item?.content}
              detailed_markdown={item?.detailed_markdown}
              media={item?.images}
              answersCount={item?.answers_count}
              downvotesCount={item?.rating?.down?.length}
              upvotesCount={item?.rating?.up?.length}
              isUpvoted={item?.rating?.up?.includes(profileInfo?.id)}
              isDownvoted={item?.rating?.down?.includes(profileInfo?.id)}
              onDownvote={() => handleDownvote(item)}
              onDownvotesPress={handleDownvotesPress}
              onUpvote={() => handleUpvote(item)}
              onUpvotesPress={handleUpvotesPress}
              repostsCount={item?.reposts_count}
              feedType={item?.feed_type}
              id={item?.id}
              isSaved={item?.is_saved?.saved}
              savedId={item?.is_saved?.id}
              onSavedPress={onQuestionSavedPress}
              created_by={item?.created_by}
              from="myProfile"
              onAnswersPress={() => handleAnswersPress(item)}
              onOptionsPress={() => handleQuestionOptions(item)}
              onRepostPress={() => handleRepostPress(item)}
              disableOwnProfileNavigation={true}
            />
          </AnimatedDeleteWrapper>
        ) : (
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
              feedType={item?.feed_type}
              id={item?.id}
              isSaved={item?.is_saved?.saved}
              savedId={item?.is_saved?.id}
              reposted_post={true}
              created_by={item?.created_by}
              onOptionsPress={() => handlePostOptions(item)}
              onRepostPress={() => handleRepostPress(item)}
              onLikesPress={() => handleLikesPress(item)}
              onCommentsPress={() => handleCommentsPress(item)}
              onSave={() => handleRepostSave(item)}
              feed_obj_type={item?.feed_obj_type}
              feed_obj_id={item?.feed_obj_id}
              feed_obj={item?.feed_obj}
              from="myProfile"
              disableOwnProfileNavigation={true}
            />
          </AnimatedDeleteWrapper>
        );
      }}
      onEndReached={loadMore}
      onEndReachedThreshold={0.3}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={
            colorScheme === "light" ? "#C30010" : Colors[colorScheme].redColor
          }
          colors={
            colorScheme === "light"
              ? ["#C30010", "#8B0000"]
              : [Colors[colorScheme].redColor, Colors[colorScheme].textColor]
          }
          progressBackgroundColor={
            colorScheme === "dark" ? "#333333" : "#F8F8F8"
          }
          titleColor={Colors[colorScheme].textColor}
        />
      }
      ListEmptyComponent={
        <View
          style={{
            width: "100%",
            alignItems: "center",
            paddingTop: 60,
            paddingBottom: 100,
            gap: 10,
          }}
        >
          <NoPostIcon color={Colors[colorScheme].textColor} />
          <Text
            style={{
              color: Colors[colorScheme].textColor,
              fontSize: 22,
              fontWeight: "500",
              letterSpacing: 0.5,
              textAlign: "center",
            }}
          >
            {selectedTab === "posts"
              ? t("no_posts_yet")
              : selectedTab === "questions"
                ? t("no_questions_yet")
                : t("no_reposts_yet")}
          </Text>
        </View>
      }
      keyExtractor={(item: any, index: number) =>
        item.id ? item.id.toString() : index.toString()
      }
      showsVerticalScrollIndicator={false}
    />
  );
}
