import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { useState } from 'react';
import { useAppDispatch } from '@/hooks/redux/useRedux';
import { deactivateAccount } from '@/redux/slices/SettingsSlice/asyncthunk';
import { Button } from '@/components/button';
import CheckmarkRed from '@/assets/svg/checkmark_red';
import { router } from 'expo-router';
import { useSelector } from 'react-redux';
import { selectLoading } from '@/redux/slices/SettingsSlice/SettingsSlice';

export default function DeactivateAccount() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const dispatch = useAppDispatch();
  const loading = useSelector(selectLoading);

  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedDay, setSelectedDay] = useState<number>(0);

  const days = [7, 15, 30];

  const OPTIONS = [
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
    {
      option: 'settings.deactivate_account.exam_season',
      text: "It's exam season",
    },
    { option: 'settings.delete_account.anther_reason', text: 'Another reason' },
  ];

  const handleSelect = (option: string) => {
    setSelectedItems((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option],
    );
  };

  const handlePress = async () => {
    const reason = selectedItems.join(', ');
    const duration = days[selectedDay];

    try {
      await dispatch(deactivateAccount({ reason, duration })).unwrap();
      router.push('/(registration)');
    } catch (err: any) {
      Alert.alert(t('Error'), err?.toString() ?? 'Unknown error');
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.backgroundColor }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 100,
      }}
    >
      <Text style={{ color: colors.textColor, fontSize: 20, marginBottom: 10 }}>
        {t('settings.deactivate_account.deactivate_huddle_account')}
      </Text>

      <Text
        style={{
          color: colors.secondaryTextColor,
          fontSize: 14,
          marginBottom: 20,
        }}
      >
        {t('settings.deactivate_account.deactivate_account_description')}
      </Text>

      <View
        style={{
          backgroundColor: colors.boxBackgroundColor,
          padding: 16,
          borderRadius: 20,
          marginBottom: 20,
        }}
      >
        {OPTIONS.map((item, index) => {
          const isSelected = selectedItems.includes(item.option);
          return (
            <TouchableOpacity
              key={index}
              onPress={() => handleSelect(item.option)}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: index !== OPTIONS.length - 1 ? 20 : 0,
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

      <Text
        style={{
          color: colors.secondaryTextColor,
          fontSize: 14,
          marginBottom: 10,
        }}
      >
        {t('settings.deactivate_account.second_question')}
      </Text>

      <View
        style={{
          backgroundColor: colors.boxBackgroundColor,
          padding: 16,
          borderRadius: 20,
          marginBottom: 20,
        }}
      >
        <FlatList
          horizontal
          data={days}
          keyExtractor={(_, index) => index.toString()}
          contentContainerStyle={{
            width: '100%',
            gap: 20,
            alignItems: 'center',
            justifyContent: 'space-around',
          }}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const isSelected = selectedDay === index;
            return (
              <TouchableOpacity
                onPress={() => setSelectedDay(index)}
                style={{
                  alignItems: 'center',
                  paddingVertical: 10,
                  paddingHorizontal: 16,
                  borderRadius: 16,
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 14, color: colors.textColor }}>
                  {item}
                </Text>
                <View
                  style={{
                    marginTop: 6,
                    width: 20,
                    height: 20,
                    borderRadius: 12,
                    borderWidth: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderColor: isSelected
                      ? colors.redColor
                      : colors.textColor,
                  }}
                >
                  {isSelected && (
                    <View
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: colors.redColor,
                      }}
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      <Text
        style={{
          color: colors.secondaryTextColor,
          fontSize: 14,
          marginBottom: 20,
        }}
      >
        {t('settings.deactivate_account.after_deactivation')}
      </Text>

      <Button
        label={t('settings.deactivate_account.deactivate')}
        onPress={handlePress}
        disabled={selectedItems.length === 0}
        loading={loading}
      />
    </ScrollView>
  );
}
