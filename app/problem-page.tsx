import ProblemPinguinIcon from '@/assets/svg/problem-pinguin';
import AutoHeightImage from '@/components/auto_height_image';
import Button from '@/components/button';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { checkNetworkStatus } from '@/utils/networkUtils';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, SafeAreaView, ScrollView, Text, View } from 'react-native';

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
        // Server is back online, navigate back to main app startup flow
        router.replace('/');
      } else if (!networkStatus.hasInternetConnection) {
        // Lost internet connection - show no connection page
        router.replace('/no-connection');
      } else {
        // Server still under maintenance - stay on this page
      }
    } catch (error) {
      console.error('❌ Problem-page: Error during server retry:', error);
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
          contentContainerStyle={{ flexGrow: 1, paddingVertical: 12 }}
        >
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              gap: 30,
              flex: 1,
              justifyContent: 'center',
            }}
          >
            {Platform.OS !== 'web' && (
              <AutoHeightImage
                width="100%"
                source={require('@/assets/images/warning-line.png')}
              />
            )}
            <View
              style={{
                width: '100%',
                alignItems: 'center',
                gap: 40,
                paddingHorizontal: 16,
              }}
            >
              <ProblemPinguinIcon darkmode={colorScheme == 'dark'} />
              <View style={{ width: '100%' }}>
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
                  {t("problem_page.We'llBeBackShortly")}
                </Text>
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
                  {t('problem_page.ThanksForYourPatience')}
                </Text>
              </View>
              <Button
                loading={loading}
                label={t('problem_page.Refresh')}
                onPress={handleRefresh}
              />
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
