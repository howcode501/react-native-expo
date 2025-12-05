import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Linking,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import ArrowRight from '@/assets/svg/arrow-right';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { navigate } from 'expo-router/build/global-state/routing';
import { SettingsList } from '@/app/(main)/(profile)/(settings)/components/settings-list';

export default function Help() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const OPTIONS = [
    {
      option: t('settings.help.faq'),
      navigation: 'faq',
    },
    {
      option: t('settings.help.how_to_use'),
      navigation: 'how-to-use',
    },
    {
      option: t('settings.help.report_problem'),
      navigation: 'report-problem',
    },
    {
      option: t('settings.help.contact_us'),
      navigation: 'contact-us',
    },
  ];

  const handlePress = async (item) => {
    if (item.navigation) {
      navigate(`(settings)/${item.navigation}`);
    } else if (item.link) {
      try {
        const supported = await Linking.canOpenURL(item.link);
        if (supported) {
          await Linking.openURL(item.link);
        } else {
          Alert.alert(t('error'), t('settings.contact_us.cannot_open_link'));
        }
      } catch (err) {
        Alert.alert(t('error'), err.message);
      }
    }
  };

  return (
    <View
      style={{ flex: 1, padding: 20, backgroundColor: colors.backgroundColor }}
    >
      <SettingsList data={OPTIONS} handlePress={handlePress} />
    </View>
  );
}
