import { Text, TouchableOpacity, View } from 'react-native';
import { rs } from '@/utils/ResponsiveSize';
import ArrowRight from '@/assets/svg/arrow-right';
import { ReactElement } from 'react';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

export interface Item {
  icon?: ReactElement;
  option: string;
  params?: string;
  route?: string;
}

interface Props {
  item: Item;
  handlePress: (item: Item) => void;
  type?: string;
}

export const SettingsItem = ({ item, handlePress, type }: Props) => {
  const { t } = useTranslation();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const onPress = () => {
    if (type === 'confidentiality') {
      handlePress(item);
    } else if (item.route) {
      router.push(item.route);
    } else {
      handlePress(item); // fallback for other types
    }
  };

  return (
    <TouchableOpacity
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        gap: 10,
      }}
      onPress={onPress}
    >
      {item.icon && <View style={{ width: rs(20) }}>{item.icon}</View>}
      <Text style={{ color: colors.textColor, flex: 1, fontSize: 16 }}>
        {t(item.option)}
      </Text>
      <ArrowRight color={colors.textColor} />
    </TouchableOpacity>
  );
};
