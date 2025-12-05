import { SettingsList } from '@/app/(main)/(profile)/(settings)/components/settings-list';
import AccountManagementIcon from '@/assets/svg/account-management';
import Email from '@/assets/svg/email';
import University from '@/assets/svg/university';
import { Colors } from '@/constants/Colors';
import { useAppSelector } from '@/hooks/redux/useRedux';
import { useColorScheme } from '@/hooks/useColorScheme';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

export default function AccountManagement() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const user = useAppSelector(selectUser);

  const OPTIONS = [
    {
      icon: <AccountManagementIcon color={colors.textColor} />,
      option: t('settings.account_management.account_information'),
      navigation: 'personal-information',
    },
    {
      icon: <University color={colors.textColor} />,
      option: t('settings.account_management.education_information'),
      navigation: 'education-information',
    },
  ];

  const handlePress = (item: any) => {
    if (item.navigation) {
      //@ts-ignore
      router.push(`/(settings)/${item.navigation}`);
    }
  };
  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: 20,
        paddingVertical: 20,
        backgroundColor: colors.backgroundColor,
        gap: 20,
      }}
    >
      <Text style={{ color: colors.textColor, fontSize: 20 }}>
        {t('settings.account_management.personal_settings')}
      </Text>
      <Text style={{ color: colors.secondaryTextColor, fontSize: 14 }}>
        {t('settings.account_management.personal_settings_description')}
      </Text>
      <View
        style={{
          padding: 20,
          gap: 16,
          backgroundColor: colors.boxBackgroundColor,
          borderRadius: 20,
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <Email color={colors.textColor} />
        <View style={{ gap: 3 }}>
          <Text style={{ fontSize: 16, color: colors.textColor }}>
            {t('settings.account_management.email_address')}
          </Text>
          <Text style={{ fontSize: 16, color: colors.secondaryTextColor }}>
            {user?.email || 'No email available'}
          </Text>
        </View>
      </View>
      <SettingsList
        data={OPTIONS}
        title={'settings.account_management.personal_information'}
        handlePress={handlePress}
      />
      {/*<ChangeUsername visible={visible} setVisible={setVisible} />*/}
    </View>
  );
}
