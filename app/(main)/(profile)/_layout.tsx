import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

export default function ProfileLayout() {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const theme = Colors[colorScheme];

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: true, headerTitle: " " }} />
      <Stack.Screen 
        name="userProfile/UserProfile" 
        options={{ 
          headerShown: true, // Enable header to show username
          headerTitle: "",
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
        }} 
      />
      <Stack.Screen name="(settings)/account-verification" options={{ headerShown: true, headerBackButtonDisplayMode: 'minimal', headerTitle: t('account_verification'), headerTitleAlign: 'center', headerStyle: { backgroundColor: theme.backgroundColor }, headerTintColor: theme.textColor }} />
      <Stack.Screen
        name="(settings)/index"
        options={{
          headerTitle: t('Settings'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back')
        }}
      />
      <Stack.Screen
        name="(settings)/account-management"
        options={{
          headerTitle: t('settings.account_management.personal_settings'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/account-confidentiality"
        options={{
          headerTitle: t(
            'settings.account_confidentiality.account_confidentiality',
          ),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/change-password"
        options={{
          headerTitle: t('settings.change_password.password_settings'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/saved-publications"
        options={{
          headerTitle: t('settings.account_settings.saved_publications'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
          
        }}
      />
      <Stack.Screen
        name="(settings)/blocked-users"
        options={{
          headerTitle: t('blocked'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/help-page"
        options={{
          headerTitle: t('help'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/information"
        options={{
          headerTitle: t('information'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/language"
        options={{
          headerTitle: t('language'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
        }}
      />
      <Stack.Screen
        name="(settings)/super-mentor"
        options={{
          headerTitle: t('Super mentor'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
        }}
      />
      <Stack.Screen
        name="(settings)/confidentiality-item"
        options={{
          headerTitle: t('settings.account_settings.account_confidentiality'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/personal-information"
        options={{
          headerTitle: t('settings.account_management.personal_settings'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/education-information"
        options={{
          headerTitle: t('Education information'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/change-password-page"
        options={{
          headerTitle: t('Change password'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/delete-account"
        options={{
          headerTitle: t('delete_account'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/deactivate-account"
        options={{
          headerTitle: t('deactivate_account'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/confirm-deleting"
        options={{
          headerTitle: t('delete_account'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/faq"
        options={{
          headerTitle: t('FAQ'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/contact-us"
        options={{
          headerTitle: t('contact_us'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/how-to-use"
        options={{
          headerTitle: t('how_to_use'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/report-problem"
        options={{
          headerTitle: t('report_problem'),
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: theme.backgroundColor },
          headerTintColor: theme.textColor,
          headerBackTitle: t('back'),
        }}
      />
      <Stack.Screen
        name="(settings)/report-problem-success"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
}
