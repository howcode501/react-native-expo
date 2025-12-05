import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { useState } from 'react';
import ArrowRight from '@/assets/svg/arrow-right';
import { navigate } from 'expo-router/build/global-state/routing';
import { SettingsList } from '@/app/(main)/(profile)/(settings)/components/settings-list';

export default function ChangePassword() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const OPTIONS = [
    {
      option: t('settings.change_password.change_password'),
      navigation: 'change-password-page',
    },
    {
      option: t('settings.change_password.deactivate_account'),
      navigation: 'deactivate-account',
    },
  ];

  const handlePress = (item) => {
    navigate(`/(settings)/${item.navigation}`);
  };
  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: 20,
        paddingVertical: 20,
        gap: 20,
      }}
    >
      <SettingsList
        data={OPTIONS}
        handlePress={handlePress}
        title={'settings.change_password.password_settings'}
        description1={'settings.change_password.password_settings_description'}
      />
      <TouchableOpacity
        onPress={() => navigate('/(settings)/delete-account')}
        style={{
          flexDirection: 'row',
          width: '100%',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingHorizontal: 14,
        }}
      >
        <Text style={{ fontSize: 18, color: colors.redColor }}>
          {t('settings.change_password.delete_account')}
        </Text>
        <ArrowRight color={colors.redColor} />
      </TouchableOpacity>
    </View>
  );
}
