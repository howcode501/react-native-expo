import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { router } from 'expo-router';
import { SettingsList } from '@/app/(main)/(profile)/(settings)/components/settings-list';
import { useLayoutEffect } from 'react';
import { getConfidentialitySettings } from '@/redux/slices/SettingsSlice/asyncthunk';
import { useAppDispatch } from '@/hooks/redux/useRedux';

export default function AccountConfidentiality() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const dispatch = useAppDispatch();

  const OPTIONS = [
    {
      option: t('settings.account_confidentiality.who_sees_my_personal_info'),
      params: 'date_of_birth_vsb',
    },
    {
      option: t('settings.account_confidentiality.profile_visibility'),
      params: 'main_info_vsb',
    },
    {
      option: t('settings.account_confidentiality.who_can_see_my_friends'),
      params: 'friends_vsb',
    },
    {
      option: t('settings.account_confidentiality.who_can_see_my_posts'),
      params: 'posts_vsb',
    },
    {
      option: t('settings.account_confidentiality.who_can_see_my_questions'),
      params: 'questions_vsb',
    },
  ];

  useLayoutEffect(() => {
    dispatch(getConfidentialitySettings());
  }, []);

  const handlePress = (item: { option: string; params: string }) => {
    router.push({
      //@ts-ignore
      pathname: '/(settings)/confidentiality-item',
      params: { field: item.params },
    });
  };

  return (
    <View
      style={{ flex: 1, padding: 20, backgroundColor: colors.backgroundColor }}
    >
      <SettingsList
        data={OPTIONS}
        handlePress={handlePress}
        type="confidentiality"
      />
    </View>
  );
}
