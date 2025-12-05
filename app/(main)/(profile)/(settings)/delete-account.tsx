// DeleteAccount.tsx
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Button } from '@/components/button';
import CheckmarkRed from '@/assets/svg/checkmark_red';

const DELETE_ACCOUNT_OPTIONS = [
  {
    option: 'settings.delete_account.too_distracting',
    text: 'Too distracting',
  },
  {
    option: 'settings.delete_account.privacy_concerns',
    text: 'Privacy concerns',
  },
  {
    option: "settings.delete_account.can't_find_people",
    text: "Can't find people to connect",
  },
  {
    option: 'settings.delete_account.what_i_have_joined',
    text: "Didn't find what I have joined here for",
  },
  {
    option: 'settings.delete_account.technical_problem',
    text: 'Regular technical problem',
  },
  { option: 'settings.delete_account.graduated', text: 'Graduated from YSU' },
  { option: 'settings.delete_account.anther_reason', text: 'Another reason' },
];

export default function DeleteAccount() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const router = useRouter();

  const handleSelect = (option: string) => {
    setSelectedItems((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option],
    );
  };

  const handlePress = () => {
    if (selectedItems.length > 0) {
      const selectedTexts = selectedItems
        .map(
          (opt) =>
            DELETE_ACCOUNT_OPTIONS.find((item) => t(item.option) === opt)?.text,
        )
        .filter(Boolean);

      router.push({
        //@ts-ignore
        pathname: '/(settings)/confirm-deleting',
        params: { reasons: JSON.stringify(selectedTexts) },
      });
    }
  };

  const onCancelSelection = () => {
    setSelectedItems([]);
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.backgroundColor }}
      contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
    >
      <Text style={{ color: colors.textColor, fontSize: 20, marginBottom: 10 }}>
        {t('settings.delete_account.delete_huddle_account')}
      </Text>
      <Text
        style={{
          color: colors.secondaryTextColor,
          fontSize: 14,
          marginBottom: 5,
        }}
      >
        {t('settings.delete_account.delete_account_description1')}
      </Text>
      <Text
        style={{
          color: colors.secondaryTextColor,
          fontSize: 14,
          marginBottom: 20,
        }}
      >
        {t('settings.delete_account.delete_account_description2')}
      </Text>

      <View
        style={{
          backgroundColor: colors.boxBackgroundColor,
          padding: 16,
          borderRadius: 20,
          marginBottom: 20,
        }}
      >
        {DELETE_ACCOUNT_OPTIONS.map((item, index) => {
          const isSelected = selectedItems.includes(t(item.option));
          return (
            <TouchableOpacity
              key={index}
              onPress={() => handleSelect(t(item.option))}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom:
                  index !== DELETE_ACCOUNT_OPTIONS.length - 1 ? 20 : 0,
              }}
            >
              <Text style={{ fontSize: 14, color: colors.textColor }}>
                {t(item.option)}
              </Text>
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderWidth: 1,
                  borderRadius: 2,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderColor: isSelected ? colors.redColor : colors.textColor,
                }}
              >
                {isSelected && <CheckmarkRed />}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ marginBottom: 12 }}>
        <Button
          label={t('settings.delete_account.continue')}
          onPress={handlePress}
        />
      </View>
    </ScrollView>
  );
}
