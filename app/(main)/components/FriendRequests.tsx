import {
  Dimensions,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { selectReceivedRequests } from "@/redux/slices/NetworkSlice/NetworkSlice";
import { useSelector } from "react-redux";
import { FriendRequestItem } from "@/app/(main)/components/FriendRequestItem";
import { FlexRow } from "@/components/flex";
import { useTranslation } from "react-i18next";
import { Colors } from "@/constants/Colors";
import { useMemo } from "react";
import EmptyStateIcon from "@/assets/svg/EmptyStateIcon";

export const FriendRequests = ({ showAllGlobal }) => {
  const receivedRequests = useSelector(selectReceivedRequests);
  const colorScheme = useColorScheme() ?? "dark";
  const { t } = useTranslation();
  const colors = Colors[colorScheme];

  const { height: screenHeight } = Dimensions.get("window");
  const itemHeight = 90; // Approximate FriendRequestItem height
  const maxItemsHalfScreen = Math.floor((screenHeight * 0.25) / itemHeight);

  const displayedRequests = useMemo(() => {
    return showAllGlobal.value
      ? receivedRequests
      : receivedRequests.slice(0, maxItemsHalfScreen);
  }, [showAllGlobal.value, receivedRequests, maxItemsHalfScreen]);

  if (!receivedRequests || receivedRequests.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <EmptyStateIcon color={colors.textColor} />
        <Text style={{ color: colors.textColor, marginTop: 12, fontSize: 18 }}>
          {t("friends.joke")}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ width: "100%", gap: 10 }}>
      <FlexRow justifyContent="space-between">
        <FlexRow style={{ gap: 5 }} alignItems="center">
          <Text
            style={{
              fontSize: 14,
              fontWeight: "bold",
              color: colors.textColor,
            }}
          >
            {t("friends.requests")}
          </Text>
          <View
            style={{
              backgroundColor: "rgba(0, 0, 0, 0.2)",
              padding: 3,
              borderRadius: 6,
            }}
          >
            <Text style={{ color: colors.textColor }}>
              {receivedRequests?.length}
            </Text>
          </View>
        </FlexRow>

        {receivedRequests?.length > maxItemsHalfScreen && (
          <TouchableOpacity onPress={showAllGlobal.toggle}>
            <Text
              style={{
                textDecorationLine: "underline",
                fontSize: 14,
                fontWeight: "bold",
                color: colors.secondaryTextColor,
              }}
            >
              {showAllGlobal.value ? "See less" : "See all"}
            </Text>
          </TouchableOpacity>
        )}
      </FlexRow>

      {displayedRequests.map((item, index) => (
        <FriendRequestItem key={index} item={item} />
      ))}
    </View>
  );
};
