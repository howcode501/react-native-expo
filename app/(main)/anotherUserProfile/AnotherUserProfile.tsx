import AddFriendIcon from "@/assets/svg/add-frirend-icon";
import BlockIcon from "@/assets/svg/block";
import Information from "@/assets/svg/information";
import IonShareOutline from "@/assets/svg/ion_share_outline";
import NoPostIcon from "@/assets/svg/no-post-icon";
import NotificationCancelIcon from '@/assets/svg/notification-cancel-icon';
import PostEditIcon from "@/assets/svg/post-edit-icon";
import QuestionIcon from "@/assets/svg/question-icon";
import ReportIcon from "@/assets/svg/report";
import RepostIcon from "@/assets/svg/repost";
import SearchCancelIcon from '@/assets/svg/search-cancel-icon';
import SendMessageCancelIcon from '@/assets/svg/send-message-cancel-icon';
import SettingsIcon from '@/assets/svg/settings-icon';
import ThreeDotsHorizontalProps from "@/assets/svg/three_dots_horizontal";
import ThreeDotsVertical from "@/assets/svg/three_dots_vertical";
import TimeIcon from "@/assets/svg/time-icon";
import UnfriendIcon from "@/assets/svg/unfriend";
import { getAnswerById, postQuestionReact } from "@/axios/services/feedService";
import {
  acceptRequest,
  cancelRequest,
  declineRequest,
  deleteFriend,
  sendRequest,
} from "@/axios/services/networkService";
import { block } from "@/axios/services/settingsService";
import Post from "@/components/Post";
import Question from "@/components/question";
import { ProfileSkeleton } from "@/components/skeleton/profile-skeleton";
import {
  ProfileTabPostSkeleton,
  ProfileTabQuestionSkeleton,
  ProfileTabRepostSkeleton,
} from "@/components/skeleton/profile-tabs-skeleton";
import { UnblockUserModal } from "@/components/UnblockUserModal";
import { Colors } from "@/constants/Colors";
import { actions, obj, RATE } from "@/constants/feed/actions";
import { SHARE_BASE_URL } from "@/constants/share";
import { useAppDispatch } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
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
  setCleanLikes,
  setFeedTypeObj,
  setPostId,
} from "@/redux/slices/feedSlice/FeedSlice";
import {
  getOtherUserProfile,
  getPostProfileThunk,
  getQuestionProfileThunk,
  getRepostProfileThunk,
  getUnionProfileThunk,
} from "@/redux/slices/ProfileSlice/asyncthunk";
import {
  selectMyInfo,
  selectOtherUserProfileInfo,
  selectProfilePosts,
  selectProfileQuestions,
  selectProfileReposts,
  selectProfileUnions,
  setCleanAllProfileData,
  setCleanProfilePosts,
  setCleanProfileUnions,
  setOtherUserProfileInfo,
  setUpdateProfileQuestionVote,
} from "@/redux/slices/ProfileSlice/ProfileSlice";
import { unBlockUser } from "@/redux/slices/SettingsSlice/asyncthunk";
import { copyToClipboard } from "@/utils/clipboard";
import { getProcessedImageUri } from "@/utils/imageUtils/imageUriProcessor";
import { SmartImageUtil } from "@/utils/imageUtils/smartImageUtil";
import { clearAllSecureData } from "@/utils/secureStoreUtil";
import { shareLink } from "@/utils/share/shareLink";
import { Ionicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { useSelector } from "react-redux";
import {
  useAnswersBottomSheetContext,
  useBlockUserBottomSheetContext,
  useCommentsBottomSheetContext,
  useFeedOptionsBottomSheetContext,
  useFriendsBottomSheetContext,
  useInformationBottomSheetContext,
  useLikesBottomSheetContext,
  useReportBottomSheetContext,
  useRepostBottomSheetContext,
} from "../../_layout";
import { useScrollContext } from "../_layout";

// Component that remounts when userId changes
function AnotherUserProfileContent({ userId }: { userId: string }) {
  const router = useRouter();
  const { i18n, t } = useTranslation();
  const dispatch = useAppDispatch();
  

  const { encryptData } = useCrypto();
  const { saved } = useSaved();

  // Cleanup refs to prevent memory leaks and performance issues
  const cleanupTimersRef = useRef<NodeJS.Timeout[]>([]);
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  // CRITICAL: Clear ALL profile data IMMEDIATELY on component mount
  // This prevents any flash of old profile data and memory accumulation
  useLayoutEffect(() => {
    dispatch(setCleanAllProfileData());

    // Cleanup function to clear timers and abort requests
    return () => {
      isMountedRef.current = false;

      // Clear all timers
      cleanupTimersRef.current.forEach((timer) => clearTimeout(timer));
      cleanupTimersRef.current = [];

      // Abort any pending requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }

      // Final cleanup of profile data
      dispatch(setCleanAllProfileData());
    };
  }, [userId, dispatch]);

  const profileInfo = useSelector(selectOtherUserProfileInfo);
  const myInfo = useSelector(selectMyInfo);
  const profilePosts = useSelector(selectProfilePosts);
  const profileQuestions = useSelector(selectProfileQuestions);
  const profileReposts = useSelector(selectProfileReposts);
  const profileUnions = useSelector(selectProfileUnions);
  const answerList = useSelector(selectAnswers);
  const colorScheme = useColorScheme() ?? "dark";
  const { setScrollDirection } = useScrollContext();
  // Video context no longer needed for viewability - VisibilitySensor handles it

  const { openFeedOptions, closeFeedOptions } =
    useFeedOptionsBottomSheetContext();
  const { openLikes } = useLikesBottomSheetContext();
  const { openComments } = useCommentsBottomSheetContext();
  const { openAnswers } = useAnswersBottomSheetContext();
  const { openRepost, closeRepost } = useRepostBottomSheetContext();
  const { openReport, closeReport } = useReportBottomSheetContext();
  const { openInformation, closeInformation } =
    useInformationBottomSheetContext();
  const { openFriends, closeFriends } = useFriendsBottomSheetContext();
  const { openBlockUser, closeBlockUser } = useBlockUserBottomSheetContext();

  const [selectedTab, setSelectedTab] = useState<
    "posts" | "questions" | "reposts"
  >("posts");
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lastLoadTime, setLastLoadTime] = useState(0);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  // Force skeleton during critical transition to prevent flash
  const [isTransitioning, setIsTransitioning] = useState(true);
  // Unblock modal state
  const [showUnblockModal, setShowUnblockModal] = useState(false);
  const [isUnblocking, setIsUnblocking] = useState(false);
  const navigation = useNavigation();

  // Helper function to check if avatar is default
  const isDefaultAvatar = useCallback((avatarUrl: string | null | undefined) => {
    if (!avatarUrl) return true;
    return avatarUrl.endsWith('media/default_components/avatar.png');
  }, []);

  // Function to get all user media URIs from profile data (main + secondary photos)
  const getAllUserMedia = useCallback(() => {
    const allMediaUris = [];

    // Add current profile avatar first
    if (profileInfo?.avatar?.current?.url) {
      const processedUri =
        getProcessedImageUri(profileInfo.avatar.current.url) ||
        profileInfo.avatar.current.url;
      allMediaUris.push(processedUri);
    } else {
    }

    // Add secondary photos from avatar if available
    if (
      profileInfo?.avatar?.secondary &&
      Array.isArray(profileInfo.avatar.secondary)
    ) {
      if (profileInfo.avatar.secondary.length === 0) {
      }
      profileInfo.avatar.secondary.forEach((photo: any, index: number) => {
        if (photo?.url) {
          const processedUri = getProcessedImageUri(photo.url) || photo.url;
          allMediaUris.push(processedUri);
        } else {
        }
      });
    } else {
    }

    return allMediaUris;
  }, [profileInfo]);

  // AGGRESSIVE: Clear all profile state immediately on component mount
  useEffect(() => {
    dispatch(setCleanProfilePosts());
    dispatch(setCleanProfileUnions());
  }, []); // Empty dependency array - runs only on mount

  // IMMEDIATE state clearing on any change - prevents flash completely
  useLayoutEffect(() => {
    if (userId) {
      // Clear ALL profile-related state immediately before any rendering
      dispatch(setCleanProfilePosts());
      dispatch(setCleanProfileUnions());
    }
  }, [userId, dispatch]);

  // Direct data fetch on userId change
  useEffect(() => {
    if (userId) {
      setIsTransitioning(true); // Start transition state
      dispatch(getUnionProfileThunk({ id: +userId, url: null }));
    }
  }, [userId, dispatch]);

  // Control transition state based on data loading with proper cleanup
  useEffect(() => {
    
    if (profileInfo && profileInfo.id === parseInt(userId)) {
      // Data for correct user is loaded, end transition after a small delay
      const timer = setTimeout(() => {
        if (isMountedRef.current) {
          setIsTransitioning(false);
          setIsInitialLoading(false); // Ensure initial loading is also reset
        }
      }, 100); // Small delay to ensure skeleton is visible

      // Track timer for cleanup
      cleanupTimersRef.current.push(timer);

      return () => {
        clearTimeout(timer);
        // Remove from tracking array
        const index = cleanupTimersRef.current.indexOf(timer);
        if (index > -1) {
          cleanupTimersRef.current.splice(index, 1);
        }
      };
    } else {
      // Wrong user data or no data, keep transitioning
      if (isMountedRef.current) {
        setIsTransitioning(true);
      }
    }
  }, [profileInfo, userId]);

  // Only fetch data on userId change - removed aggressive useFocusEffect
  // that was causing skeleton to show when returning from media player

  // Determine friendship status from profileInfo
  const friendshipStatus = profileInfo?.friendship_status;
  const membershipState = !friendshipStatus
    ? "none"
    : friendshipStatus.status === "friends"
      ? "friends"
      : friendshipStatus.status === "sent"
        ? "requested_from_me"
        : friendshipStatus.status === "received"
          ? "requested_from_user"
          : "none";

  // Tab fetch actions for pagination
  const tabFetchActions = {
    posts: (url: string | null) =>
      getPostProfileThunk({ id: userId ? +userId : 0, url }),
    questions: (url: string | null) =>
      getQuestionProfileThunk({ id: userId ? +userId : 0, url }),
    reposts: (url: string | null) =>
      getRepostProfileThunk({ id: userId ? +userId : 0, url }),
  };

  const loadMore = useCallback(() => {
    const now = Date.now();

    // Throttling: prevent calls within 2 seconds of last call
    if (now - lastLoadTime < 2000) {
      return;
    }

    // Early exit conditions - check mounted state first for performance
    if (isLoadingMore || !isMountedRef.current) {
      return;
    }

    if (!userId) {
      return;
    }

    // Get current data for selected tab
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

    dispatch(tabFetchActions[selectedTab](nextUrl)).finally(() => {
      setIsLoadingMore(false);
    });
  }, [
    selectedTab,
    isLoadingMore,
    lastLoadTime,
    userId,
    profilePosts,
    profileQuestions,
    profileReposts,
    dispatch,
    tabFetchActions,
  ]);

  // Handle comment opening with proper Redux state setup
  const onComment = useCallback(
    (item: any) => {
      // Ensure feed_type is set based on the current tab if missing
      const feedType =
        item.feed_type ||
        (selectedTab === "posts"
          ? "post"
          : selectedTab === "reposts"
            ? "repost"
            : selectedTab === "questions"
              ? "question"
              : "post");

      // Set up Redux state first
      dispatch(setPostId(item.id));
      dispatch(setFeedTypeObj(feedType));
      dispatch(setCleanComments());

      // Fetch comments based on feed type
      if (feedType === "repost") {
        dispatch(getRepostPostCommentsThunk({ id: item.id }));
      } else {
        dispatch(getCommentsThunk({ id: item.id }));
      }

      // Open comments bottom sheet
      openComments({
        post: { ...item, feed_type: feedType },
        comments: [],
      });
    },
    [dispatch, openComments, selectedTab],
  );

  // Handle likes opening with proper Redux state setup
  const onLikes = useCallback(
    (item: any) => {
      // Ensure feed_type is set based on the current tab if missing
      const feedType =
        item.feed_type ||
        (selectedTab === "posts"
          ? "post"
          : selectedTab === "reposts"
            ? "repost"
            : selectedTab === "questions"
              ? "question"
              : "post");

      // Clear previous likes data
      dispatch(setCleanLikes());

      // Fetch likes data
      dispatch(
        getLikesThunk({
          id: item.id,
          type: feedType,
        }),
      );

      // Open likes bottom sheet
      openLikes({
        post: { ...item, feed_type: feedType },
        users: [],
      });
    },
    [dispatch, openLikes, selectedTab],
  );

  // Handle repost opening with proper feed_type
  const onRepost = useCallback(
    (item: any) => {
      // Ensure feed_type is set based on the current tab if missing
      const feedType =
        item.feed_type ||
        (selectedTab === "posts"
          ? "post"
          : selectedTab === "reposts"
            ? "repost"
            : selectedTab === "questions"
              ? "question"
              : "post");

      openRepost({
        post: { ...item, feed_type: feedType },
      });
    },
    [openRepost, selectedTab],
  );

  const onUpVote = useCallback((item: any) => {
    const userId = myInfo.id;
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
            setUpdateProfileQuestionVote({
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
            setUpdateProfileQuestionVote({
              id: item.id,
              rating: res.data.rating,
            }),
          );
        })
        .catch((error) => {
          console.error("Upvote failed:", error);
        });
    }
  }, [myInfo.id, dispatch]);

  const onDownvote = useCallback((item: any) => {
    const userId = myInfo.id;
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
            setUpdateProfileQuestionVote({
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
            setUpdateProfileQuestionVote({
              id: item.id,
              rating: res.data.rating,
            }),
          );
        })
        .catch((error) => {
          console.error("Downvote failed:", error);
        });
    }
  }, [myInfo.id, dispatch]);

  const onGetAnswer = useCallback((id: number) => {
    getAnswerById({
      id: id,
      url: null,
    }).then((res) => {
      dispatch(setAnswers(res.data));
    });
  }, [dispatch]);

  // Render header component
  const renderHeader = () => (
    <View style={{ paddingTop: 40, paddingBottom: 16 }}>
      {/* Profile Image and Info */}
      <View
        style={{
          width: "100%",
          alignItems: "center",
          gap: 6,
          marginBottom: 10,
        }}
      >
        {profileInfo?.avatar?.current?.url && (
          isDefaultAvatar(profileInfo?.avatar?.current?.url) ? (
            <SmartImageUtil
              imgKey={profileInfo?.avatar?.current?.url}
              borderRadius={70}
              width={140}
              height={140}
              onLoad={() => {}}
              onError={() => {}}
              style={{}}
            />
          ) : (
            <Pressable
              onPress={() => {
                const allMedia = getAllUserMedia();
                if (allMedia.length > 0) {
                  router.push({
                    pathname: "/profile-media-player",
                    params: {
                      uris: JSON.stringify(allMedia),
                      index: 0,
                      id: `profile-${profileInfo.id}`,
                    },
                  });
                } else {
                }
              }}
            >
              <SmartImageUtil
                imgKey={profileInfo?.avatar?.current?.url}
                borderRadius={70}
                width={140}
                height={140}
                onLoad={() => {}}
                onError={() => {}}
                style={{}}
              />
            </Pressable>
          )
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
            opacity: 0.7,
            lineHeight: 16,
            flexWrap: 'wrap',
            fontWeight: "400",
          }}
        >
          {profileInfo?.bio_info || `@${profileInfo?.username}`}
        </Text>
      </View>

      {/* Information Button */}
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
                profileInfo?.education?.[i18n.language]?.additional_university,
              additional_faculty:
                profileInfo?.education?.[i18n.language]?.additional_faculty,
              birthdate: formattedBirthdate,
            });
          }}
          style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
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

      {/* Friend Actions / Blocked User Section */}
      <View
        style={{
          width: "100%",
          gap: 8,
          paddingHorizontal: 16,
          marginBottom: 10,
        }}
      >
        {profileInfo?.is_blocked ? (
          // Blocked User UI
          <>
            {/* Unblock Button */}
            <TouchableOpacity
              onPress={() => setShowUnblockModal(true)}
              disabled={isUnblocking}
              style={{
                width: "100%",
                height: 44,
                borderRadius: 10,
                backgroundColor: Colors[colorScheme].buttonBackgroundColor,
                alignItems: "center",
                justifyContent: "center",
                opacity: isUnblocking ? 0.5 : 1,
              }}
            >
              <Text
                style={{
                  color: Colors[colorScheme].buttonTextColor,
                  fontSize: 14,
                  fontWeight: "500",
                  letterSpacing: 0.5,
                }}
              >
                {t("blockedUser.unblockButton")}
              </Text>
            </TouchableOpacity>

            {/* Blocked User Information */}
            <View
              style={{
                width: "100%",
                backgroundColor: Colors[colorScheme].boxBackgroundColor,
                borderRadius: 8,
                padding: 16,
                gap: 12,
              }}
            >
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontSize: 14,
                  fontWeight: "500",
                  textAlign: "center",
                  marginBottom: 8,
                }}
              >
                {t("blockedUser.header")}
              </Text>
              
              <View style={{ gap: 12 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <SendMessageCancelIcon color={Colors[colorScheme].textColor} width={20} height={20} />
                  <Text style={{ color: Colors[colorScheme].textColor, fontSize: 14, flex: 1 }}>
                    {t("blockedUser.cantMessage")}
                  </Text>
                </View>
                
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <SearchCancelIcon color={Colors[colorScheme].textColor} width={20} height={20} />
                  <Text style={{ color: Colors[colorScheme].textColor, fontSize: 14, flex: 1 }}>
                    {t("blockedUser.cantFind")}
                  </Text>
                </View>
                
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <NotificationCancelIcon color={Colors[colorScheme].textColor} width={20} height={20} />
                  <Text style={{ color: Colors[colorScheme].textColor, fontSize: 14, flex: 1 }}>
                    {t("blockedUser.noNotification")}
                  </Text>
                </View>
                
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <SettingsIcon color={Colors[colorScheme].textColor} width={20} height={20} />
                  <Text style={{ color: Colors[colorScheme].textColor, fontSize: 14, flex: 1 }}>
                    {t("blockedUser.canUnblock")}
                  </Text>
                </View>
              </View>
            </View>
          </>
        ) : (
          // Normal Friend Actions UI (existing functionality)
          <>
            {membershipState === "none" && (
              <View
                style={{
                  width: "100%",
                  flexDirection: "row",
                  gap: 10,
                }}
              >
                <TouchableOpacity
                  onPress={handleSendFriendRequest}
                  disabled={isLoading}
                  style={{
                    flexDirection: "row",
                    flex: 1,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: Colors[colorScheme].buttonBackgroundColor,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    paddingHorizontal: 12,
                    opacity: isLoading ? 0.5 : 1,
                  }}
                >
                  <AddFriendIcon
                    color={Colors[colorScheme].buttonTextColor}
                    width={20}
                    height={20}
                  />
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={{
                      color: Colors[colorScheme].buttonTextColor,
                      fontSize: 14,
                      fontWeight: "500",
                      letterSpacing: 0.5,
                      textAlign: "center",
                    }}
                  >
                    {t("addFriend")}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    openProfileOptions();
                  }}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: Colors[colorScheme].backgroundColor,
                    borderWidth: 1,
                    borderColor: Colors[colorScheme].textColor + "30",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ThreeDotsHorizontalProps
                    color={Colors[colorScheme].textColor}
                    width={25}
                    height={8}
                  />
                </TouchableOpacity>
              </View>
            )}

            {membershipState === "requested_from_me" && (
              <View
                style={{
                  width: "100%",
                  flexDirection: "row",
                  gap: 10,
                }}
              >
                <TouchableOpacity
                  onPress={handleCancelFriendRequest}
                  disabled={isLoading}
                  style={{
                    flexDirection: "row",
                    flex: 1,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: Colors[colorScheme].backgroundColor,
                    borderWidth: 1,
                    borderColor: Colors[colorScheme].textColor,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    paddingHorizontal: 12,
                    opacity: isLoading ? 0.5 : 1,
                  }}
                >
                  <TimeIcon
                    color={Colors[colorScheme].textColor}
                    width={20}
                    height={20}
                  />
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={{
                      color: Colors[colorScheme].textColor,
                      fontSize: 14,
                      fontWeight: "500",
                      letterSpacing: 0.5,
                      textAlign: "center",
                    }}
                  >
                    {t("friends.sent")}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => openProfileOptions()}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: Colors[colorScheme].backgroundColor,
                    borderWidth: 1,
                    borderColor: Colors[colorScheme].textColor + "30",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ThreeDotsVertical
                    color={Colors[colorScheme].textColor}
                    width={8}
                    height={25}
                  />
                </TouchableOpacity>
              </View>
            )}

            {membershipState === "requested_from_user" && (
              <View
                style={{
                  width: "100%",
                  flexDirection: "row",
                  gap: 10,
                }}
              >
                <TouchableOpacity
                  onPress={handleAcceptFriendRequest}
                  disabled={isLoading}
                  style={{
                    flexDirection: "row",
                    flex: 1,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: Colors[colorScheme].buttonBackgroundColor,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    paddingHorizontal: 12,
                    opacity: isLoading ? 0.5 : 1,
                  }}
                >
                  <AddFriendIcon
                    color={Colors[colorScheme].buttonTextColor}
                    width={20}
                    height={20}
                  />
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={{
                      color: Colors[colorScheme].buttonTextColor,
                      fontSize: 14,
                      fontWeight: "500",
                      letterSpacing: 0.5,
                      textAlign: "center",
                    }}
                  >
                    {t("button.accept")}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleDeclineFriendRequest}
                  disabled={isLoading}
                  style={{
                    flexDirection: "row",
                    flex: 1,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: Colors[colorScheme].backgroundColor,
                    borderWidth: 1,
                    borderColor: Colors[colorScheme].redColor,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    paddingHorizontal: 12,
                    opacity: isLoading ? 0.5 : 1,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={{
                      color: Colors[colorScheme].redColor,
                      fontSize: 14,
                      fontWeight: "500",
                      letterSpacing: 0.5,
                      flex: 1,
                      textAlign: "center",
                    }}
                  >
                    {t("button.decline")}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => openProfileOptions()}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: Colors[colorScheme].backgroundColor,
                    borderWidth: 1,
                    borderColor: Colors[colorScheme].textColor + "30",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ThreeDotsVertical
                    color={Colors[colorScheme].textColor}
                    width={8}
                    height={25}
                  />
                </TouchableOpacity>
              </View>
            )}

            {membershipState === "friends" && (
              <View
                style={{
                  width: "100%",
                  flexDirection: "row",
                  gap: 10,
                }}
              >
                <TouchableOpacity
                  onPress={handleUnfriend}
                  disabled={isLoading}
                  style={{
                    flexDirection: "row",
                    flex: 1,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: Colors[colorScheme].backgroundColor,
                    borderWidth: 1,
                    borderColor: Colors[colorScheme].redColor,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    paddingHorizontal: 12,
                    opacity: isLoading ? 0.5 : 1,
                  }}
                >
                  <UnfriendIcon
                    width={24}
                    height={24}
                    color={Colors[colorScheme].redColor}
                  />
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={{
                      color: Colors[colorScheme].redColor,
                      fontSize: 14,
                      fontWeight: "500",
                      letterSpacing: 0.5,
                      textAlign: "center",
                    }}
                  >
                    {t("friends.unfriend")}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => openProfileOptions()}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: Colors[colorScheme].backgroundColor,
                    borderWidth: 1,
                    borderColor: Colors[colorScheme].textColor + "30",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ThreeDotsVertical
                    color={Colors[colorScheme].textColor}
                    width={8}
                    height={25}
                  />
                </TouchableOpacity>
              </View>
            )}

            {/* Friends List Button - Only show if not blocked */}
            <TouchableOpacity
              onPress={() => {
                // Only open friends list if there are friends
                if (profileInfo?.friend_list?.count > 0) {
                  setScrollDirection(null); // Ensure tab bar is visible
                  dispatch(setCleanProfileUnions());
                  dispatch(
                    getUnionProfileThunk({ id: userId ? +userId : 0, url: null }),
                  );
                  openFriends({
                    profileId: userId ? +userId : 0,
                    onUserPress: (friendUserId: string) => {
                      setScrollDirection(null); // Ensure tab bar is visible when navigating
                      closeFriends();
                      // Check if it's the current user
                      if (parseInt(friendUserId) === myInfo?.id) {
                        // Navigate to own profile
                        router.push("/(main)/(profile)/userProfile/UserProfile");
                      } else {
                        // Navigate to other user's profile
                        const timestamp = Date.now();
                        router.push({
                          pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
                          params: {
                            id: friendUserId,
                            key: `${friendUserId}-${timestamp}`, // Force new instance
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
                {t("settings.personal.drugs")} •{" "}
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
          </>
        )}
      </View>

      {/* Tab Navigation - Only show if user is not blocked */}
      {!profileInfo?.is_blocked && (
        <View
          style={{
            width: "100%",
            backgroundColor: Colors[colorScheme].boxBackgroundColor,
          }}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              width: "100%",
              flexDirection: "row",
              paddingHorizontal: 16,
              paddingVertical: 12,
            }}
          >
            <TouchableOpacity
              onPress={() => setSelectedTab("posts")}
              style={{
                flexDirection: "row",
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                borderRadius: 10,
                height: 34,
                paddingHorizontal: 8,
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
              onPress={() => setSelectedTab("questions")}
              style={{
                flexDirection: "row",
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                borderRadius: 10,
                height: 34,
                paddingHorizontal: 8,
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
              onPress={() => setSelectedTab("reposts")}
              style={{
                flexDirection: "row",
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                borderRadius: 10,
                height: 34,
                paddingHorizontal: 8,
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
      )}
    </View>
  );

  // Friend action handlers
  const handleSendFriendRequest = async () => {
    if (!userId) return;
    setIsLoading(true);
    try {
      await sendRequest(parseInt(userId));
      // Refresh profile to get updated friendship status
      await dispatch(getOtherUserProfile(parseInt(userId)));
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const handleAcceptFriendRequest = async () => {
    if (!friendshipStatus?.request_id) return;
    setIsLoading(true);
    try {
      await acceptRequest(friendshipStatus.request_id);
      // Refresh profile to get updated friendship status
      await dispatch(getOtherUserProfile(parseInt(userId!)));
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeclineFriendRequest = async () => {
    if (!friendshipStatus?.request_id) return;
    setIsLoading(true);
    try {
      await declineRequest(friendshipStatus.request_id);
      // Refresh profile to get updated friendship status
      await dispatch(getOtherUserProfile(parseInt(userId!)));
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelFriendRequest = () => {
    if (!friendshipStatus?.request_id) return;

    openFeedOptions({
      buttonGroups: [
        [
          {
            icon: null,
            label: t("friends.cancel"),
            onPress: async () => {
              closeFeedOptions();
              setIsLoading(true);
              try {
                await cancelRequest(friendshipStatus.request_id);
                // Refresh profile to get updated friendship status
                await dispatch(getOtherUserProfile(parseInt(userId!)));
              } catch (error) {
              } finally {
                setIsLoading(false);
              }
            },
          },
        ],
      ],
    });
  };

  const handleUnfriend = () => {
    if (!friendshipStatus?.pair_id) return;

    openFeedOptions({
      buttonGroups: [
        [
          {
            icon: (
              <UnfriendIcon
                width={24}
                height={24}
                color={Colors[colorScheme].redColor}
              />
            ),
            label: t("friends.unfriend"),
            onPress: async () => {
              closeFeedOptions();
              setIsLoading(true);
              try {
                await deleteFriend(friendshipStatus.pair_id);
                // Refresh profile to get updated friendship status
                await dispatch(getOtherUserProfile(parseInt(userId!)));
              } catch (error) {
              } finally {
                setIsLoading(false);
              }
            },
            labelColor: Colors[colorScheme].redColor,
          },
        ],
      ],
    });
  };

  // Memoized handlers for FeedOptionsBottomSheet actions - optimized like feed implementation
  const handleShare = useCallback((item: any) => {
    if (item.feed_type && item.id) {
      const encryptedId = encryptData(item.id);
      if (encryptedId) {
        shareLink({
          type: item.feed_type,
          id: encryptedId,
        });
      }
    }
  }, [encryptData]);

  const handleReport = useCallback((item: any) => {
    closeFeedOptions();
    openReport({
      heading: t("reporting.confirm"),
      items: [
        { label: t("reporting.option_1"), needsDescription: false },
        { label: t("reporting.option_2"), needsDescription: false },
        { label: t("reporting.option_3"), needsDescription: false },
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
  }, [closeFeedOptions, openReport, t]);

  // Memoized handlers for Post component actions - following feed optimization pattern
  const handleQuestionOptions = useCallback((item: any) => {
    openFeedOptions({
      buttonGroups: [
        [
          {
            icon: (
              <IonShareOutline
                color={Colors[colorScheme].textColor}
              />
            ),
            label: t("share"),
            onPress: () => handleShare(item),
          },
        ],
        [
          {
            icon: (
              <ReportIcon color={Colors[colorScheme].redColor} />
            ),
            label: t("report"),
            onPress: () => handleReport(item),
            labelColor: Colors[colorScheme].redColor,
          },
        ],
      ],
    });
  }, [openFeedOptions, Colors, colorScheme, t, handleShare, handleReport]);

  const handlePostOptions = useCallback((item: any) => {
    openFeedOptions({
      buttonGroups: [
        [
          {
            icon: (
              <IonShareOutline
                color={Colors[colorScheme].textColor}
              />
            ),
            label: t("share"),
            onPress: () => handleShare(item),
          },
        ],
        [
          {
            icon: (
              <ReportIcon color={Colors[colorScheme].redColor} />
            ),
            label: t("report"),
            onPress: () => handleReport(item),
            labelColor: Colors[colorScheme].redColor,
          },
        ],
      ],
    });
  }, [openFeedOptions, Colors, colorScheme, t, handleShare, handleReport]);

  const handleUpvote = useCallback((item: any) => {
    onUpVote(item);
  }, [onUpVote]);

  const handleDownvote = useCallback((item: any) => {
    onDownvote(item);
  }, [onDownvote]);

  const handleRepostPress = useCallback((item: any) => {
    onRepost(item);
  }, [onRepost]);

  const handleLikesPress = useCallback((item: any) => {
    onLikes(item);
  }, [onLikes]);

  const handleCommentsPress = useCallback((item: any) => {
    onComment(item);
  }, [onComment]);

  const handleSavedPress = useCallback((item: any) => {
    saved({
      id: item.id,
      feedType: item.feed_type,
      isSaved: item?.is_saved?.saved,
      savedId: item?.is_saved?.id,
      forceRouteName: "profile"
    });
  }, [saved]);

  // Profile options handlers
  const handleShareProfile = () => {
    if (!profileInfo?.id) return;
    const encryptedId = encryptData(profileInfo.id.toString());
    if (encryptedId) {
      shareLink({
        type: "profile",
        id: encryptedId,
      });
    }
  };

  const handleCopyProfileLink = () => {
    if (!profileInfo?.id) return;
    const encryptedId = encryptData(profileInfo.id.toString());
    if (encryptedId) {
      const profileUrl = `${SHARE_BASE_URL}?type=profile&id=${encryptedId}`;
      copyToClipboard(profileUrl);
    }
  };

  const handleProfileFriendAction = () => {
    if (membershipState === "friends") {
      handleUnfriend();
    } else if (membershipState === "none") {
      handleSendFriendRequest();
    }
  };

  const handleBlockUser = async () => {

    if (!userId || !profileInfo) {
      console.error("Missing userId or profileInfo", {
        userId,
        profileInfo: !!profileInfo,
      });
      return;
    }

    try {
      setIsLoading(true);

      // Based on friendship status, perform necessary actions before blocking
      if (friendshipStatus) {

        if (friendshipStatus.status === "friends" && friendshipStatus.pair_id) {
          // If friends, unfriend first
          await deleteFriend(friendshipStatus.pair_id);
        } else if (
          friendshipStatus.status === "sent" &&
          friendshipStatus.request_id
        ) {
          // If request sent, cancel request first
          await cancelRequest(friendshipStatus.request_id);
        } else if (
          friendshipStatus.status === "received" &&
          friendshipStatus.request_id
        ) {
          // If request received, decline request first
          await declineRequest(friendshipStatus.request_id);
        }
      }

      // Now block the user
      const blockResponse = await block(parseInt(userId));


      // Navigate back to feed after successful block
      router.back();
    } catch (error: any) {
      console.error("Failed to block user:", error);
      if (error?.response) {
        console.error("Response data:", error.response.data);
        console.error("Response status:", error.response.status);
      }
    } finally {
      setIsLoading(false);
    }
  };



  const handleUnblockUser = async () => {
    if (!userId || !profileInfo) {
      console.error("Missing userId or profileInfo for unblock");
      return;
    }

    try {
      setIsUnblocking(true);
      
      // Call unblock API
      await dispatch(unBlockUser(parseInt(userId))).unwrap();
      
      // Update local profileInfo state to remove is_blocked flag
      // This will trigger the tab data fetch effect automatically
      dispatch(setOtherUserProfileInfo({
        ...profileInfo,
        is_blocked: false
      }));
      
      // Refresh profile data to get updated state
      await dispatch(getOtherUserProfile(parseInt(userId)));
      
      // Close modal
      setShowUnblockModal(false);
      
      // Note: Posts will be automatically fetched by the tab data fetch useEffect
      // which now depends on profileInfo?.is_blocked
      
    } catch (error: any) {
      console.error("Failed to unblock user:", error);
    } finally {
      setIsUnblocking(false);
    }
  };

  const openProfileOptions = () => {
    // Share and Copy options (first group)
    const shareGroup = [
      {
        icon: (
          <IonShareOutline
            color={Colors[colorScheme].textColor}
            width={24}
            height={24}
          />
        ),
        label: t("button.share_profile"),
        onPress: () => {
          closeFeedOptions();
          handleShareProfile();
        },
      },
      {
        icon: (
          <View
            style={{
              width: 24,
              height: 24,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: Colors[colorScheme].textColor,
                fontSize: 18,
                fontWeight: "600",
              }}
            >
              🔗
            </Text>
          </View>
        ),
        label: t("button.copy_link"),
        onPress: () => {
          closeFeedOptions();
          handleCopyProfileLink();
        },
      },
    ];

    // Friend Action (second group - separate for gap)
    const friendGroup = [];
    if (membershipState === "friends") {
      friendGroup.push({
        icon: (
          <UnfriendIcon
            width={24}
            height={24}
            color={Colors[colorScheme].redColor}
          />
        ),
        label: t("friends.unfriend"),
        onPress: () => {
          closeFeedOptions();
          handleProfileFriendAction();
        },
        labelColor: Colors[colorScheme].redColor,
      });
    } else if (membershipState === "none") {
      friendGroup.push({
        icon: (
          <AddFriendIcon
            color={Colors[colorScheme].textColor}
            width={24}
            height={24}
          />
        ),
        label: t("addFriend"),
        onPress: () => {
          closeFeedOptions();
          handleProfileFriendAction();
        },
      });
    }

    // Block User (third group - separate for gap)
    const blockGroup = [
      {
        icon: (
          <BlockIcon
            color={Colors[colorScheme].redColor}
            width={24}
            height={24}
          />
        ),
        label: t("answer_icons.block_user"),
        onPress: () => {
          closeFeedOptions();
          openBlockUser({
            firstName: profileInfo?.first_name || "",
            lastName: profileInfo?.last_name || "",
            profilePicture: profileInfo?.avatar?.current?.url || "",
            user_id: userId,
            onBlock: handleBlockUser,
          });
        },
        labelColor: Colors[colorScheme].redColor,
      },
    ];

    // Create button groups array with proper separation
    const buttonGroups = [shareGroup];

    // Add friend group if it has items
    if (friendGroup.length > 0) {
      buttonGroups.push(friendGroup);
    }

    // Always add block group
    buttonGroups.push(blockGroup);

    openFeedOptions({
      buttonGroups,
    });
  };

  // Check if we should show skeleton for current tab
  const shouldShowTabSkeleton = () => {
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

  const handleLogout = async () => {
    await clearAllSecureData();
    router.replace("/(registration)");
  };

  const handleNavigateToSettings = async () => {
    //@ts-ignore
    router.push("/(settings)");
  };

  useEffect(() => {
    const fetchUserProfile = async () => {
      // Only redirect if we're certain there's no userId and it's not just a loading state
      if (userId === undefined || userId === null || userId === "") {
        return;
      }

      // Abort any previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller for this request
      abortControllerRef.current = new AbortController();

      try {
        // Always clear and fetch fresh data when userId changes to ensure no stale data
        dispatch(setCleanAllProfileData());
        const result = await dispatch(getOtherUserProfile(parseInt(userId)));
        
        // Check if the request was successful
        if (result.type.endsWith('/fulfilled')) {
        } else if (result.type.endsWith('/rejected')) {
          console.error('❌ AnotherUserProfile: Profile fetch was rejected:', result.payload);
          // Reset loading states on error
          if (isMountedRef.current) {
            setIsInitialLoading(false);
            setIsTransitioning(false);
          }
        }
      } catch (error: any) {
        // Handle aborted requests gracefully
        if (error?.name !== "AbortError") {
          console.error('❌ AnotherUserProfile: Error fetching profile:', error);
          // Reset loading states on error
          if (isMountedRef.current) {
            setIsInitialLoading(false);
            setIsTransitioning(false);
          }
        }
      }
    };
    fetchUserProfile();
  }, [dispatch, userId]);

  // Fetch posts/questions/reposts based on selected tab with proper cleanup
  useEffect(() => {
    
    // Only fetch data if user exists, component is mounted, and user is not blocked
    if (userId && isMountedRef.current && profileInfo && !profileInfo.is_blocked) {
      const profileId = parseInt(userId);

      // Abort any previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller
      abortControllerRef.current = new AbortController();

      switch (selectedTab) {
        case "posts":
          dispatch(getPostProfileThunk({ id: profileId, url: null }));
          break;
        case "questions":
          dispatch(getQuestionProfileThunk({ id: profileId, url: null }));
          break;
        case "reposts":
          dispatch(getRepostProfileThunk({ id: profileId, url: null }));
          break;
      }
    } else {
    }
  }, [dispatch, userId, selectedTab, profileInfo?.is_blocked]);

  useEffect(() => {}, [profileInfo]);

  // Set header configuration immediately when component mounts and when username loads
  useLayoutEffect(() => {
    // Set header configuration with custom back button
    const headerOptions = {
      headerShown: true,
      headerTitle: profileInfo?.username ? `@${profileInfo.username}` : " ",
      headerTintColor: Colors[colorScheme].textColor,
      headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => {
            router.push("/(main)/(home)/feed");
          }}
          style={{
            paddingLeft: 10,
            paddingRight: 10,
            paddingVertical: 8,
          }}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={Colors[colorScheme].textColor}
          />
        </TouchableOpacity>
      ),
    };

    navigation.setOptions(headerOptions);
  }, [navigation, profileInfo?.username, colorScheme, router]); // Depend on all relevant values

  // Ensure skeleton is shown while loading or for wrong user data

  // Monitor when both profile info and posts are loaded to hide skeleton
  useEffect(() => {
    const hasProfile =
      profileInfo && profileInfo.id === parseInt(userId || "0");
    const hasPostsData =
      selectedTab === "posts" &&
      profilePosts &&
      profilePosts.results &&
      profilePosts.results.length >= 0;
    const hasQuestionsData =
      selectedTab === "questions" &&
      profileQuestions &&
      profileQuestions.results &&
      profileQuestions.results.length >= 0;
    const hasRepostsData =
      selectedTab === "reposts" &&
      profileReposts &&
      profileReposts.results &&
      profileReposts.results.length >= 0;

    if (hasProfile && (hasPostsData || hasQuestionsData || hasRepostsData)) {
      setIsInitialLoading(false);
    }
  }, [
    profileInfo,
    profilePosts,
    profileQuestions,
    profileReposts,
    selectedTab,
    userId,
  ]);

  // Show skeleton during transition OR while loading profile data
  const shouldShowSkeleton = (
    isTransitioning ||
    isInitialLoading ||
    !profileInfo ||
    (userId && profileInfo.id !== parseInt(userId))
  );
  // Video visibility is now handled by VisibilitySensor in FeedVideoPlayer
  // No need for FlashList viewability callbacks
  
  if (shouldShowSkeleton) {
    return <ProfileSkeleton />;
  }

  return (
    <>
      <FlashList
        style={{
          flex: 1,
          backgroundColor: Colors[colorScheme].backgroundColor,
        }}
        contentContainerStyle={{ paddingBottom: 78 }}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListHeaderComponent={renderHeader}
        data={
          profileInfo?.is_blocked ? [] : // Hide content if user is blocked
          shouldShowTabSkeleton()
            ? [1, 2, 3]
            : selectedTab === "posts"
              ? profilePosts?.results || []
              : selectedTab === "questions"
                ? profileQuestions?.results || []
                : profileReposts?.results || []
        }
        renderItem={({ item, index }: any) => {
          // If we're showing skeleton, render skeleton components
          if (shouldShowTabSkeleton()) {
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

          // Debug repost data structure
          if (selectedTab === "reposts") {
          }

          return selectedTab === "questions" ? (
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
              isUpvoted={item?.rating?.up?.includes(myInfo?.id)}
              isDownvoted={item?.rating?.down?.includes(myInfo?.id)}
              repostsCount={item?.reposts_count}
              feedType={item?.feed_type}
              id={item?.id}
              isSaved={item?.is_saved?.saved}
              savedId={item?.is_saved?.id}
              created_by={item?.created_by}
              from="profile"
              onSavedPress={() => handleSavedPress(item)}
              onAnswersPress={() => {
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
                            onPress: () =>
                              console.log("Share answer", answerId),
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
                            onPress: () =>
                              console.log("Report answer", answerId),
                            labelColor: Colors[colorScheme].redColor,
                          },
                        ],
                      ],
                    }),
                });
              }}
              onOptionsPress={() => handleQuestionOptions(item)}
              onUpvote={() => handleUpvote(item)}
              onDownvote={() => handleDownvote(item)}
              onRepostPress={() => handleRepostPress(item)}
            />
          ) : (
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
              reposted_post={item?.feed_type === obj.REPOST}
              created_by={item?.created_by}
              feed_obj_type={item?.feed_obj_type}
              feed_obj_id={item?.feed_obj_id}
              feed_obj={item?.feed_obj}
              from="profile"
              onOptionsPress={() => handlePostOptions(item)}
              onRepostPress={() => handleRepostPress(item)}
              onLikesPress={() => handleLikesPress(item)}
              onCommentsPress={() => handleCommentsPress(item)}
              videos={item.videos}
            />
          );
        }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          profileInfo?.is_blocked ? null : // Don't show empty state if user is blocked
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
                ? t("noPostsYet")
                : selectedTab === "questions"
                  ? t("noQuestionsYet")
                  : t("noRepostsYet")}
            </Text>
          </View>
        }
        keyExtractor={(item: any, index: number) =>
          item.id ? item.id.toString() : index.toString()
        }
        showsVerticalScrollIndicator={false}
      />
      
      {/* Unblock User Modal */}
      <UnblockUserModal
        visible={showUnblockModal}
        onClose={() => setShowUnblockModal(false)}
        onUnblock={handleUnblockUser}
        firstName={profileInfo?.first_name}
        lastName={profileInfo?.last_name}
        isLoading={isUnblocking}
      />
    </>
  );
}

// Main component that uses key to force remount when userId changes
export default function ProfileIndex() {
  const { id: userId, key: navKey } = useLocalSearchParams<{
    id: string;
    key?: string;
  }>();

  // Derived state approach - force fresh component key on prop change
  const [componentKey, setComponentKey] = useState(navKey || userId);

  // Force a fresh key immediately on prop change (React state flush race condition fix)
  if (componentKey !== (navKey || userId)) {
    setComponentKey(navKey || userId);
  }

  if (!userId) {
    return <ProfileSkeleton />;
  }

  // Use derived componentKey to force complete remount
  // This ensures fresh component instance every time, eliminating any stale data flash
  const uniqueKey = componentKey;

  return <AnotherUserProfileContent key={uniqueKey} userId={userId} />;
}
