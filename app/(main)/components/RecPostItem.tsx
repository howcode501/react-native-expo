import { anonymousImages } from "@/assets/images/imagesAnonymousUsers";
import ArrowRight from '@/assets/svg/arrow-right';
import AutoWidthImage from '@/components/auto_width_image';
import { ClickableText } from '@/components/ClickableText';
import { FeedVideoPlayer } from '@/components/FeedVideoPlayer';
import { Colors } from "@/constants/Colors";
import { randomName } from "@/constants/feed/randomName";
import { useColorScheme } from "@/hooks/useColorScheme";
import { useVideoVisibility } from '@/hooks/video/useVideoVisibility';
import { formatRelativeTime } from '@/utils/formatRelativeTime';
import { SmartImageSmall } from '@/utils/imageUtils/smartImageSmall';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from "react-i18next";
import { FlatList, Image, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

export const RecPostItem = ({item}: {item: any}) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const colors = Colors[colorScheme];
  const [expanded, setExpanded] = useState(false);
  const [contentHeight, setContentHeight] = useState<number | null>(null);
  const [collapsedHeight, setCollapsedHeight] = useState<number | null>(null);
  const animatedHeight = useSharedValue(0);
  const [pendingExpand, setPendingExpand] = useState(false);
  
  // Video visibility detection and control
  const {
    isVisible: isVideoVisible,
    onLayout: onVideoLayout,
    viewRef: videoViewRef,
  } = useVideoVisibility();

  // Helper function for anonymous images
  const getAnonymousImage = (timestamp: Date) => {
    const date = new Date(timestamp);
    return date.getSeconds() % 25;
  };

  // Check if this is a repost
  const isRepost = item.feed_type === 'repost';
  const repostData = isRepost ? item.feed_obj : null;

  const handleNavigateToPreview = () => {
    if (item.feed_type === "post" || item.feed_type === "repost") {
      router.push({
        pathname: "/post_preview",
        params: { postId: item.id, feed_type: item.feed_type },
      });
    } else if (item.feed_type === "conf") {
      router.push({
        pathname: "/conf-preview",
        params: { confId: item.id },
      });
    } else if (item.feed_type === "question") {
      router.push({
        pathname: "/question-preview",
        params: { questionId: item.id },
      });
    }
  };

  const toggleExpand = () => {
    if (!expanded) {
      setPendingExpand(true);
      setExpanded(true);
    } else {
      animatedHeight.value = withTiming(collapsedHeight ?? 0, {
        duration: 300,
      });
      setExpanded(false);
    }
  };

  // Animated style for the content container
  const animatedStyle = useAnimatedStyle(() => ({
    height: animatedHeight.value,
  }));

  useEffect(() => {
    if (collapsedHeight && !expanded) {
      animatedHeight.value = collapsedHeight;
    }
  }, [collapsedHeight]);

  // On expand, set the animated height to contentHeight only after it's measured
  useEffect(() => {
    if (expanded && contentHeight && pendingExpand) {
      animatedHeight.value = withTiming(contentHeight, { duration: 300 });
      setPendingExpand(false);
    }
  }, [expanded, contentHeight, pendingExpand]);
  
  return (
    <View
      style={{
        width: "100%",
        backgroundColor: colors.boxBackgroundColor,
        borderRadius: 20,
        paddingTop: 16,
        paddingBottom: 4,
        paddingHorizontal: 16,
      }}
    >
      <View style={{ width: "100%", flexDirection: "row", gap: 6 }}>
        {/* Avatar column - fixed width */}
        <View style={{ width: 40 }}>
          <TouchableOpacity onPress={handleNavigateToPreview}>
            <SmartImageSmall imgKey={item.created_by.avatar} />
          </TouchableOpacity>
        </View>

        {/* Content column - flexible */}
        <View style={{ flex: 1 }}>
          <TouchableOpacity
            style={{ width: "100%" }}
            onPress={handleNavigateToPreview}
          >
            {/* Header row with name, time and preview button */}
            <View
              style={{
                width: "100%",
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  justifyContent: "center",
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    gap: 6,
                    alignItems: "center",
                    flex: 1,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      color: colors.textColor,
                      fontWeight: "500",
                      fontSize: 14,
                      letterSpacing: 0.5,
                      flexShrink: 1,
                    }}
                  >
                    {item.created_by.first_name + " " + item.created_by.last_name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      color: colors.secondaryTextColor,
                      fontWeight: "300",
                      fontSize: 12,
                      letterSpacing: 0.5,
                      flexShrink: 0,
                    }}
                  >
                    {formatRelativeTime(new Date(item?.created_date), t)}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: colors.secondaryTextColor,
                  justifyContent: "center",
                  alignItems: "center",
                  borderRadius: 10,
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  flexDirection: "row",
                  gap: 6,
                  marginLeft: 8,
                }}
              >
                <Text style={{ fontSize: 14, color: colors.secondaryTextColor, fontWeight: "500" }}>
                  {t("preview")}
                </Text>
                <ArrowRight color={colors.secondaryTextColor} />
              </View>
            </View>

            {/* Content Section */}
            <View style={{ width: "97%", marginTop: 8 }}>
              {!isRepost && (
                <>
                  {/* Hidden text to measure collapsed height (5 lines) */}
                  {!collapsedHeight && (
                    <Text
                      numberOfLines={5}
                      style={{
                        position: "absolute",
                        opacity: 0,
                        fontWeight: "400",
                        fontSize: 14,
                        letterSpacing: 0.5,
                        width: "100%",
                      }}
                      onLayout={(e) => setCollapsedHeight(e.nativeEvent.layout.height)}
                    >
                      {item.content}
                    </Text>
                  )}
                  {/* Hidden text to measure full content height */}
                  {!contentHeight && (
                    <Text
                      style={{
                        position: "absolute",
                        opacity: 0,
                        fontWeight: "400",
                        fontSize: 14,
                        letterSpacing: 0.5,
                        width: "100%",
                      }}
                      onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
                    >
                      {item.content}
                    </Text>
                  )}
                  {/* Animated content container */}
                  <Animated.View
                    style={[{ overflow: "hidden", width: "100%" }, animatedStyle]}
                  >
                    <Text 
                      style={{
                        color: colors.textColor,
                        fontWeight: "400",
                        fontSize: 14,
                        letterSpacing: 0.5,
                      }}
                      numberOfLines={expanded ? undefined : 5}
                    >
                      {item.content}
                    </Text>
                  </Animated.View>
                  {/* Show more/less button */}
                  {collapsedHeight &&
                    contentHeight &&
                    contentHeight > collapsedHeight && (
                      <TouchableOpacity onPress={toggleExpand}>
                        <Text
                          style={{
                            color: colors.textColor,
                          fontWeight: "700",
                          fontSize: 12,
                          letterSpacing: 0.4,
                        }}
                      >
                        {expanded ? t("settings.post.showLess") : t("settings.post.showMore")}
                      </Text>
                    </TouchableOpacity>
                  )}
                </>
              )}
            </View>

            {/* Media Section - Videos and Images */}
            <View style={{ width: "100%", overflow: "hidden", marginTop: 8 }}>
              {!isRepost && item?.videos?.length > 0 ? (
                // Show video if exists
                <View ref={videoViewRef} onLayout={onVideoLayout}>
                  <FeedVideoPlayer
                    videoUrl={item.videos[0]}
                    videoId={`rec-post-${item.id}`}
                    isVisible={isVideoVisible}
                  />
                </View>
              ) : (
                <>
                  {!isRepost && item?.images?.length > 0 && (
                    <View style={{ paddingHorizontal: 0 }}>
                      <FlatList
                        data={item.images}
                        horizontal={item.images.length > 1}
                        scrollEnabled={item.images.length > 1}
                        renderItem={({ item: imageUri, index: imgIndex }) => (
                          <TouchableOpacity
                            key={imgIndex}
                            onPress={() =>
                              router.push({
                                pathname: '/media-player',
                                params: {
                            uris: JSON.stringify(item.images),
                            index: imgIndex,
                            id: `${item?.created_by?.first_name}-${new Date(item?.created_date).getTime()}-${imgIndex}`,
                          },
                        })
                      }
                    >
                      <AutoWidthImage 
                        source={{ uri: imageUri }} 
                        isMultipleImages={item.images && item.images.length > 1}
                        totalImages={item.images?.length || 1}
                        allImageUrls={item.images || []}
                        style={{ borderRadius: 10 }} 
                      />
                    </TouchableOpacity>
                  )}
                  contentContainerStyle={{ 
                    gap: item.images.length > 1 ? 8 : 0, 
                    paddingHorizontal: item.images.length > 1 ? 8 : 0,
                    paddingBottom: 16,
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                  keyExtractor={(_, index) => index.toString()}
                  showsHorizontalScrollIndicator={false}
                      />
                    </View>
                  )}
                </>
              )}
            </View>
          </TouchableOpacity>

          {/* Repost Content Section - EXACT Feed Structure */}
          {isRepost && repostData && (
            <>
              {item.feed_obj_type === 'question' ? (
                // Question repost - styled like Question component without footer
                <TouchableOpacity 
                  style={{ 
                    width: "100%", 
                    paddingTop: 0, 
                    paddingHorizontal: 8,
                    marginTop: 0,
                  }}
                  onPress={() => router.push({
                    pathname: "/post_preview",
                    params: { postId: item.id, feed_type: item.feed_type },
                  })}
                >
                  <View
                    style={{
                      width: "100%",
                      backgroundColor: colors.boxBackgroundColor,
                      borderRadius: 20,
                      gap: 16,
                      padding: 16,
                    }}
                  >
                    {/* Question Header */}
                    <View
                      style={{
                        width: "100%",
                        flexDirection: "row",
                        gap: 10,
                        height: 40,
                        alignItems: "center",
                      }}
                    >
                      <SmartImageSmall imgKey={repostData?.created_by?.avatar} />
                      <View
                        style={{
                          height: "100%",
                          gap: 2,
                          justifyContent: "center",
                          flex: 1,
                        }}
                      >
                        <Text
                          numberOfLines={1}
                          style={{
                            color: colors.textColor,
                            fontWeight: 500,
                            fontSize: 14,
                            letterSpacing: 0.5,
                            width: "100%",
                            opacity: 0.7,
                          }}
                        >
                          {(() => {
                            const author = repostData?.created_by;
                            if (!author) return 'Unknown User';
                            
                            const firstName = author.first_name || '';
                            const lastName = author.last_name || '';
                            const fullName = `${firstName} ${lastName}`.trim();
                            
                            if (fullName) return fullName;
                            return author.username || author.name || 'Unknown User';
                          })()}
                        </Text>
                        <Text
                          numberOfLines={1}
                          style={{
                            color: colors.secondaryTextColor,
                            fontWeight: 300,
                            fontSize: 12,
                            letterSpacing: 0.5,
                            width: "100%",
                          }}
                        >
                          {repostData.created_date ? formatRelativeTime(new Date(repostData.created_date), t) : ''}
                        </Text>
                      </View>
                    </View>

                    {/* Question Content */}
                    <View style={{ width: "100%", gap: 8 }}>
                      {/* Question Title */}
                      <Text
                        style={{
                          color: colors.textColor,
                          fontWeight: 700,
                          fontSize: 22,
                          letterSpacing: 0.5,
                        }}
                      >
                        {repostData.title}
                      </Text>
                      
                      {/* Separator line */}
                      <View
                        style={{
                          width: "100%",
                          height: 1,
                          backgroundColor: colors.tabBarInactiveTintColor,
                        }}
                      />
                      
                      {/* Question Description */}
                      <ClickableText
                        text={repostData.content || ''}
                        numberOfLines={5}
                        style={{
                          color: colors.textColor,
                          fontWeight: 400,
                          fontSize: 14,
                          letterSpacing: 0.5,
                        }}
                      />
                    </View>

                    {/* Question Images */}
                    {repostData.images && repostData.images.length > 0 && (
                      <View style={{ width: "100%", overflow: "hidden" }}>
                        <FlatList
                          data={repostData.images}
                          horizontal={repostData.images.length > 1}
                          scrollEnabled={repostData.images.length > 1}
                          renderItem={({ item: imageUri, index: imgIndex }) => (
                            <TouchableOpacity
                              key={imgIndex}
                              onPress={() =>
                                router.push({
                                  pathname: "/media-player",
                                  params: {
                                    uris: JSON.stringify(repostData.images),
                                    index: imgIndex,
                                    id: `${item?.created_by?.first_name}-${new Date(item?.created_date).getTime()}-${imgIndex}`,
                                  },
                                })
                              }
                            >
                              <AutoWidthImage
                                source={{ uri: imageUri }}
                                isMultipleImages={repostData.images && repostData.images.length > 1}
                                totalImages={repostData.images?.length || 1}
                                allImageUrls={repostData.images || []}
                                style={{ borderRadius: 10 }}
                              />
                            </TouchableOpacity>
                          )}
                          contentContainerStyle={{ 
                            gap: 6,
                            justifyContent: repostData.images && repostData.images.length === 1 ? 'center' : 'flex-start',
                            alignItems: 'center'
                          }}
                          keyExtractor={(_, index) => index.toString()}
                          showsHorizontalScrollIndicator={false}
                        />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ) : (
                // Regular post/conf repost - keep existing layout
                <TouchableOpacity 
                  style={{ width: "100%", paddingTop: 12, gap: 6 }}
                  onPress={() => router.push({
                    pathname: "/post_preview",
                    params: { postId: item.id, feed_type: item.feed_type },
                  })}
                >
                  <View
                    style={{
                      width: "100%",
                      flexDirection: "row",
                      gap: 6,
                      paddingLeft: 20,
                      alignItems: "center",
                      opacity: 0.7,
                    }}
                  >
                    {item.feed_obj_type === 'conf' ? (
                      <Image
                        source={
                          anonymousImages[
                            getAnonymousImage(new Date(repostData?.created_date || Date.now())) as keyof typeof anonymousImages
                          ]
                        }
                        style={{
                          width: 32,
                          height: 32,
                          objectFit: "cover",
                          borderRadius: 16,
                        }}
                      />
                    ) : (
                      <SmartImageSmall imgKey={repostData?.created_by?.avatar} />
                    )}

                    <Text
                      numberOfLines={1}
                      style={{
                        color: colors.textColor,
                        fontWeight: 500,
                        fontSize: 14,
                        letterSpacing: 0.5,
                        flex: 1,
                      }}
                    >
                      {item.feed_obj_type === 'conf' ? (
                        randomName[getAnonymousImage(new Date(repostData?.created_date || Date.now()))]
                      ) : (
                        (() => {
                          const author = repostData?.created_by;
                          if (!author) return 'Unknown User';
                          
                          const firstName = author.first_name || '';
                          const lastName = author.last_name || '';
                          const fullName = `${firstName} ${lastName}`.trim();
                          
                          if (fullName) return fullName;
                          return author.username || author.name || 'Unknown User';
                        })()
                      )}
                    </Text>
                  </View>
                  
                  <View style={{ width: "100%", gap: 6, opacity: 0.7, paddingLeft: 20 }}>
                    <ClickableText
                      text={repostData.content || ''}
                      numberOfLines={5}
                      style={{
                        color: colors.textColor,
                        fontWeight: 500,
                        fontSize: 14,
                        letterSpacing: 0.5,
                        width: "96%",
                      }}
                    />
                  </View>
                  
                  {/* Show media if exists for post/conf reposts - EXACT FEED LOGIC */}
                  {repostData.images && repostData.images.length > 0 && (
                    <View style={{ paddingHorizontal: repostData.images.length === 1 ? 16 : 0 }}>
                      <FlatList
                        data={repostData.images}
                        horizontal={repostData.images.length > 1}
                        scrollEnabled={repostData.images.length > 1}
                        renderItem={({ item: imageUri, index: imgIndex }) => (
                          <TouchableOpacity
                            key={imgIndex}
                            onPress={() =>
                              router.push({
                                pathname: "/media-player",
                                params: {
                                  uris: JSON.stringify(repostData.images),
                                  index: imgIndex,
                                  id: `${item?.created_by?.first_name}-${new Date(item?.created_date).getTime()}-${imgIndex}`,
                                },
                              })
                            }
                          >
                            <AutoWidthImage
                              source={{ uri: imageUri }}
                              isMultipleImages={repostData.images && repostData.images.length > 1}
                              totalImages={repostData.images?.length || 1}
                              allImageUrls={repostData.images || []}
                              style={{ borderRadius: 10 }}
                            />
                          </TouchableOpacity>
                        )}
                        contentContainerStyle={{ 
                          gap: repostData.images.length > 1 ? 8 : 0,
                          paddingLeft: repostData.images.length > 1 ? 20 : 0,
                          paddingRight: repostData.images.length > 1 ? 8 : 0,
                          justifyContent: repostData.images.length === 1 ? 'center' : 'flex-start',
                        }}
                        keyExtractor={(_, index) => index.toString()}
                        showsHorizontalScrollIndicator={false}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </View>
    </View>
  );
}
