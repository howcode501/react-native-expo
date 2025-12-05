import { NotificationItem } from "@/app/(main)/components/NotificationItem";
import NoPostIcon from "@/assets/svg/no-post-icon";
import { Flex } from "@/components/flex";
import Gutter from "@/components/Gutter";
import { NotificationsSkeleton } from "@/components/skeleton/notifications-skeleton";
import { TabScreenWrapper } from '@/components/TabScreenWrapper';
import { Colors } from "@/constants/Colors";
import { useAppDispatch } from "@/hooks/redux/useRedux";
// Removed complex iOS navigation hook - using simple React Native lifecycle
import { getMyNotifications } from "@/redux/slices/NotificationsSlice/asyncThunk";
import {
  selectLoading,
  selectNotificationsGrouped,
  selectNotificationsNext,
  selectTotalCount,
} from "@/redux/slices/NotificationsSlice/selectors";
import { clearUnreadNotifications, selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { useTranslation } from 'react-i18next';
import {
  RefreshControl,
  SectionList,
  Text,
  useColorScheme,
  View,
} from "react-native";
import { useSelector } from "react-redux";

export default function NotificationsScreen() {
  const { newNotifications, today, yesterday, last7Days, earlier } = useSelector(
    selectNotificationsGrouped,
  );
  const next = useSelector(selectNotificationsNext);
  const loading = useSelector(selectLoading);
  const totalCount = useSelector(selectTotalCount);
  const user = useSelector(selectUser);
  // const loading = useSelector(selectLoading);
  const dispatch = useAppDispatch();
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];
  const { i18n, t } = useTranslation();
  const [refreshing, setRefreshing] = useState(false);
  
  const fetchNotifications = useCallback(async () => {
    setRefreshing(true);
    try {
      await dispatch(getMyNotifications()).unwrap();
    } finally {
      setRefreshing(false);
    }
  }, [dispatch]);

  const fetchNextPage = useCallback(async () => {
    if (next && !loading) {
      await dispatch(getMyNotifications({ url: next })).unwrap();
    }
  }, [dispatch, next, loading]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Clear notification badge when screen is focused and cleanup on blur
  useFocusEffect(
    useCallback(() => {
      // Clear notification badge immediately when screen comes into focus
      dispatch(clearUnreadNotifications());
      
      return () => {
        // Simple cleanup on blur
        if (refreshing) {
          setRefreshing(false);
        }
      };
    }, [refreshing, dispatch])
  );

  // Format count for display (99+ for 100 or more)
  const formatCount = (count: number) => {
    return count > 99 ? "99+" : count.toString();
  };

  // Calculate earlier count from total minus today and yesterday
  const earlierCount = Math.max(0, totalCount - today.length - yesterday.length);

  // Memoize sections array to prevent unnecessary recalculations
  const sections = React.useMemo(() => [
    { title: t("settings.post.new"), data: newNotifications, count: newNotifications.length },
    { title: t("settings.post.today"), data: today, count: today.length },
    { title: t("settings.post.yesterday"), data: yesterday, count: yesterday.length },
    { title: t("settings.post.last_seven_days"), data: last7Days, count: last7Days.length },
    { title: t("settings.post.earlier"), data: earlier, count: earlierCount },
  ].filter((s) => s.data.length > 0), [
    t,
    newNotifications,
    today,
    yesterday, 
    last7Days,
    earlier,
    earlierCount
  ]);

  // Empty state component
  const EmptyNotifications = useCallback(
    () => (
      <Flex justifyContent={"center"} alignItems={"center"} style={{ flex: 1, paddingTop: 100 }}>
        <NoPostIcon color={colors.textColor} />
        <Gutter size={3} />
        <Text style={{ fontSize: 20, color: colors.textColor }}>
          {t('settings.post.noNotifications')}
        </Text>
      </Flex>
    ),
    [colors.textColor, t],
  );

  const handleNotifPress = useCallback((item: any) => {
    const rawType = item.ntf_type;
    let typePart = rawType.split("$")[0];
    const feed_type = rawType.split("$")[1].split("#")[0];
    const idPart = rawType.split("#")[1];
    const id = parseInt(idPart);
    let newTypePart = typePart;
    // const feed_type = typePart.split("/")[1];
    if (typePart.startsWith("user_tag/")) {
      typePart = typePart + "_" + feed_type;
    }
    switch (typePart) {
      case "saved_conf/commented":
        router.push({
          pathname: "/conf-preview",
          params: { confId: id, commentId: item.comment_id },
        });
        break;
      case "saved_conf/replied":
        router.push({
          pathname: "/conf-preview",
          params: { confId: id, replyId: item.reply_id },
        });
        break;
      case "saved_conf/reposted":
        router.push({
          pathname: "/post_preview",
          params: { postId: item.repost_id, feed_type: "repost" },
        });
        break;

      case "saved_conf_reaction/liked":
        router.push({ pathname: "/conf-preview", params: { confId: id } });
        break;
      case "question/answered":
        router.push({
          pathname: "/question-preview",
          params: {
            questionId: id,
            answerId: item.answer_id,
            openQuestionAnswers: "true",
          },
        });
        break;
      case "question/replied":
        router.push({
          pathname: "/question-preview",
          params: {
            questionId: id,
            replyId: item.reply_id,
            openQuestionAnswers: "true",
          },
        });
        break;
      case "rate_reaction/question_upvoted":
      case "rate_reaction/question_downvoted":
        router.push({
          pathname: "/question-preview",
          params: { questionId: id },
        });
        break;
      case "rate_reaction/answer_upvoted":
      case "rate_reaction/answer_downvoted":
        router.push({
          pathname: "/question-preview",
          params: {
            questionId: id,
            answerId: item.answer_id,
            openQuestionAnswers: "true",
          },
        });
        break;
      case "post/commented":
        router.push({
          pathname: "/post_preview",
          params: { postId: id, feed_type: "post", openComments: "true" },
        });
        break;
      case "post/replied":
        router.push({
          pathname: "/post_preview",
          params: {
            postId: id,
            feed_type: "post",
            openComments: "true",
          },
        });
        break;
      case "like_reaction/post":
      case "like_reaction/comment":
        router.push({
          pathname: "/post_preview",
          params: { postId: id, feed_type },
        });
        break;
      case "repost/created":
      case "like_reaction/reply":
        router.push({
          pathname: "/post_preview",
          params: {
            postId: id,
            feed_type,
          },
        });
        break;
      case "repost/commented":
      case "repost/replied":
        router.push({
          pathname: "/post_preview",
          params: {
            postId: id,
            feed_type: "repost",
            openComments: "true",
          },
        });
        break;
      case "friend_system/accepted":
        // Check if it's the current user's ID
        if (user?.id && user.id === item.from_user.id) {
          // Navigate to own profile
          router.push("/(main)/(profile)/userProfile/UserProfile");
        } else {
          // Navigate to other user's profile
          const timestamp = Date.now();
          router.push({
            pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
            params: { 
              id: item.from_user.id.toString(),
              key: `${item.from_user.id}-${timestamp}` // Force new instance
            },
          });
        }
        break;
      case "friend_system/sent":
        router.push("/(main)/network");
        break;
      case "user_tag/tagged_post":
      case "user_tag/tagged_post_commented_post":
      case "user_tag/tagged_post_liked_post":
      case "user_tag/tagged_post_reposted_post":
        router.push({
          pathname: "/post_preview",
          params: { 
            postId: id, 
            feed_type: "post",
            ...(item.comment_id && { commentId: item.comment_id })
          },
        });
        break;
      case "user_tag/tagged_repost":
      case "user_tag/tagged_post_commented_repost":
      case "user_tag/tagged_post_liked_repost":
      case "user_tag/tagged_post_reposted_repost":
        router.push({
          pathname: "/post_preview",
          params: { 
            postId: id, // Use the repost ID from the notification type, not item.post_id
            feed_type: "repost",
            ...(item.comment_id && { commentId: item.comment_id })
          },
        });
        break;
      case "user_tag/tagged_conf":
      case "user_tag/tagged_post_commented_conf":
      case "user_tag/tagged_post_liked_conf":
      case "user_tag/tagged_post_reposted_conf":
        router.push({
          pathname: "/conf-preview",
          params: { confId: id, commentId: item.comment_id },
        });
        break;
      case "user_tag/tagged_question":
      case "user_tag/tagged_post_commented_question":
      case "user_tag/tagged_post_liked_question":
      case "user_tag/tagged_post_reposted_question":
        router.push({
          pathname: "/question-preview",
          params: { questionId: id },
        });
        break;
      default:
        break;
    }
  }, [user?.id]);

  // Memoized render functions for better performance
  const renderNotificationItem = useCallback(({ item }: { item: any }) => (
    <NotificationItem item={item} onPress={() => handleNotifPress(item)} />
  ), [handleNotifPress]);

  const renderSectionHeaderMemo = useCallback(({ section: { title, count } }: { section: { title: string; count: number } }) => (
    <View
      style={{
        width: "100%",
        paddingVertical: 2,
        backgroundColor: colors.backgroundColor,
        paddingHorizontal: 10,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginVertical: 8,
          gap: 8,
        }}
      >
        <Text
          style={{
            fontWeight: "bold",
            fontSize: 14,
            color: colors.textColor,
          }}
        >
          {title}
        </Text>
        <View
          style={{
            backgroundColor: colorScheme === "light" ? colors.buttonBackgroundColor : "white",
            borderRadius: 12,
            minWidth: 24,
            height: 24,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 6,
          }}
        >
          <Text
            style={{
              color: colors.notificationRoundDigitColor,
              fontSize: 12,
              fontWeight: "bold",
            }}
          >
            {formatCount(count)}
          </Text>
        </View>
      </View>
    </View>
  ), [colors, colorScheme, formatCount]);

  // Show skeleton on first load when no data exists yet
  if (loading && sections.length === 0) {
    return <NotificationsSkeleton />;
  }

  // Show empty state when not loading and no notifications exist
  if (!loading && totalCount === 0 && sections.length === 0) {
    return (
      <TabScreenWrapper>
        <View style={{ flex: 1, backgroundColor: colors.backgroundColor }}>
          <EmptyNotifications />
        </View>
      </TabScreenWrapper>
    );
  }

  return (
    <TabScreenWrapper>
      <SectionList
        style={{ flex: 1, backgroundColor: colors.backgroundColor }}
        sections={sections}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderNotificationItem}
        renderSectionHeader={renderSectionHeaderMemo}
      contentContainerStyle={{ paddingVertical: 16 }}
      ListFooterComponent={<Gutter size={8} />}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={fetchNotifications}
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
      onEndReached={fetchNextPage}
      onEndReachedThreshold={0.5}
      // Performance optimizations
      removeClippedSubviews={true}
      initialNumToRender={10}
      maxToRenderPerBatch={5}
      windowSize={10}
      updateCellsBatchingPeriod={50}
      getItemLayout={undefined} // Let SectionList calculate automatically for sections
      legacyImplementation={false}
    />
    </TabScreenWrapper>
  );
}
