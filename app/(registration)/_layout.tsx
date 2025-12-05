import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Platform, Text, TouchableOpacity } from 'react-native';

export default function RootLayout() {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="select_university"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTitleAlign: 'center',
          headerTitle: t('select_university_page.title'),
          headerTintColor: Colors[colorScheme].textColor,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
        }}
      />
      <Stack.Screen
        name="register_email_address"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTitleAlign: 'center',
          headerTitle: t('register_email_address_page.title'),
          headerTintColor: Colors[colorScheme].textColor,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
        }}
      />
      <Stack.Screen
        name="email_verification"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTitleAlign: 'center',
          headerTitle: t('email_verification_page.title'),
          headerTintColor: Colors[colorScheme].textColor,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
        }}
      />
      <Stack.Screen
        name="personal_information"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTitleAlign: 'center',
          headerTitle: t('personal_information_page.title'),
          headerTintColor: Colors[colorScheme].textColor,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
        }}
      />
      <Stack.Screen
        name="account_information"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTitleAlign: 'center',
          headerTitle: t('account_information_page.title'),
          headerTintColor: Colors[colorScheme].textColor,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
        }}
      />
      <Stack.Screen
        name="education"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTitleAlign: 'center',
          headerTitle: t('education_page.title'),
          headerTintColor: Colors[colorScheme].textColor,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
        }}
      />
      <Stack.Screen
        name="profile_image"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTitle: '',
          headerTintColor: Colors[colorScheme].textColor,
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: Colors[colorScheme].backgroundColor,
          },
          headerRight: () => (
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                paddingRight: Platform.OS === 'web' ? 16 : 0,
              }}
              onPress={() => router.replace('/(main)/(home)/feed')}
            >
              <Text
                style={{
                  color: Colors[colorScheme].textColor,
                  fontSize: 14,
                  fontWeight: '400',
                }}
              >
                {t('profile_image_page.skip')}
              </Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen
        name="forgot_password"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTitleAlign: 'center',
          headerTitle: t('forgot_password_page.title'),
          headerTintColor: Colors[colorScheme].textColor,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
        }}
      />
      <Stack.Screen
        name="password_reset_verification"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTitleAlign: 'center',
          headerTitle: t('email_verification_page.title'),
          headerTintColor: Colors[colorScheme].textColor,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
        }}
      />
      <Stack.Screen
        name="change_password"
        options={{
          headerShown: true,
          headerBackButtonDisplayMode: 'minimal',
          headerTitleAlign: 'center',
          headerTitle: t('change_password_page.title'),
          headerTintColor: Colors[colorScheme].textColor,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: Colors[colorScheme].backgroundColor },
        }}
      />
      <Stack.Screen
        name="password_reset_success"
        options={{ headerShown: false }}
      />
    </Stack>
  );
}
