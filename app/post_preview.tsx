import {
  useAnswersBottomSheetContext,
  useCommentsBottomSheetContext,
  useFeedOptionsBottomSheetContext,
  useLikesBottomSheetContext,
  useReportBottomSheetContext,
  useRepostBottomSheetContext,
} from "@/app/_layout";
import DeleteOutlinedIcon from "@/assets/svg/delete_outlined";
import EditIcon from "@/assets/svg/edit-icon";
import IonShareOutline from "@/assets/svg/ion_share_outline";
import ReportIcon from "@/assets/svg/report";
import {
  deletePost,
  deleteRepost,
} from "@/axios/services/feedService";
import Post from "@/components/Post";
import PostPreviewSkeleton from "@/components/skeleton/post-preview-skeleton";
import RepostPreviewSkeleton from "@/components/skeleton/repost-preview-skeleton";
import { Colors } from "@/constants/Colors";
import { obj } from "@/constants/feed/actions";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useCrypto } from "@/hooks/useCripto";
import { useLike } from "@/hooks/uselike";
import { useSaved } from "@/hooks/useSaved";
import {
  getCommentsThunk,
  getLikesThunk,
  getRepostPostCommentsThunk,
  refreshMixedFeedsThunk,
} from "@/redux/slices/feedSlice/asyncthunk";
import {
  setCleanComments,
  setFeedTypeObj,
  setPostId,
} from "@/redux/slices/feedSlice/FeedSlice";
import {
  getPostByIdThunk,
  getRepostByIdThunk,
} from "@/redux/slices/postsSlice/asyncThunk";
import {
  selectLoading,
  selectPostById,
  selectRepostById,
} from "@/redux/slices/postsSlice/PostsSlice";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { getMixedFeed } from "@/redux/slices/SearchSlice/asyncThunk";
import { shareLink } from "@/utils/share/shareLink";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";
import { useSelector } from "react-redux";

export default function PostPreview() {
  const {
    postId,
    feed_type,
    openComments: openCommentsParam,
  } = useLocalSearchParams<{
    postId: string;
    feed_type: string;
    openComments?: string;
  }>();

  const dispatch = useAppDispatch();
  const post = useSelector(selectPostById);
  const repost = useSelector(selectRepostById);
  const item = feed_type === "post" ? post : repost;
  const user = useAppSelector(selectUser);
  const colorScheme = useColorScheme() ?? "dark";
  const { t } = useTranslation();
  const colors = Colors[colorScheme];
  const loading = useSelector(selectLoading);
  const { encryptData } = useCrypto();

  const { openFeedOptions, closeFeedOptions } = useFeedOptionsBottomSheetContext();
  const { openLikes } = useLikesBottomSheetContext();
  const { openComments } = useCommentsBottomSheetContext();
  const { openAnswers } = useAnswersBottomSheetContext();
  const { openRepost } = useRepostBottomSheetContext();
  const { openReport } = useReportBottomSheetContext();
  const updateLikes = useLike();
  const { saved } = useSaved();
  
  // Add state to track if comments have been opened initially
  const [hasOpenedCommentsInitially, setHasOpenedCommentsInitially] = useState(false);

  // Save handler for both posts and reposts
  const handleSave = (id: number, feedType: string, isSaved: boolean, savedId: number | null) => {
    saved({
      id: id,
      feedType: feedType,
      isSaved: isSaved,
      savedId: savedId,
      forceRouteName: "post_preview"
    });
  };

  useEffect(() => {
    if (postId) {
      if (feed_type === "post") {
        dispatch(getPostByIdThunk(+postId));
      } else if (feed_type === "repost") {
        dispatch(getRepostByIdThunk(+postId));
      }
    }
  }, [postId]);

  useEffect(() => {
    if (!item?.id || hasOpenedCommentsInitially) return;
    if (openCommentsParam === "true") {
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
      setHasOpenedCommentsInitially(true);
    }
  }, [item?.id, openCommentsParam, hasOpenedCommentsInitially]);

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
    openReport({
      items: [
        { label: t("reporting.option_1"), needsDescription: false },
        { label: t("reporting.option_2"), needsDescription: false },
        { label: t("reporting.option_3"), needsDescription: false },
        { label: t("reporting.option_4"), needsDescription: false },
        { label: t("reporting.option_5"), needsDescription: false },
        { label: t("reporting.option_6"), needsDescription: false },
        { label: t("reporting.option_7"), needsDescription: true },
      ],
      publication: {
        id: item.id,
        feed_type: item.feed_type,
      },
    });
  };

  const handleEdit = (item: any) => {
    closeFeedOptions();
    if (item.feed_type === "post") {
      router.push({
        pathname: "/edit_post",
        params: { postId: item.id },
      });
    } else if (item.feed_type === "repost") {
      openRepost({ post: item, type: "edit" });
    }
  };

  const handleDelete = async (item: any) => {
    closeFeedOptions();
    try {
      if (item.feed_type === "post") {
        await deletePost(item.id);
      } else if (item.feed_type === "repost") {
        await deleteRepost(item.id);
      }
      
      // Refresh the feed to remove the deleted item
      dispatch(refreshMixedFeedsThunk());
      
      // Refresh search recommendations to remove the deleted item
      dispatch(getMixedFeed());
      
      // Navigate back after successful deletion
      router.back();
    } catch (error) {
      // TODO: Show error message to user
    }
  };

  const onLikes = (item: any) => {
    // Only open likes bottom sheet if there are actual likes
    const likesCount = item?.likes?.count || 0;
    
    if (likesCount > 0) {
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
    } else {
      // If no likes, trigger like action instead
      const feedObjectType = item.feed_type === obj.REPOST ? obj.REPOST : obj.POST;
      updateLikes({
        obj: feedObjectType,
        isLiked: item?.likes?.is_liked || false, // Pass current state, not toggled
        itemId: item.id,
        from: "post_preview" // Make sure it matches the route name exactly
      });
    }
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
    openComments({ post: item, comments: [] });
  };

  return (
    <ScrollView 
      style={{ backgroundColor: colors.backgroundColor }}
      contentContainerStyle={{ paddingVertical: 16 }}
      showsVerticalScrollIndicator={false}
    >
      {loading ? (
        feed_type === "repost" ? <RepostPreviewSkeleton /> : <PostPreviewSkeleton />
      ) : !item || !item.id ? (
        feed_type === "repost" ? <RepostPreviewSkeleton /> : <PostPreviewSkeleton />
      ) : (
        <Post
          avatar_url={item?.created_by?.avatar}
          creator={`${item?.created_by?.first_name} ${item?.created_by?.last_name}`}
          created_at={item?.created_date}
          commentsCount={item?.comments_count}
          repostsCount={item?.reposts_count}
          likesCount={item?.likes?.count || 0}
          isLiked={item?.likes?.is_liked || false}
          content={item?.content}
          detailed_markdown={item?.detailed_markdown}
          media={item?.images}
          feedType={item?.feed_type}
          feed_obj_type={item?.feed_obj_type || item?.feed_type}
          feed_obj_id={item?.feed_obj_id || item?.id}
          feed_obj={item?.feed_obj}
          id={item?.id}
          isSaved={item?.is_saved?.saved}
          savedId={item?.is_saved?.id}
          reposted_post={item?.feed_type === obj.REPOST && item}
          created_by={item?.created_by}
          from="post_preview"
          videos={item.videos}
          onSave={(id, feedType, isSaved, savedId) => handleSave(id, feedType, isSaved, savedId)}
          onLikesPress={() => {
            // Only open likes bottom sheet if there are actual likes
            const likesCount = item?.likes?.count || 0;
            
            if (likesCount > 0) {
              onLikes(item);
            }
            // If no likes, let the Post component handle the like action internally
          }}
          onOptionsPress={() => {
            // Check if current user is the creator of the publication
            const isMyPublication = item?.created_by?.id === user?.id;

            // Build button groups conditionally
            const firstGroup = [];

            // Only add edit button if it's the user's own publication
            if (isMyPublication) {
              firstGroup.push({
                icon: (
                  <EditIcon color={Colors[colorScheme].textColor} />
                ),
                label: t("edit.edit"),
                onPress: () => handleEdit(item),
              });
            }

            firstGroup.push({
              icon: (
                <IonShareOutline color={Colors[colorScheme].textColor} />
              ),
              label: t("share"),
              onPress: () => handleShare(item),
            });

            const secondGroup = [];

            // Only add report button if it's NOT the user's own publication
            if (!isMyPublication) {
              secondGroup.push({
                icon: <ReportIcon color={Colors[colorScheme].redColor} />,
                label: t("settings.settings.report_problem.report"),
                onPress: () => handleReport(item),
                labelColor: Colors[colorScheme].redColor,
              });
            }

            // Only add delete button if it's the user's own publication
            if (isMyPublication) {
              secondGroup.push({
                icon: (
                  <DeleteOutlinedIcon
                    color={Colors[colorScheme].redColor}
                  />
                ),
                label: t("settings.delete_account.delete"),
                onPress: () => handleDelete(item),
                labelColor: Colors[colorScheme].redColor,
              });
            }

            openFeedOptions({
              buttonGroups: [firstGroup, secondGroup],
            });
          }}
          onRepostPress={() => openRepost({ post: item })}
          onCommentsPress={() => onComment(item)}
        />
      )}
    </ScrollView>
  );
}
