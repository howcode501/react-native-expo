import { FlatList, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { SettingsItem } from '@/app/(main)/(profile)/(settings)/components/settings-item';

export const SettingsList = ({
  data,
  title,
  description1,
  description2,
  handlePress,
  type,
}: {
  data: any[];
  title?: string;
  description1?: string;
  description2?: string;
  handlePress: Function;
  type?: string;
}) => {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{ gap: 10 }}>
      {title && (
        <Text style={{ color: colors.textColor, fontSize: 20 }}>
          {t(title)}
        </Text>
      )}
      {description1 && (
        <Text style={{ color: colors.secondaryTextColor, fontSize: 14 }}>
          {t(description1)}
        </Text>
      )}
      {description2 && (
        <Text style={{ color: colors.secondaryTextColor, fontSize: 14 }}>
          {t(description2)}
        </Text>
      )}

      <FlatList
        nestedScrollEnabled={true}
        style={{
          backgroundColor: colors.boxBackgroundColor,
          borderRadius: 20,
        }}
        data={data}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <SettingsItem
            type={type}
            item={item}
            handlePress={() => handlePress(item)}
          />
        )}
      />
    </View>
  );
};
