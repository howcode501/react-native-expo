import Button from "@/components/button";
import { FlexRow } from "@/components/flex";
import { Colors } from "@/constants/Colors";
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import {
  acceptFriendRequest,
  declineFriendRequest,
} from "@/redux/slices/NetworkSlice/asyncthunk";
import {
  removeRequest,
  setRequestAccepted,
} from "@/redux/slices/NetworkSlice/NetworkSlice";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { SmartImageUtil } from "@/utils/imageUtils/smartImageUtil";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Animated, Text, TouchableOpacity, useColorScheme, View } from "react-native";

export const FriendRequestItem = ({ item }) => {
  const colorScheme = useColorScheme() ?? "dark";
  const { t } = useTranslation();
  const colors = Colors[colorScheme];
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector(selectUser);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;

  const handleAcceptRequest = useCallback(() => {
    dispatch(setRequestAccepted(item.id));
    dispatch(acceptFriendRequest(item.id));
  }, [dispatch, item.id]);

  const handleDeclineRequest = () => {
    dispatch(removeRequest(item.id));
    dispatch(declineFriendRequest(item.id));
  };

  const handleNavigateToProfile = useCallback(() => {
    // Check if it's the current user's ID
    if (user?.id && user.id === item?.from_user?.id) {
      // Navigate to own profile
      router.push("/(main)/(profile)/userProfile/UserProfile");
    } else {
      // Navigate to other user's profile
      const timestamp = Date.now();
      router.push({
        pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
        params: { 
          id: item?.from_user?.id?.toString(),
          key: `${item?.from_user?.id}-${timestamp}` // Force new instance
        },
      });
    }
  }, [router, item?.from_user?.id, user?.id]);

  useEffect(() => {
    if (item?.accepted) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8, // Increased friction for less bounce
          tension: 40, // Lowered tension for smoother animation
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [item?.accepted, fadeAnim, scaleAnim]);

  return (
    <View style={{ width: "100%", gap: 10 }}>
      <FlexRow
        style={{ gap: 10 }}
        alignItems={"center"}
        justifyContent={"space-between"}
      >
        <FlexRow style={{ gap: 10 }} alignItems={"center"}>
          <TouchableOpacity onPress={handleNavigateToProfile}>
            <SmartImageUtil
              imgKey={item?.from_user?.avatar}
              width={50}
              height={50}
              borderRadius={25}
              onLoad={() => {}}
              onError={() => {}}
              style={{}}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleNavigateToProfile}>
            <View>
              <Text style={{ color: colors.textColor, fontSize: 16 }}>
                {item?.from_user?.first_name} {item?.from_user?.last_name}
              </Text>
              <Text style={{ color: colors.secondaryTextColor }}>
                 {t("friends.want")}
              </Text>
            </View>
          </TouchableOpacity>
        </FlexRow>
      </FlexRow>

      <FlexRow style={{ width: "100%" }} justifyContent="space-between">
        {item?.accepted ? (
          <Animated.View
            style={{
              width: "100%",
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            }}
          >
            <Button secondary={true} label={t("button.accepted")} disabled={true} />
          </Animated.View>
        ) : (
          <>
            <Button
              label={t("button.accept")}
              width={"49%"}
              onPress={handleAcceptRequest}
            />
            <Button
              label={t("button.decline")}
              secondary={true}
              width={"49%"}
              onPress={handleDeclineRequest}
            />
          </>
        )}
      </FlexRow>
    </View>
  );
};
