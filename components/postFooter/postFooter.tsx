import CommentIcon from '@/assets/svg/comment';
import HeartFilledIcon from '@/assets/svg/heart_filled';
import HeartOutlinedIcon from '@/assets/svg/heart_outlined';
import RepostIcon from '@/assets/svg/repost';
import SaveActiveIcon from '@/assets/svg/save_active';
import SaveOutlinedIcon from '@/assets/svg/save_outlined';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useLike } from '@/hooks/uselike';
import { useSaved } from '@/hooks/useSaved';
import React, { memo, useCallback, useMemo } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { styles } from './Style';

export interface PostFooterProps {
  // Post data
  id: number;
  feedType: string;
  isLiked: boolean;
  likesCount: number;
  commentsCount: number;
  repostsCount: number;
  isSaved: boolean;
  savedId: number | null;
  from?: string;
  
  // Optional callbacks for navigation/actions
  onLikesPress?: () => void;
  onCommentsPress?: () => void;
  onRepostPress?: () => void;
  onSaveCallback?: (id: number, feedType: string, isSaved: boolean, savedId: number) => void;
}

export const PostFooter = memo<PostFooterProps>(
  ({
    id,
    feedType,
    isLiked,
    likesCount,
    commentsCount,
    repostsCount,
    isSaved,
    savedId,
    from,
    onLikesPress,
    onCommentsPress,
    onRepostPress,
    onSaveCallback,
  }) => {
    const colorScheme = useColorScheme() ?? 'dark';
    const updateLikes = useLike();
    const { saved } = useSaved();

    // Memoize text color to avoid recalculation
    const textColor = useMemo(() => Colors[colorScheme].textColor, [colorScheme]);

    // Memoize count strings to avoid toString() on every render
    const likesCountText = useMemo(() => likesCount?.toString(), [likesCount]);
    const commentsCountText = useMemo(() => commentsCount?.toString(), [commentsCount]);
    const repostsCountText = useMemo(() => repostsCount?.toString(), [repostsCount]);

    // Handle like action
    const handleLike = useCallback(() => {
      updateLikes({
        obj: feedType,
        itemId: id,
        isLiked: isLiked,
        from: from,
      });
    }, [updateLikes, feedType, id, isLiked, from]);

    // Handle save action
    const handleSave = useCallback(() => {
      if (onSaveCallback) {
        onSaveCallback(id, feedType, isSaved, savedId || 0);
      } else {
        saved({
          id: id,
          feedType: feedType,
          isSaved: isSaved,
          savedId: savedId,
          forceRouteName: from,
        });
      }
    }, [onSaveCallback, saved, id, feedType, isSaved, savedId, from]);

    return (
      <View style={styles.container}>
        <View style={styles.leftSection}>
          {/* Like Button */}
          <TouchableOpacity
            onPress={handleLike}
            onLongPress={onLikesPress}
            delayLongPress={1500}
            style={styles.actionButton}
          >
            {isLiked ? (
              <HeartFilledIcon color="#E50914" />
            ) : (
              <HeartOutlinedIcon color={textColor} />
            )}
            <Text
              style={[
                styles.countText,
                { color: textColor },
              ]}
            >
              {likesCountText}
            </Text>
          </TouchableOpacity>

          {/* Comment Button */}
          <TouchableOpacity
            onPress={onCommentsPress}
            style={styles.commentButton}
          >
            <CommentIcon color={textColor} />
            <Text
              style={[
                styles.countText,
                { color: textColor },
              ]}
            >
              {commentsCountText}
            </Text>
          </TouchableOpacity>

          {/* Repost Button */}
          <TouchableOpacity onPress={onRepostPress} style={styles.actionButton}>
            <RepostIcon color={textColor} />
            <Text
              style={[
                styles.countText,
                { color: textColor },
              ]}
            >
              {repostsCountText}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.rightSection}>
          {/* Save Button */}
          <TouchableOpacity onPress={handleSave}>
            {isSaved ? (
              <SaveActiveIcon color={textColor} />
            ) : (
              <SaveOutlinedIcon color={textColor} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  },
  (prevProps, nextProps) => {
    // Only re-render if these specific data props change
    // Don't compare functions to avoid unnecessary re-renders
    return (
      prevProps.id === nextProps.id &&
      prevProps.isLiked === nextProps.isLiked &&
      prevProps.likesCount === nextProps.likesCount &&
      prevProps.commentsCount === nextProps.commentsCount &&
      prevProps.repostsCount === nextProps.repostsCount &&
      prevProps.isSaved === nextProps.isSaved &&
      prevProps.feedType === nextProps.feedType
    );
  }
);

PostFooter.displayName = 'PostFooter';
