import ThreeDotsVertical from "@/assets/svg/three_dots_vertical";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { formatRelativeTime } from "@/utils/formatRelativeTime";
import { SmartImageSmall } from "@/utils/imageUtils/smartImageSmall";
import React, { memo } from "react";
import { useTranslation } from "react-i18next";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { createStyles } from "./styles";

interface PublicationHeaderProps {
  avatar?: string;
  avatarImage?: any; // For anonymous conf images
  name: string;
  createdAt: Date;
  onUserPress?: () => void;
  onOptionsPress?: () => void;
  showOptions?: boolean;
  hideAvatar?: boolean;
  variant?: "primary" | "repost"; // primary = full opacity, repost = reduced opacity
}

const PublicationHeader: React.FC<PublicationHeaderProps> = memo(
  ({
    avatar,
    avatarImage,
    name,
    createdAt,
    onUserPress,
    onOptionsPress,
    showOptions = true,
    hideAvatar = false,
    variant = "primary",
  }) => {
    const colorScheme = useColorScheme() ?? "dark";
    const { t } = useTranslation();
    const styles = createStyles(colorScheme, variant);

    return (
      <View style={styles.headerRow}>
        {!hideAvatar && (
          <View style={styles.avatarContainer}>
            <TouchableOpacity onPress={onUserPress} disabled={!onUserPress}>
              {avatarImage ? (
                <Image source={avatarImage} style={styles.avatar} />
              ) : (
                <SmartImageSmall imgKey={avatar} />
              )}
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.headerContent}>
          <View style={styles.nameTimeRow}>
            <TouchableOpacity
              onPress={onUserPress}
              style={styles.nameButton}
              disabled={!onUserPress}
            >
              <Text numberOfLines={1} style={styles.name}>
                {name}
              </Text>
            </TouchableOpacity>
            <Text numberOfLines={1} style={styles.timeText}>
              {formatRelativeTime(new Date(createdAt), t)}
            </Text>
          </View>
        </View>

        {showOptions && (
          <TouchableOpacity
            style={styles.optionsButton}
            onPress={onOptionsPress}
          >
            <ThreeDotsVertical color={Colors[colorScheme].textColor} />
          </TouchableOpacity>
        )}
      </View>
    );
  }
);

PublicationHeader.displayName = "PublicationHeader";

export default PublicationHeader;
