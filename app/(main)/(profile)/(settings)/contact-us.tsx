import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  LayoutAnimation,
  Platform,
  UIManager,
  Linking,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import ArrowRight from '@/assets/svg/arrow-right';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { useState } from 'react';
import ArrowDown from '@/assets/svg/arrow-down';
import ArrowUp from '@/assets/svg/arrow-up';
import { rs } from '@/utils/ResponsiveSize';
import Email from '@/assets/svg/email';
import Telegram from '@/assets/svg/telegram';
import Facebook from '@/assets/svg/facebook';
import Instagram from '@/assets/svg/instagram';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function ContactUs() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const openLink = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(t('error'), t('settings.contact_us.cannot_open_link'));
      }
    } catch (err) {}
  };

  const customerSupport = [
    {
      icon: <Email color={colors.textColor} />,
      label: t('settings.contact_us.email'),
      answer: 'contact@huddle.am',
      link: 'mailto:contact@huddle.am',
    },
    {
      icon: <Telegram color={colors.textColor} />,
      label: t('settings.contact_us.telegram'),
      answer: '@huddlesupport',
      link: 'https://t.me/huddlesupport',
    },
  ];

  const socialMedia = [
    {
      icon: <Facebook color={colors.textColor} />,
      label: 'Facebook',
      answer: '@Huddle.icy',
      link: 'https://www.facebook.com/Huddle.icy',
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
      style={{
        flex: 1,
        padding: 20,
        gap: 20,
        backgroundColor: colors.backgroundColor,
      }}
    >
      <FlatList
        contentContainerStyle={{
          gap: 16,
          backgroundColor: colors.boxBackgroundColor,
          padding: 16,
          borderRadius: 20,
        }}
        style={{ flexGrow: 0 }}
        data={customerSupport}
        ListHeaderComponent={() => (
          <Text style={{ color: colors.textColor, fontSize: 16 }}>
            {t('settings.contact_us.customer_support')}
          </Text>
        )}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => item.link && openLink(item.link)}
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
      <FlatList
        contentContainerStyle={{
          gap: 16,
          backgroundColor: colors.boxBackgroundColor,
          padding: 16,
          borderRadius: 20,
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
            onPress={() => item.link && openLink(item.link)}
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
