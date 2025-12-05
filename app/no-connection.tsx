import NoWifiPinguinIcon from '@/assets/svg/no-wifi-pinguin';
import Button from '@/components/button';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { checkNetworkStatus } from '@/utils/networkUtils';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SafeAreaView, ScrollView, Text, View } from 'react-native';

export default function NoConnectionScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const handleRefresh = async () => {
    setLoading(true);
    
    try {
      // Check network status again
      const networkStatus = await checkNetworkStatus();
      
      if (networkStatus.hasInternetConnection && networkStatus.isServerAccessible) {
        // Network is restored, navigate back to main app startup flow
        router.replace('/');
      } else if (networkStatus.hasInternetConnection && !networkStatus.isServerAccessible) {
        // Internet is back but server is down - show maintenance page
        router.replace('/problem-page');
      } else {
        // Still no internet connection - stay on this page
      }
    } catch (error) {
      console.error('❌ No-connection: Error during network retry:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: Colors[colorScheme].backgroundColor,
      }}
    >
      <View
        style={{
          backgroundColor: Colors[colorScheme].backgroundColor,
          flex: 1,
        }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexGrow: 1,
            paddingVertical: 12,
            paddingHorizontal: 16,
          }}
        >
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              gap: 40,
              flex: 1,
              justifyContent: 'center',
            }}
          >
            <NoWifiPinguinIcon darkmode={colorScheme == 'dark'} />
            <View style={{ width: '100%', alignItems: 'center', gap: 10 }}>
              <Text
                style={{
                  fontWeight: 400,
                  fontSize: 20,
                  lineHeight: 30,
                  letterSpacing: 0.15,
                  textAlign: 'center',
                  maxWidth: 768,
                  color: Colors[colorScheme].textColor,
                }}
              >
                {t('no_connection_page.InternetConnectionLost')}
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  letterSpacing: 0.15,
                  textAlign: 'center',
                  maxWidth: 768,
                  color: Colors[colorScheme].textColor,
                }}
              >
                {t(
                  'no_connection_page.PleaseCheckYourInternetConnectionAndTryAgain',
                )}
              </Text>
            </View>
            <Button
              loading={loading}
              label={t('no_connection_page.Refresh')}
              onPress={handleRefresh}
            />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
