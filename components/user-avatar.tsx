import EditIcon from "@/assets/svg/edit-icon";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { SmartImageUtil } from "@/utils/imageUtils/smartImageUtil";
import React from "react";
import {
  GestureResponderEvent,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";

interface UserAvatarProps {
  width?: number;
  image: string | any;
  onPress?: (event: GestureResponderEvent) => void;
}

const UserAvatar: React.FC<UserAvatarProps> = ({
  width = 100,
  image,
  onPress,
}) => {
  const colorScheme = useColorScheme() ?? "dark";
  const colors = Colors[colorScheme];

  return (
    <View
      style={[
        styles.container,
        { width, height: width, borderRadius: width / 2 },
      ]}
    >
      <SmartImageUtil
        imgKey={typeof image === "string" ? image : image?.uri || ""}
        borderRadius={width / 2}
        width={width}
        height={width}
        onLoad={() => {}}
        onError={() => {}}
        style={StyleSheet.absoluteFillObject}
      />
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        style={[styles.overlay, { borderRadius: width / 2 }]}
      >
        <EditIcon />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
    position: "relative",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
  },
});

export default UserAvatar;
