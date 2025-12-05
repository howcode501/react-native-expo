import { UnblockAccount } from '@/app/(main)/(profile)/(settings)/components/unblock_account_modal';
import Penguin from '@/assets/svg/penguin';
import { Button } from '@/components/button';
import { Colors } from '@/constants/Colors';
import { useAppDispatch } from '@/hooks/redux/useRedux';
import { useColorScheme } from '@/hooks/useColorScheme';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import {
  getUserBlackList,
  unBlockUser,
} from '@/redux/slices/SettingsSlice/asyncthunk';
import { selectBlacklist } from '@/redux/slices/SettingsSlice/SettingsSlice';
import { SmartImageUtil } from '@/utils/imageUtils/smartImageUtil';
import { useRouter } from 'expo-router';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';

export default function BlockedUsers() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const dispatch = useAppDispatch();
  const router = useRouter();
  const blackList = useSelector(selectBlacklist);
  const user = useSelector(selectUser);
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [id, setId] = useState<number>();

  useLayoutEffect(() => {
    dispatch(getUserBlackList()).then(() => {
    });
  }, []);

  useEffect(() => {
  }, [blackList]);

  const handleUnblockedUser = (id: number) => {
    dispatch(unBlockUser(id));
    setModalVisible(false);
  };

  // Navigation handler for blocked user
  const handleUserPress = (blockedUser: any) => {
    // Check if it's the current user (though this shouldn't happen since you can't block yourself)
    if (blockedUser.id === user?.id) {
      // Navigate to own profile
      router.push("/(main)/(profile)/userProfile/UserProfile");
    } else {
      // Navigate to other user's profile
      const timestamp = Date.now();
      router.push({
        pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
        params: { 
          id: blockedUser.id.toString(),
          key: `${blockedUser.id}-${timestamp}` // Force new instance
        },
      });
    }
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        paddingTop: 20,
        paddingBottom: 80,
        paddingHorizontal: 20,
        backgroundColor: colors.backgroundColor,
      }}
    >
      <FlatList
        data={blackList || []} // Ensure always an array
        ListEmptyComponent={
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              paddingTop: 50,
            }}
          >
            <Penguin color={colors.textColor} />
            <Text style={{ color: colors.textColor, marginTop: 12 }}>
              {t('settings.block.noUsers')}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, gap: 20 }} // important for empty state centering
        renderItem={({ item }) => (
          <>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <TouchableOpacity
                onPress={() => handleUserPress(item)}
                style={{ 
                  flexDirection: 'row', 
                  gap: 16, 
                  flex: 1, 
                  marginRight: 16 
                }}
              >
                <SmartImageUtil
                  imgKey={item?.avatar}
                  borderRadius={30}
                  width={60}
                  height={60}
                  onLoad={() => {}}
                  onError={() => {}}
                  style={{}}
                />
                <View style={{ gap: 8, flex: 1 }}>
                  <Text 
                    style={{ 
                      color: colors.textColor, 
                      fontSize: 16,
                      flexWrap: 'wrap'
                    }}
                    numberOfLines={2}
                  >
                    {item?.first_name + ' ' + item?.last_name}
                  </Text>
                  <Text
                    style={{ 
                      color: colors.secondaryTextColor, 
                      fontSize: 14 
                    }}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    @{item.username}
                  </Text>
                </View>
              </TouchableOpacity>
              <Button
                width={100}
                label={t('settings.block.unblock')}
                secondary={true}
                onPress={() => {
                  setModalVisible(true);
                  setId(item.id);
                }}
              />
            </View>
          </>
        )}
      />
      <UnblockAccount
        visible={modalVisible}
        setVisible={setModalVisible}
        handleUnblockAccount={() => handleUnblockedUser(id!)}
      />
    </View>
  );
}
