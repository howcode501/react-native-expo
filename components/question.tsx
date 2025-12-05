 
import { useScrollContext } from "@/app/(main)/_layout";
import DownvoteIcon from '@/assets/svg/downvote';
import RepostIcon from '@/assets/svg/repost';
import SaveActiveIcon from '@/assets/svg/save_active';
import SaveOutlinedIcon from '@/assets/svg/save_outlined';
import UpvoteIcon from '@/assets/svg/upvote';
import { Colors } from '@/constants/Colors';
import { UseParsed } from '@/hooks/text/usePased';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useCrypto } from '@/hooks/useCripto';
import { useSaved } from '@/hooks/useSaved';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { copyToClipboard } from "@/utils/clipboard";
import { SmartImageSmall } from "@/utils/imageUtils/smartImageSmall";
import { shareLink } from '@/utils/share/shareLink';
import { useRouter } from 'expo-router';
import React, { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
    SharedValue,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import { useSelector } from 'react-redux';
import AutoWidthImage from './auto_width_image';
import PublicationHeader from './PublicationHeader/PublicationHeader';
import { UrlPreviewOnly } from './UrlPreviewOnly';
 

interface QuestionProps {
  avatar_url?: string;
  creator?: string;
  created_at?: Date;
  media?: string[];
  title?: string;
  description?: string;
  detailed_markdown?: { content: any[] };
  upvotesCount: number;
  downvotesCount: number;
  answersCount?: number;
  repostsCount?: number;
  isUpvoted?: boolean;
  isDownvoted?: boolean;
  onOptionsPress?: () => void;
  onUpvotesPress?: () => void;
  onDownvotesPress?: () => void;
  onAnswersPress?: () => void;
  onRepostPress?: () => void;
  onUpvote?: () => void;
  onDownvote?: () => void;
  id: number;
  feedType: string;
  isSaved: boolean;
  savedId: number | null;
  onSavedPress: (id: number, feedType: string, isSaved: boolean, savedId: number | null) => void;
  created_by?: { id: number; first_name: string; last_name: string; avatar?: string };
  from?: string;
  disableOwnProfileNavigation?: boolean;
  isScrolling?: SharedValue<boolean>;
}

const Question: React.FC<QuestionProps> = memo(({
  avatar_url,
  media,
  creator,
  created_at,
  title,
  description,
  detailed_markdown,
  upvotesCount,
  downvotesCount,
  answersCount,
  repostsCount,
  isUpvoted = false,
  isDownvoted = false,
  onOptionsPress,
  onUpvotesPress,
  onDownvotesPress,
  onAnswersPress,
  onUpvote,
  onDownvote,
  onRepostPress,
  id,
  feedType,
  isSaved,
  savedId,
  onSavedPress,
  created_by,
  from,
  disableOwnProfileNavigation,
  isScrolling,
}) => {
  const colorScheme = useColorScheme() ?? "dark";
  const { t } = useTranslation();
  const router = useRouter();
  const { saved } = useSaved();
  const { encryptData } = useCrypto();
  const user = useSelector(selectUser);
  
  // State for show more/less functionality
  const [expanded, setExpanded] = useState(false);
  const [contentHeight, setContentHeight] = useState<number | null>(null);
  const [collapsedHeight, setCollapsedHeight] = useState<number | null>(null);
  const animatedHeight = useSharedValue(0);
  const [pendingExpand, setPendingExpand] = useState(false);

  // Toggle function for expand/collapse
  const toggleExpand = () => {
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
  };

  // Animated style for the content container
  const animatedStyle = useAnimatedStyle(() => {
    return {
      height: animatedHeight.value,
    };
  });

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
  
  // Use scroll context if available, otherwise fallback to null
  let setScrollDirection: ((direction: 'up' | 'down' | null) => void) | null = null;
  try {
    const scrollContext = useScrollContext();
    setScrollDirection = scrollContext.setScrollDirection;
  } catch (error) {
    // ScrollContext not available, that's okay
    setScrollDirection = null;
  }

  const handleUserPress = () => {
    // If we're already on a profile page, don't navigate
    if (from === "profile") {
      return;
    }
    
    if (created_by?.id) {
      if (created_by.id === user?.id) {
        // Don't navigate to own profile if disabled
        if (disableOwnProfileNavigation) {
          return;
        }
        // Navigate to own profile
        setScrollDirection?.(null); // Show bottom tab bar if context is available
        router.push('/(main)/(profile)/userProfile/UserProfile');
      } else {
        // Navigate to other user's profile with unique key to force remount
        setScrollDirection?.(null); // Show bottom tab bar if context is available
        const timestamp = Date.now();
        router.push({
          pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
          params: { 
            id: created_by.id.toString(),
            key: `${created_by.id}-${timestamp}` // Force new instance
          },
        });
      }
    }
  };

  const onShare = () => {
    if (feedType && id) {
      const encryptedId = encryptData(id);
      if (encryptedId) {
        shareLink({
          type: feedType,
          id: encryptedId,
        });
      }
    }
  };

  const handleCopyQuestion = () => {
    const fullContent = `${title || ''}\n\n${description || ''}`.trim();
    copyToClipboard(fullContent);
  };
 
  const onSendPress = () => {
    saved({
      id: id,
      feedType: feedType,
      isSaved: isSaved,
      savedId: savedId,
    });
  };
 

  return (
    <View
      style={{
        width: "100%",
        backgroundColor: Colors[colorScheme].boxBackgroundColor,
        borderRadius: 20,
        padding: 16,
      }}
    >
      <View style={{ width: "100%", flexDirection: "row", gap: 6 }}>
        {/* Avatar column - fixed width */}
        <View style={{ width: 40 }}>
          <TouchableOpacity onPress={handleUserPress}>
            <SmartImageSmall imgKey={avatar_url} />
          </TouchableOpacity>
        </View>

        {/* Content column - flexible */}
        <View style={{ flex: 1, gap: 16 }}>
          {/* Header row with name and options */}
          <PublicationHeader
            avatar={avatar_url}
            name={creator || ""}
            createdAt={created_at ? (created_at instanceof Date ? created_at : new Date(created_at)) : new Date()}
            onUserPress={handleUserPress}
            onOptionsPress={onOptionsPress}
            showOptions={true}
            hideAvatar={true}
            variant="primary"
          />

          {/* Media section */}
          <View style={{ width: "100%", overflow: "hidden" }}>
        {/* Show URL preview first if no media exists */}
        {(!media || media.length === 0) && description && (
          <UrlPreviewOnly
            text={description}
            style={{ marginBottom: 0, marginHorizontal: 16 }}
          />
        )}
        
        {/* Show media if exists */}
        {media && media.length > 0 && (
          <FlatList
            data={media}
            horizontal
            renderItem={({ item, index }) => (
              <TouchableOpacity
                key={index}
                onPress={() =>
                  router.push({
                    pathname: "/media-player",
                    params: {
                      uris: JSON.stringify(media),
                      index: index,
                      id: `${creator}-${created_at instanceof Date ? created_at.getTime() : Date.now()}-${index}`,
                    },
                  })
                }
              >
                <AutoWidthImage
                  source={{ uri: item }}
                  isMultipleImages={media && media.length > 1}
                  totalImages={media?.length || 1}
                  allImageUrls={media || []}
                  style={{ borderRadius: 10 }}
                />
              </TouchableOpacity>
            )}
            contentContainerStyle={{ 
              gap: 6,
              justifyContent: media && media.length === 1 ? 'center' : 'flex-start',
              alignItems: 'center'
            }}
            keyExtractor={(_, index) => index.toString()}
            showsHorizontalScrollIndicator={false}
          />
        )}
          </View>

          {/* Title and description section */}
          <View style={{ width: "100%", gap: 8 }}>
        <Text
          style={{
            color: Colors[colorScheme].textColor,
            fontWeight: 700,
            fontSize: 22,
            letterSpacing: 0.5,
          }}
        >
          {title}
        </Text>
        <View
          style={{
            width: "100%",
            height: 1,
            backgroundColor: Colors[colorScheme].tabBarInactiveTintColor,
          }}
        />
        {/* Hidden text to measure collapsed height (5 lines) */}
        {!collapsedHeight && (
          <Text
            numberOfLines={5}
            style={{
              position: "absolute",
              opacity: 0,
              color: Colors[colorScheme].textColor,
              fontSize: 14,
              letterSpacing: 0.5,
              width: "100%",
            }}
            onLayout={(e) => setCollapsedHeight(e.nativeEvent.layout.height)}
          >
            {description || ''}
          </Text>
        )}
        {/* Hidden text to measure full content height */}
        {!contentHeight && (
          <Text
            style={{
              position: "absolute",
              opacity: 0,
              color: Colors[colorScheme].textColor,
              fontSize: 14,
              letterSpacing: 0.5,
              width: "100%",
            }}
            onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
          >
            {description || ''}
          </Text>
        )}
        {/* Animated content container */}
        <Animated.View
          style={[{ overflow: "hidden", width: "100%" }, animatedStyle]}
        >
          <TouchableOpacity
            onLongPress={handleCopyQuestion}
            delayLongPress={500}
            activeOpacity={1}
          >
            <UseParsed
              text={description || ''}
              markdownList={detailed_markdown?.content || []}
              isExpanded={expanded}
              textStyle={{
                color: Colors[colorScheme].textColor,
                fontWeight: 400,
                fontSize: 14,
                letterSpacing: 0.5,
              }}
              disableOwnProfileNavigation={disableOwnProfileNavigation}
            />
          </TouchableOpacity>
        </Animated.View>
        {/* Show more/less button */}
        {collapsedHeight &&
          contentHeight &&
          contentHeight > collapsedHeight && (
            <TouchableOpacity onPress={toggleExpand} style={{ marginTop: 8 }}>
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontWeight: "700",
                  fontSize: 12,
                  letterSpacing: 0.4,
                }}
              >
                {expanded ? t("settings.post.showLess") : t("settings.post.showMore")}
              </Text>
            </TouchableOpacity>
          )}
          </View>

          {/* View answers button */}
          <View style={{ width: "100%" }}>
            <TouchableOpacity
              onPress={onAnswersPress}
              style={{
                borderWidth: 2,
                borderColor: Colors[colorScheme].textColor,
                borderRadius: 10,
                padding: 12,
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 14,
                  letterSpacing: 0.5,
                  width: "100%",
                  textAlign: "center",
                  color: Colors[colorScheme].textColor,
                }}
              >
                {t('view_answers')} ({answersCount?.toString()})
              </Text>
            </TouchableOpacity>
          </View>

          {/* Action buttons section */}
          <View
            style={{
              width: "100%",
              justifyContent: "space-between",
              alignItems: "center",
              flexDirection: "row",
            }}
          >
        <View style={{ flexDirection: "row", gap: 4 }}>
          <View
            style={{
              flexDirection: "row",
              gap: 6,
              alignItems: "center",
              paddingVertical: 8,
              paddingHorizontal: 10,
            }}
          >
            <TouchableOpacity onPress={onUpvote}>
              <UpvoteIcon
                width={20}
                height={20}
                color={
                  isUpvoted
                    ? Colors[colorScheme].redColor
                    : Colors[colorScheme].textColor
                }
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onUpvotesPress}
              style={{
                height: "100%",
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontWeight: 400,
                  fontSize: 12,
                  letterSpacing: 0.5,
                }}
              >
                {t('vote')} • {upvotesCount - downvotesCount}
              </Text>
            </TouchableOpacity>
            <View
              style={{
                height: "100%",
                backgroundColor: Colors[colorScheme].disabledTextColor,
                width: 1,
              }}
            />
            <TouchableOpacity onPress={onDownvote}>
              <DownvoteIcon
                width={20}
                height={20}
                color={
                  isDownvoted
                    ? Colors[colorScheme].redColor
                    : Colors[colorScheme].textColor
                }
              />
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ gap: 20, flexDirection: "row" }}>
          <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
            <TouchableOpacity onPress={onRepostPress}>
              <RepostIcon color={Colors[colorScheme].textColor} />
            </TouchableOpacity>
            <Text
              style={{
                color: Colors[colorScheme].textColor,
                fontWeight: 400,
                fontSize: 12,
                letterSpacing: 0.5,
              }}
            >
              {repostsCount?.toString()}
            </Text>
          </View>
 
          <TouchableOpacity
            onPress={() => onSavedPress(id, feedType, isSaved, savedId)}
          >
 
            {isSaved ? (
              <SaveActiveIcon color={Colors[colorScheme].textColor} />
            ) : (
              <SaveOutlinedIcon color={Colors[colorScheme].textColor} />
            )}
          </TouchableOpacity>
        </View>
          </View>
        </View>
      </View>
    </View>
  );
});

Question.displayName = 'Question';

export default Question;
