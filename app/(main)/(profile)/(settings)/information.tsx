import { SettingsList } from '@/app/(main)/(profile)/(settings)/components/settings-list';
import Facebook from '@/assets/svg/facebook';
import Instagram from '@/assets/svg/instagram';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { rs } from '@/utils/ResponsiveSize';
import { navigate } from 'expo-router/build/global-state/routing';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  FlatList,
  Linking,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function Information() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const OPTIONS = [
    {
      option: t('settings.help.privacy_policy'),
      navigation: null,
      link: 'https://huddle.am/privacy',
    },
    {
      option: t('settings.help.about_us'),
      navigation: null,
      link: 'https://huddle.am/about',
    },
  ];

  const handlePress = async (item: { navigation?: string; link?: string }) => {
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
        Alert.alert(t('error'), (err as Error).message || 'Unknown error');
      }
    }
  };
  const socialMedia = [
    {
      icon: <Facebook color={colors.textColor} />,
      label: 'Facebook',
      answer: '@Huddle.icy',
      link: 'https://www.facebook.com/Huddle.icy?locale=ru_RU',
    },
    {
      icon: <Instagram color={colors.textColor} />,
      label: 'Instagram',
      answer: '@huddle.official',
      link: 'https://www.instagram.com/huddle.official/',
    },
  ];

  return (
    <View
      style={{ flex: 1, padding: 20, backgroundColor: colors.backgroundColor }}
    >
      <SettingsList data={OPTIONS} handlePress={handlePress} />
      <FlatList
        contentContainerStyle={{
          gap: 16,
          backgroundColor: colors.boxBackgroundColor,
          padding: 16,
          borderRadius: 20,
          marginTop: 20,
        }}
        style={{ flexGrow: 0 }}
        data={socialMedia}
        ListHeaderComponent={() => (
          <Text style={{ color: colors.textColor, fontSize: 16 }}>
            {t('settings.contact_us.social_media')}
          </Text>
        )}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={async () => {
              if (item.link) {
                try {
                  const supported = await Linking.canOpenURL(item.link);
                  if (supported) {
                    await Linking.openURL(item.link);
                  } else {
                    Alert.alert(t('error'), t('settings.contact_us.cannot_open_link'));
                  }
                } catch (err) {
                  Alert.alert(t('error'), (err as Error).message || 'Unknown error');
                }
              }
            }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
          >
            <View style={{ width: rs(30), alignItems: 'center' }}>
              {item.icon}
            </View>
            <View style={{ gap: 5 }}>
              <Text style={{ fontSize: 16, color: colors.textColor }}>
                {item.label}
              </Text>
              <Text style={{ fontSize: 12, color: colors.secondaryTextColor }}>
                {item.answer}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
