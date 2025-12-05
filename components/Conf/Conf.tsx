import { useColorScheme } from "@/hooks/useColorScheme";
import React, { memo, useEffect, useMemo, useState } from "react";

import { randomName } from "@/constants/feed/randomName";
import { UseParsed } from "@/hooks/text/usePased";
import { useCrypto } from "@/hooks/useCripto";
import { copyToClipboard } from "@/utils/clipboard";
import { shareLink } from "@/utils/share/shareLink";
import { useTranslation } from "react-i18next";
import { Image, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { anonymousImages } from "../../assets/images/imagesAnonymousUsers/index";
import { EasterEggModal, hasEasterEgg } from "../EasterEggModal";
import { PostFooter } from "../postFooter/postFooter";
import PublicationHeader from "../PublicationHeader/PublicationHeader";
import { UrlPreviewOnly } from "../UrlPreviewOnly";
import { createStyles } from "./styles";

interface ConfProps {
  avatar_url?: string;
  id: number;
  created_at: Date;
  content?: string;
  detailed_markdown?: any;
  likesCount?: number;
  commentsCount?: number;
  repostsCount?: number;
  isLiked?: boolean;
  isConf?: boolean;
  feedType: string;
  isSaved: boolean;
  savedId: number | null;

  openFrom: string;
  onSave: (
    id: number,
    feedType: string,
    isSaved: boolean,
    savedId: number,
  ) => void;
  onRepostPress?: () => void;
  onCommentsPress?: () => void;
  onOptionsPress?: () => void; // Add options press handler
  isScrolling?: SharedValue<boolean>;
}

export const formatRelativeTime = (date: Date, t: any): string => {
  const now = new Date();
  const created_date = new Date(date);
  const diffMs = now.getTime() - created_date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);
  const diffWeek = Math.floor(diffDay / 7);
  const diffMonth = Math.floor(diffDay / 30);
  const diffYear = Math.floor(diffDay / 365);

  if (diffMin < 1) return t("settings.post.justNow");
  if (diffMin < 60)
    return `${diffMin} ${
      diffMin === 1 ? t("settings.post.minuteAgo") : t("settings.post.minutesAgo")
    }`;
  if (diffHour < 24)
    return `${diffHour} ${
      diffHour === 1 ? t("settings.post.hourAgo") : t("settings.post.hoursAgo")
    }`;
  if (diffDay < 7)
    return `${diffDay} ${diffDay === 1 ? t("settings.post.dayAgo") : t("settings.post.daysAgo")}`;
  if (diffWeek < 4)
    return `${diffWeek} ${
      diffWeek === 1 ? t("settings.post.weekAgo") : t("settings.post.weeksAgo")
    }`;
  if (diffMonth < 12)
    return `${diffMonth} ${
      diffMonth === 1 ? t("settings.post.monthAgo") : t("settings.post.monthsAgo")
    }`;
  return `${diffYear} ${
    diffYear === 1 ? t("settings.post.yearAgo") : t("settings.post.yearsAgo")
  }`;
};

const Conf = memo((props: ConfProps) => {
  const {
    id,
    created_at,
    content,
    detailed_markdown,
    likesCount,
    commentsCount,
    repostsCount,
    isLiked = false,
    feedType,
    isSaved,
    savedId,
    openFrom,
    onSave,
    onRepostPress,
    onCommentsPress,
    onOptionsPress,
    isScrolling,
  } = props;
  const colorScheme = useColorScheme() ?? "dark";
  const { t } = useTranslation();
  const styles = useMemo(() => createStyles(colorScheme), [colorScheme]);
  const [expanded, setExpanded] = useState(false);
  const [contentHeight, setContentHeight] = useState<number | null>(null);
  const [collapsedHeight, setCollapsedHeight] = useState<number | null>(null);
  const animatedHeight = useSharedValue(0);
  const [pendingExpand, setPendingExpand] = useState(false);
  const { encryptData } = useCrypto();
  const [showEasterEggModal, setShowEasterEggModal] = useState(false);
  const [easterEggName, setEasterEggName] = useState('');

  // Function to handle name or image press
  const handleEasterEggPress = () => {
    const currentName = randomName[getAnonymousImage(created_at)];
    if (hasEasterEgg(currentName)) {
      setEasterEggName(currentName);
      setShowEasterEggModal(true);
    } else {
    }
  };

  // Handler for toggling expand/collapse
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

  const handleCopyConference = () => {
    copyToClipboard(content || '');
  };

  // On mount, set the initial collapsed height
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

  const getAnonymousImage = (timestamp: Date) => {
    const date = new Date(timestamp);
    return date.getSeconds() % 25;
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

  return (
    <View style={styles.container}>
      <View style={styles.mainRow}>
        {/* Avatar column - fixed width */}
        <View style={styles.avatarColumn}>
          <TouchableOpacity onPress={handleEasterEggPress}>
            <Image
              source={
                anonymousImages[
                  getAnonymousImage(created_at) as keyof typeof anonymousImages
                ]
              }
              style={styles.avatarImage}
            />
          </TouchableOpacity>
        </View>

        {/* Content column - flexible */}
        <View style={styles.contentColumn}>
          {/* Header row with name and options */}
          <PublicationHeader
            avatarImage={anonymousImages[getAnonymousImage(created_at) as keyof typeof anonymousImages]}
            name={randomName[getAnonymousImage(created_at)]}
            createdAt={created_at}
            onUserPress={handleEasterEggPress}
            onOptionsPress={onOptionsPress}
            showOptions={true}
            hideAvatar={true}
            variant="primary"
          />

          {/* Content section */}
          <View style={styles.contentSection}>
        {/* Hidden text to measure collapsed height */}
        {!collapsedHeight && (
          <Text
            numberOfLines={5}
            style={styles.hiddenCollapsedText}
            onLayout={(e) => setCollapsedHeight(e.nativeEvent.layout.height)}
          >
            {content}
          </Text>
        )}
        {/* Hidden text to measure full height */}
        {!contentHeight && (
          <Text
            style={styles.hiddenFullText}
            onLayout={(e) => setContentHeight(e.nativeEvent.layout.height)}
          >
            {content}
          </Text>
        )}
        {/* Animated content */}
        <Animated.View
          style={[styles.animatedContentContainer, animatedStyle]}
        >
          <TouchableOpacity
            onLongPress={handleCopyConference}
            delayLongPress={500}
            activeOpacity={1}
          >
            <UseParsed
              text={content || ''}
              markdownList={detailed_markdown?.content || []}
              isExpanded={expanded}
              textStyle={styles.parsedTextStyle}
            />
          </TouchableOpacity>
        </Animated.View>
        {collapsedHeight &&
          contentHeight &&
          contentHeight > collapsedHeight && (
            <TouchableOpacity onPress={toggleExpand}>
              <Text style={styles.showMoreButton}>
                {expanded ? t("settings.post.showLess") : t("settings.post.showMore")}
              </Text>
            </TouchableOpacity>
          )}

        {/* URL preview */}
        {content && (
          <View style={styles.urlPreviewContainer}>
            <UrlPreviewOnly
              text={content}
              style={styles.urlPreviewStyle}
            />
          </View>
        )}
      </View>

      {/* Action buttons section */}
      <PostFooter
        id={id}
        feedType="conf"
        isLiked={isLiked}
        likesCount={likesCount || 0}
        commentsCount={commentsCount || 0}
        repostsCount={repostsCount || 0}
        isSaved={isSaved}
        savedId={savedId}
        from={openFrom}
        onCommentsPress={onCommentsPress}
        onRepostPress={onRepostPress}
        onSaveCallback={onSave}
      />
    </View>
  </View>
      
      {/* Easter Egg Modal */}
      <EasterEggModal
        visible={showEasterEggModal}
        onClose={() => setShowEasterEggModal(false)}
        easterEggName={easterEggName}
      />
    </View>
  );
});

Conf.displayName = 'Conf';

export default Conf;
