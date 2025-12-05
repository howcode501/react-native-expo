import Button from '@/components/button';
import { FlexRow } from '@/components/flex';
import { Colors } from '@/constants/Colors';
import { useAppDispatch, useAppSelector } from "@/hooks/redux/useRedux";
import { cancelFriendRequest, sendFriendRequest } from "@/redux/slices/NetworkSlice/asyncthunk";
import { setSuggestedUserRequestCanceled } from "@/redux/slices/NetworkSlice/NetworkSlice";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { SmartImageUtil } from "@/utils/imageUtils/smartImageUtil";
import { useRouter } from "expo-router";
import { useCallback } from "react";
import { useTranslation } from 'react-i18next';
import { Text, TouchableOpacity, useColorScheme, View } from 'react-native';

const SuggestedPeopleItem = ({ item }: { item: any }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const colors = Colors[colorScheme];
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector(selectUser);

  const handleSendRequest = useCallback(() => {
    dispatch(sendFriendRequest(item.id));
  }, [dispatch, item.id]);

  const handleCancelRequest = useCallback(() => {
    if (item?.requestId) {
      dispatch(cancelFriendRequest(item.requestId)).then(() => {
        dispatch(setSuggestedUserRequestCanceled(item.id));
      });
    }
  }, [dispatch, item.id, item.requestId]);

  const handleNavigateToProfile = useCallback(() => {
    // Check if it's the current user's ID
    if (user?.id && user.id === item?.id) {
      // Navigate to own profile
      router.push("/(main)/(profile)/userProfile/UserProfile");
    } else {
      // Navigate to other user's profile
      const timestamp = Date.now();
      router.push({
        pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
        params: { 
          id: item?.id?.toString(),
          key: `${item?.id}-${timestamp}` // Force new instance
        },
      });
    }
  }, [router, item?.id, user?.id]);

  return (
    <View style={{ width: '100%', gap: 10 }}>
      <FlexRow  alignItems={'center'} justifyContent="space-between">
        <FlexRow  style={{ gap: 10 }} alignItems={'center'}>
        <TouchableOpacity onPress={handleNavigateToProfile}>
          <SmartImageUtil
            imgKey={item?.avatar}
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
            <Text style={{ color: colors.textColor, fontSize: 18 }}>
              {item?.first_name} {item?.last_name}
            </Text>
            <Text style={{ color: colors.secondaryTextColor, fontSize: 14 }}>
              {item?.username}
            </Text>
          </View>
        </TouchableOpacity>
        </FlexRow>
        {
          item?.fr_request_status !== "sent" ?  <Button label={t("button.add")} width={'30%'} onPress={handleSendRequest} />:
          <Button label={t("button.cancel")} secondary={true} width={'30%'} onPress={handleCancelRequest}/>
        }
      </FlexRow>
    </View>
  );
};

export default SuggestedPeopleItem;
