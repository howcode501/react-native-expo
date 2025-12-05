import { useScrollContext } from "@/app/(main)/_layout";
import { randomName } from "@/constants/feed/randomName";
import { useAppSelector } from "@/hooks/redux/useRedux";
import { UseParsed } from "@/hooks/text/usePased";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useCrypto } from "@/hooks/useCripto";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { copyToClipboard } from "@/utils/clipboard";
import { SmartImageSmall } from "@/utils/imageUtils/smartImageSmall";
import { shareLink } from "@/utils/share/shareLink";
import { useRouter } from "expo-router";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Animated, {
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { anonymousImages } from "../../assets/images/imagesAnonymousUsers/index";
import AutoWidthImage from "../auto_width_image";
import { ClickableText } from "../ClickableText";
import { DeletedPublication } from "../DeletedPublication";
import { FeedVideoPlayer } from "../FeedVideoPlayer";
import { PostFooter } from "../postFooter";
import PublicationHeader from "../PublicationHeader/PublicationHeader";
import { UrlPreviewOnly } from "../UrlPreviewOnly";
import { createFlatListContentStyle, createRepostMediaPadding, createStyles } from "./styles";

import {
  getConfById,
  getPostById,
  getQuestionById,
} from "@/axios/services/feedService";

interface RepostData {
  id?: number;
  content?: string;
  images?: string[];
  videos?: string[];
  created_date?: string;
  created_by?: {
    id?: number;
    first_name?: string;
    last_name?: string;
    avatar?: string;
    username?: string;
    name?: string;
  };
  likes?: {
    is_liked?: boolean;
    count?: number;
  };
  detailed_markdown?: any;
  feed_type?: string;
  last_liked_avatars?: string[];
  comments_count?: number;
  is_saved?: {
    saved?: boolean;
    id?: number | null;
  };
  reposts_count?: number;
  // For questions
  title?: string;
  answers_count?: number;
  rating?: {
    up?: number[];
    down?: number[];
  };
  // For confs (anonymous posts)
  region?: number;
}

export interface PostProps {
  avatar_url?: string;
  creator?: string;
  created_at: Date;
  media?: string[];
  videos?: string[];
  reposted_post?: boolean;
  content?: string;
  detailed_markdown?: any;
  likesCount?: number;
  commentsCount?: number;
  repostsCount?: number;
  isLiked?: boolean;
  onOptionsPress?: () => void;
  onLikesPress?: () => void;
  onCommentsPress?: () => void;
  onRepostPress?: () => void;
  onSave?: (
    id: number,
    feedType: string,
    isSaved: boolean,
    savedId: number,
  ) => void;
  id: number;
  feedType: string;
  isSaved: boolean;
  savedId: number | null;
  feed_obj_type: string;
  feed_obj_id: number;
  feed_obj?: RepostData; // New prop for embedded repost data
  from?: string;
  created_by?: {
    id: number;
    first_name?: string;
    last_name?: string;
    avatar?: string;
    username?: string;
  };
  disableOwnProfileNavigation?: boolean;
  isScrolling?: SharedValue<boolean>;
}

const Post: React.FC<PostProps> = memo(
  ({
    avatar_url,
    creator,
    created_at,
    content,
    detailed_markdown,
    likesCount,
    commentsCount,
    repostsCount,
    media,
    videos,
    isLiked = false,
    id,
    feedType,
    feed_obj_type,
    feed_obj_id,
    feed_obj, // New prop for embedded repost data
    onOptionsPress,
    onLikesPress,
    onCommentsPress,
    reposted_post,
    onRepostPress,
    isSaved,
    savedId,
    onSave,
    from,
    created_by,
    disableOwnProfileNavigation,
    isScrolling,
  }) => {
    const colorScheme = useColorScheme() ?? "dark";
    const { t } = useTranslation();
    const user = useAppSelector(selectUser);
    const styles = useMemo(() => createStyles(colorScheme), [colorScheme]);
    const [expanded, setExpanded] = useState(false);
    const [contentHeight, setContentHeight] = useState<number | null>(null);
    const [collapsedHeight, setCollapsedHeight] = useState<number | null>(null);
    const animatedHeight = useSharedValue(0);
    const [pendingExpand, setPendingExpand] = useState(false);
    const router = useRouter();
    const { encryptData } = useCrypto();
    const [repost, setRepost] = useState<RepostData>({});
    const [repostDeleted, setRepostDeleted] = useState(false);
    
    // Memoize video IDs to avoid recalculation on every render
    const videoId = useMemo(() => `${id}-${feedType}`, [id, feedType]);
    const questionRepostVideoId = useMemo(
      () => `${repost?.id || feed_obj_id}-repost-question`,
      [repost?.id, feed_obj_id]
    );
    const regularRepostVideoId = useMemo(
      () => `${repost?.id || feed_obj_id}-repost-post`,
      [repost?.id, feed_obj_id]
    );

    const onShare = useCallback(() => {
      if (feedType && id) {
        const encryptedId = encryptData(id);
        if (encryptedId) {
          shareLink({
            type: feedType,
            id: encryptedId,
          });
        }
      }
    }, [feedType, id, encryptData]);

    const toggleExpand = useCallback(() => {
      if (!expanded) {
        setPendingExpand(true);
        setExpanded(true);
      } else {
        const duration = isScrolling?.value ? 0 : 300;
        animatedHeight.value = withTiming(collapsedHeight ?? 0, {
          duration,
        });
        setExpanded(false);
      }
    }, [expanded, collapsedHeight, animatedHeight, isScrolling]);

    // Animated style for the content container
    const animatedStyle = useAnimatedStyle(() => ({
      height: animatedHeight.value,
    }));



    // Navigation to user profile
    // Use scroll context if available, otherwise fallback to null
    let setScrollDirection: ((direction: "up" | "down" | null) => void) | null =
      null;
    try {
      const scrollContext = useScrollContext();
      setScrollDirection = scrollContext.setScrollDirection;
    } catch (error) {
      // ScrollContext not available, that's okay
      setScrollDirection = null;
    }

    const handleUserPress = useCallback(() => {
      // If we're already on a profile page, don't navigate
      if (from === "profile") {
        return;
      }

      if (created_by?.id) {
        // If it's the current user, navigate to their own profile
        if (created_by.id === user?.id) {
          // Don't navigate to own profile if disabled
          if (disableOwnProfileNavigation) {
            return;
          }
          setScrollDirection?.(null); // Show bottom tab bar if context is available
          router.push("/(main)/(profile)/userProfile/UserProfile");
        } else {
          // Navigate to other user's profile with unique key to force remount
          setScrollDirection?.(null); // Show bottom tab bar if context is available
          const timestamp = Date.now();
          router.push({
            pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
            params: {
              id: created_by.id.toString(),
              key: `${created_by.id}-${timestamp}`, // Force new instance
            },
          });
        }
      } else {
      }
    }, [from, created_by, user?.id, disableOwnProfileNavigation, router, setScrollDirection]);

    // Navigation to repost user profile
    const handleRepostUserPress = useCallback(() => {
      if (feed_obj_type === "conf") {
        // Don't navigate for anonymous conference posts
        return;
      }

      // If we're already on a profile page, don't navigate
      if (from === "profile") {
        return;
      }

      if (repost?.created_by?.id) {
        // If it's the current user, navigate to their own profile (index)
        if (repost.created_by.id === user?.id) {
          // Don't navigate to own profile if disabled
          if (disableOwnProfileNavigation) {
            return;
          }
          setScrollDirection?.(null); // Show bottom tab bar if context is available
          router.push("/(main)/(profile)/userProfile/UserProfile");
        } else {
          // Navigate to other user's profile with unique key to force remount
          setScrollDirection?.(null); // Show bottom tab bar if context is available
          const timestamp = Date.now();
          router.push({
            pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
            params: {
              id: repost.created_by.id.toString(),
              key: `${repost.created_by.id}-${timestamp}`, // Force new instance
            },
          });
        }
      }
    }, [feed_obj_type, from, repost, user?.id, disableOwnProfileNavigation, router, setScrollDirection]);

    // Navigation to reposted content preview
    const handleRepostContentPress = useCallback(() => {
      if (!repost || repostDeleted) return;

      // Use repost.id if available from feed_obj, otherwise fallback to feed_obj_id
      const repostedId = (feed_obj?.id || feed_obj_id).toString();

      const navigationMap = {
        post: () => {
          router.push({
            pathname: "/post_preview",
            params: {
              postId: repostedId,
              feed_type: "post",
            },
          });
        },
        conf: () => {
          router.push({
            pathname: "/conf-preview",
            params: { confId: repostedId },
          });
        },
        question: () => {
          router.push({
            pathname: "/question-preview",
            params: { questionId: repostedId },
          });
        },
      };

      const navigationAction =
        navigationMap[feed_obj_type as keyof typeof navigationMap];
      if (navigationAction && typeof navigationAction === "function") {
        navigationAction();
      }
    }, [repost, repostDeleted, feed_obj, feed_obj_id, feed_obj_type, router]);

    const getAnonymousImage = useCallback((timestamp: Date) => {
      const date = new Date(timestamp);
      return date.getSeconds() % 25;
    }, []);

    const handleCopyPost = useCallback(() => {
      copyToClipboard(content || "");
    }, [content]);

    const handleCopyRepost = useCallback(() => {
      if (repost) {
        copyToClipboard(repost.content || "");
      }
    }, [repost]);

    useEffect(() => {
      if (reposted_post && feed_obj) {
        // Use the embedded feed_obj data directly instead of making GET requests
        setRepost(feed_obj);
        setRepostDeleted(false);
      } else if (reposted_post && !feed_obj) {
        // Fallback to old method if feed_obj is not provided (backwards compatibility)
        const getRepostrAction = {
          post: () => {
            getPostById(feed_obj_id)
              .then((res) => {
                setRepost(res.data);
                setRepostDeleted(false);
              })
              .catch((error) => {
                if (error.response?.status === 404) {
                  setRepostDeleted(true);
                  setRepost({});
                }
              });
          },
          conf: () => {
            getConfById(feed_obj_id)
              .then((res) => {
                setRepost(res.data);
                setRepostDeleted(false);
              })
              .catch((error) => {
                if (error.response?.status === 404) {
                  setRepostDeleted(true);
                  setRepost({});
                }
              });
          },
          question: () => {
            getQuestionById(feed_obj_id)
              .then((res) => {
                setRepost(res.data);
                setRepostDeleted(false);
              })
              .catch((error) => {
                if (error.response?.status === 404) {
                  setRepostDeleted(true);
                  setRepost({});
                }
              });
          },
        };

        const action =
          getRepostrAction[feed_obj_type as keyof typeof getRepostrAction];
        if (action && typeof action === "function") {
          action();
        } else {
          console.warn(
            `No repost action found for feed_obj_type: ${feed_obj_type}`,
          );
        }
      }
    }, [reposted_post, feed_obj, feed_obj_type, feed_obj_id]);

    useEffect(() => {
      if (collapsedHeight && !expanded) {
        animatedHeight.value = collapsedHeight;
      }
    }, [collapsedHeight]);

    // On expand, set the animated height to contentHeight only after it's measured
    useEffect(() => {
      if (expanded && contentHeight && pendingExpand) {
        const duration = isScrolling?.value ? 0 : 300;
        animatedHeight.value = withTiming(contentHeight, { duration });
        setPendingExpand(false);
      }
    }, [expanded, contentHeight, pendingExpand, isScrolling]);

    return (
      <View style={styles.container}>
        <View style={styles.mainRow}>
          {/* Avatar column - fixed width */}
          <View style={styles.avatarColumn}>
            <TouchableOpacity onPress={handleUserPress}>
              <SmartImageSmall imgKey={avatar_url} />
            </TouchableOpacity>
          </View>

          {/* Content column - flexible */}
          <View style={styles.contentColumn}>
            {/* Header row with name and options */}
            <PublicationHeader
              avatar={avatar_url}
              name={creator || ""}
              createdAt={created_at}
              onUserPress={handleUserPress}
              onOptionsPress={onOptionsPress}
              showOptions={true}
              hideAvatar={true}
              variant="primary"
            />
            <View style={styles.contentWrapper}>
              {reposted_post && (
                <View style={styles.repostIndicatorContainer}>
                  <View style={styles.repostVerticalLine} />
                  <View style={styles.repostHorizontalLine} />
                </View>
              )}
              {!collapsedHeight && (
                <Text
                  numberOfLines={5}
                  style={styles.hiddenCollapsedText}
                  onLayout={(e) =>
                    setCollapsedHeight(e.nativeEvent.layout.height)
                  }
                >
                  {content}
                </Text>
              )}
              {!contentHeight && (
                <Text
                  style={styles.hiddenFullText}
                  onLayout={(e) =>
                    setContentHeight(e.nativeEvent.layout.height)
                  }
                >
                  {content}
                </Text>
              )}
              <Animated.View
                style={[styles.animatedContentContainer, animatedStyle]}
              >
                <TouchableOpacity
                  onLongPress={handleCopyPost}
                  delayLongPress={500}
                  activeOpacity={1}
                >
                  <UseParsed
                    text={content || ""}
                    markdownList={detailed_markdown?.content || []}
                    isExpanded={expanded}
                    textStyle={styles.parsedTextStyle}
                    disableOwnProfileNavigation={disableOwnProfileNavigation}
                  />
                </TouchableOpacity>
              </Animated.View>
              {collapsedHeight &&
                contentHeight &&
                contentHeight > collapsedHeight && (
                  <TouchableOpacity onPress={toggleExpand}>
                    <Text style={styles.showMoreButton}>
                      {expanded
                        ? t("settings.post.showLess")
                        : t("settings.post.showMore")}
                    </Text>
                  </TouchableOpacity>
                )}
            </View>
            <View style={styles.mediaContainer}>
              {/* Show video if exists */}
              {videos && videos.length > 0 ? (
                <View>
                  <FeedVideoPlayer
                    videoUrl={videos[0]}
                    videoId={videoId}
                  />
                </View>
              ) : (
                <>
                  {/* Show URL preview first if no media exists */}
                  {(!media || media.length === 0) && content && (
                    <UrlPreviewOnly
                      text={content}
                      style={styles.urlPreviewStyle}
                    />
                  )}

                  {/* Show media if exists */}
                  {media && media.length > 0 && (
                    <View style={styles.imageListContainer}>
                      <FlatList
                        data={media}
                        horizontal={media.length > 1}
                        scrollEnabled={media.length > 1}
                        renderItem={({ item, index }) => (
                          <TouchableOpacity
                            key={index}
                            onPress={() =>
                              router.push({
                                pathname: "/media-player",
                                params: {
                                  uris: JSON.stringify(media),
                                  index: index,
                                  id: `${creator}-${created_at}-${index}`,
                                },
                              })
                            }
                          >
                            <AutoWidthImage
                              source={{ uri: item }}
                              isMultipleImages={media && media.length > 1}
                              totalImages={media?.length || 1}
                              allImageUrls={media || []}
                              style={styles.autoWidthImageStyle}
                            />
                          </TouchableOpacity>
                        )}
                        contentContainerStyle={createFlatListContentStyle(media.length, 8, 16, 'center')}
                        keyExtractor={(_, index) => index.toString()}
                        showsHorizontalScrollIndicator={false}
                      />
                    </View>
                  )}
                </>
              )}
            </View>

            {reposted_post && (
              <>
                {repostDeleted ? (
                  <DeletedPublication />
                ) : (
                  repost &&
                  (feed_obj_type === "conf" ||
                    repost.created_by ||
                    feed_obj_type === "question") && (
                    <>
                      {feed_obj_type === "question" ? (
                        // Question repost - styled like Question component without footer
                        <View style={styles.questionRepostContainer}>
                          <View style={styles.questionRepostInner}>
                            {/* Question Header */}
                            <View style={styles.questionRepostHeaderRow}>
                              <View style={styles.questionRepostAvatarColumn}>
                                <TouchableOpacity onPress={handleRepostUserPress}>
                                  <SmartImageSmall
                                    imgKey={repost?.created_by?.avatar}
                                  />
                                </TouchableOpacity>
                              </View>
                              <View style={styles.questionRepostContentColumn}>
                                <PublicationHeader
                                  avatar={repost?.created_by?.avatar}
                                  name={(() => {
                                    const author = repost?.created_by;
                                    if (!author) return "Unknown User";

                                    const firstName = author.first_name || "";
                                    const lastName = author.last_name || "";
                                    const fullName =
                                      `${firstName} ${lastName}`.trim();

                                    if (fullName) return fullName;
                                    return (
                                      author.username ||
                                      author.name ||
                                      "Unknown User"
                                    );
                                  })()}
                                  createdAt={new Date(repost.created_date || Date.now())}
                                  onUserPress={handleRepostUserPress}
                                  showOptions={false}
                                  hideAvatar={true}
                                  variant="repost"
                                />
                              </View>
                            </View>

                            {/* Question Content */}
                            <View style={styles.questionRepostContentContainer}>
                              {/* Question Title */}
                              <TouchableOpacity
                                onPress={handleRepostContentPress}
                                activeOpacity={0.7}
                              >
                                <Text style={styles.questionRepostTitle}>
                                  {repost.title}
                                </Text>
                              </TouchableOpacity>

                              {/* Separator line */}
                              <View style={styles.questionRepostSeparator} />

                              {/* Question Description */}
                              <TouchableOpacity
                                onPress={handleRepostContentPress}
                                onLongPress={handleCopyRepost}
                                delayLongPress={500}
                                activeOpacity={1}
                              >
                                <ClickableText
                                  text={repost.content || ""}
                                  numberOfLines={5}
                                  style={styles.questionRepostDescription}
                                />
                              </TouchableOpacity>
                            </View>

                            {/* Media for questions - Video or Images */}
                            {repost.videos && repost.videos.length > 0 ? (
                              <View>
                                <FeedVideoPlayer
                                  videoUrl={repost.videos[0]}
                                  videoId={questionRepostVideoId}
                                />
                              </View>
                            ) : (
                              repost.images &&
                              repost.images.length > 0 && (
                                <View style={styles.questionRepostImageContainer}>
                                  <FlatList
                                    data={repost.images}
                                    horizontal={repost.images.length > 1}
                                    scrollEnabled={repost.images.length > 1}
                                    renderItem={({ item, index }) => (
                                      <TouchableOpacity
                                        key={index}
                                        onPress={() =>
                                          router.push({
                                            pathname: "/media-player",
                                            params: {
                                              uris: JSON.stringify(
                                                repost.images,
                                              ),
                                              index: index,
                                              id: `${creator}-${created_at instanceof Date ? created_at.getTime() : Date.now()}-${index}`,
                                            },
                                          })
                                        }
                                      >
                                        <AutoWidthImage
                                          source={{ uri: item }}
                                          isMultipleImages={
                                            repost.images &&
                                            repost.images.length > 1
                                          }
                                          totalImages={
                                            repost.images?.length || 1
                                          }
                                          allImageUrls={repost.images || []}
                                          style={styles.regularRepostImageStyle}
                                        />
                                      </TouchableOpacity>
                                    )}
                                    contentContainerStyle={createFlatListContentStyle(
                                      repost.images.length,
                                      8,
                                      16,
                                      'center'
                                    )}
                                    keyExtractor={(_, index) =>
                                      index.toString()
                                    }
                                    showsHorizontalScrollIndicator={false}
                                  />
                                </View>
                              )
                            )}

                            {/* View Answers Button */}
                            <View style={styles.questionRepostViewAnswersContainer}>
                              <TouchableOpacity
                                onPress={handleRepostContentPress}
                                style={styles.questionRepostViewAnswersButton}
                              >
                                <Text
                                  numberOfLines={1}
                                  style={styles.questionRepostViewAnswersText}
                                >
                                  {t("view_answers")} (
                                  {repost.answers_count || 0})
                                </Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        </View>
                      ) : (
                        // Regular post/conf repost - keep existing layout
                        <View style={styles.regularRepostContainer}>
                          <View style={styles.regularRepostHeaderRow}>
                            <View style={styles.regularRepostAvatarColumn}>
                              {feed_obj_type === "conf" ? (
                                <Image
                                  source={
                                    anonymousImages[
                                      getAnonymousImage(
                                        new Date(
                                          repost?.created_date || Date.now(),
                                        ),
                                      ) as keyof typeof anonymousImages
                                    ]
                                  }
                                  style={styles.regularRepostAvatar}
                                />
                              ) : (
                                <TouchableOpacity onPress={handleRepostUserPress}>
                                  <SmartImageSmall
                                    imgKey={repost?.created_by?.avatar}
                                  />
                                </TouchableOpacity>
                              )}
                            </View>
                            <View style={styles.regularRepostContentColumn}>
                              <PublicationHeader
                                avatar={feed_obj_type === "conf" ? undefined : repost?.created_by?.avatar}
                                avatarImage={
                                  feed_obj_type === "conf"
                                    ? anonymousImages[
                                        getAnonymousImage(
                                          new Date(
                                            repost?.created_date || Date.now(),
                                          ),
                                        ) as keyof typeof anonymousImages
                                      ]
                                    : undefined
                                }
                                name={
                                  feed_obj_type === "conf"
                                    ? randomName[
                                        getAnonymousImage(
                                          new Date(
                                            repost?.created_date || Date.now(),
                                          ),
                                        )
                                      ]
                                    : (() => {
                                        const author = repost?.created_by;
                                        if (!author) return "Unknown User";

                                        const firstName = author.first_name || "";
                                        const lastName = author.last_name || "";
                                        const fullName =
                                          `${firstName} ${lastName}`.trim();

                                        if (fullName) return fullName;
                                        return (
                                          author.username ||
                                          author.name ||
                                          "Unknown User"
                                        );
                                      })()
                                }
                                createdAt={new Date(repost.created_date || Date.now())}
                                onUserPress={feed_obj_type === "conf" ? undefined : handleRepostUserPress}
                                showOptions={false}
                                hideAvatar={true}
                                variant="repost"
                              />
                            </View>
                          </View>

                          <TouchableOpacity
                            style={styles.regularRepostContentButton}
                            onPress={handleRepostContentPress}
                            onLongPress={handleCopyRepost}
                            delayLongPress={500}
                            activeOpacity={0.7}
                          >
                            <View style={styles.regularRepostContentTextWrapper}>
                              <ClickableText
                                text={repost.content || ""}
                                numberOfLines={5}
                                style={styles.regularRepostContentText}
                              />
                            </View>
                          </TouchableOpacity>

                          {/* Show URL preview for repost if no videos/images, or videos/images if they exist */}
                          <View style={styles.regularRepostMediaOuterContainer}>
                            {/* Show video if exists */}
                            {repost.videos && repost.videos.length > 0 ? (
                              <View>
                                <FeedVideoPlayer
                                  videoUrl={repost.videos[0]}
                                  videoId={regularRepostVideoId}
                                />
                              </View>
                            ) : (
                              <>
                                {/* Show URL preview first if no media exists */}
                                {(!repost.images ||
                                  repost.images.length === 0) &&
                                  repost.content && (
                                    <TouchableOpacity
                                      onPress={handleRepostContentPress}
                                      activeOpacity={0.7}
                                    >
                                      <UrlPreviewOnly
                                        text={repost.content}
                                        style={styles.repostUrlPreviewStyle}
                                      />
                                    </TouchableOpacity>
                                  )}

                                {/* Show media if exists - media should open media player, not navigate to preview */}
                                {repost.images && repost.images.length > 0 && (
                                  <View
                                    style={createRepostMediaPadding(
                                      (repost as any).images.length
                                    )}
                                  >
                                    <FlatList
                                      data={repost.images}
                                      horizontal={
                                        (repost as any).images.length > 1
                                      }
                                      scrollEnabled={
                                        (repost as any).images.length > 1
                                      }
                                      renderItem={({ item, index }) => (
                                        <TouchableOpacity
                                          key={index}
                                          onPress={() =>
                                            router.push({
                                              pathname: "/media-player",
                                              params: {
                                                uris: JSON.stringify(
                                                  (repost as any).images,
                                                ),
                                                index: index,
                                                id: `${creator}-${created_at instanceof Date ? created_at.getTime() : Date.now()}-${index}`,
                                              },
                                            })
                                          }
                                        >
                                          <AutoWidthImage
                                            source={{ uri: item }}
                                            isMultipleImages={
                                              repost &&
                                              (repost as any).images &&
                                              (repost as any).images.length > 1
                                            }
                                            totalImages={
                                              (repost as any).images?.length ||
                                              1
                                            }
                                            allImageUrls={
                                              (repost as any).images || []
                                            }
                                            style={styles.regularRepostImageStyle}
                                          />
                                        </TouchableOpacity>
                                      )}
                                      contentContainerStyle={createFlatListContentStyle(
                                        (repost as any).images.length,
                                        8,
                                        16,
                                        'center'
                                      )}
                                      keyExtractor={(_, index) =>
                                        index.toString()
                                      }
                                      showsHorizontalScrollIndicator={false}
                                    />
                                  </View>
                                )}
                              </>
                            )}
                          </View>
                        </View>
                      )}
                    </>
                  )
                )}
              </>
            )}

            {/* Action buttons section */}
            <PostFooter
              id={id}
              feedType={feedType}
              isLiked={isLiked}
              likesCount={likesCount || 0}
              commentsCount={commentsCount || 0}
              repostsCount={repostsCount || 0}
              isSaved={isSaved}
              savedId={savedId}
              from={from}
              onLikesPress={onLikesPress}
              onCommentsPress={onCommentsPress}
              onRepostPress={onRepostPress}
              onSaveCallback={onSave}
            />
          </View>
        </View>
      </View>
    );
  },
  (prevProps, nextProps) => {
    // Custom comparison function to prevent re-renders
    // Only compare data props, not callback functions
    return (
      prevProps.id === nextProps.id &&
      prevProps.feedType === nextProps.feedType &&
      prevProps.isLiked === nextProps.isLiked &&
      prevProps.likesCount === nextProps.likesCount &&
      prevProps.commentsCount === nextProps.commentsCount &&
      prevProps.repostsCount === nextProps.repostsCount &&
      prevProps.isSaved === nextProps.isSaved &&
      prevProps.savedId === nextProps.savedId &&
      prevProps.avatar_url === nextProps.avatar_url &&
      prevProps.creator === nextProps.creator &&
      prevProps.created_at === nextProps.created_at &&
      prevProps.content === nextProps.content &&
      prevProps.detailed_markdown === nextProps.detailed_markdown &&
      prevProps.media === nextProps.media &&
      prevProps.videos === nextProps.videos &&
      prevProps.feed_obj_type === nextProps.feed_obj_type &&
      prevProps.feed_obj_id === nextProps.feed_obj_id &&
      prevProps.feed_obj === nextProps.feed_obj &&
      prevProps.reposted_post === nextProps.reposted_post &&
      prevProps.from === nextProps.from &&
      prevProps.created_by === nextProps.created_by &&
      prevProps.disableOwnProfileNavigation === nextProps.disableOwnProfileNavigation
    );
  }
);

Post.displayName = "Post";

export default Post;
