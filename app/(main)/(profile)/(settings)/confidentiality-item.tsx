import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useLocalSearchParams, router } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useState, useEffect } from 'react';
import { useAppDispatch } from '@/hooks/redux/useRedux';
import { useSelector } from 'react-redux';
import { setConfidentialitySetting } from '@/redux/slices/SettingsSlice/asyncthunk';
import { selectConfSettings } from '@/redux/slices/SettingsSlice/SettingsSlice';

export default function ConfidentialityItem() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { field } = useLocalSearchParams<{ field: string }>();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const confSettings = useSelector(selectConfSettings);

  const OPTIONS = [
    { option: t('settings.account_confidentiality.options.public') }, // AU
    { option: t('settings.account_confidentiality.options.friends') }, // AF
    { option: t('settings.account_confidentiality.options.only_me') }, // OM
  ];
  const CONFIDENTIALITY_VALUES = ['AU', 'AF', 'OM'];

  const [selected, setSelected] = useState<number>(0);

  // Set default selected based on existing settings
  useEffect(() => {
    if (field && confSettings?.[field]) {
      const currentValue = confSettings[field];
      const index = CONFIDENTIALITY_VALUES.indexOf(currentValue);
      if (index !== -1) {
        setSelected(index);
      }
    }
  }, [confSettings, field]);

  const handleSelect = async (index: number) => {
    if (selected === index) return;
    setSelected(index);
    const selectedValue = CONFIDENTIALITY_VALUES[index];
    const payload = { [field]: selectedValue };

    try {
      //@ts-ignore
      await dispatch(setConfidentialitySetting(payload)).unwrap();
      router.back();
    } catch (error) {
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
      <FlatList
        contentContainerStyle={{
          gap: 40,
          backgroundColor: colors.boxBackgroundColor,
          padding: 16,
          borderRadius: 20,
        }}
        style={{ flexGrow: 0 }}
        data={OPTIONS}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            onPress={() => handleSelect(index)}
            style={{
              flexDirection: 'row',
              width: '100%',
              justifyContent: 'space-between',
            }}
          >
            <Text style={{ fontSize: 14, color: colors.textColor }}>
              {item.option}
            </Text>
            <View
              style={[
                {
                  width: 20,
                  height: 20,
                  borderRadius: 12,
                  borderWidth: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                },
                selected === index
                  ? { borderColor: colors.redColor }
                  : { borderColor: colors.textColor },
              ]}
            >
              {selected === index && (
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
        )}
      />
    </View>
  );
}
