import { postForgetPassword } from '@/axios/services/authService';
import Button from '@/components/button';
import TextInput from '@/components/text_input';
import { Colors } from '@/constants/Colors';
import { STORAGE } from '@/constants/keys/storage';
import { useColorScheme } from '@/hooks/useColorScheme';
import { saveTokenSecure } from '@/utils/secureStoreUtil';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SafeAreaView, ScrollView, Text, View } from 'react-native';

export default function ForgotPassword() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const [email, setEmail] = useState('');
  const [warning, setWarning] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailChange = (text: string) => setEmail(text);

  const handleContinue = async () => {
    
    if (!email.trim()) {
      setWarning('Please enter an email address');
      return;
    }

    try {
      setWarning('');
      setLoading(true);
      
      const response = await postForgetPassword(email);
      
      // If we get a 200 response, navigate to verification page
      if (response.status === 200) {
        
        // Save token if it exists in the response
        if (response?.data?.reset_session?.token) {
          await saveTokenSecure(STORAGE.secureToken, response.data.reset_session.token);
        }
        
        setLoading(false);
        router.push({
          pathname: '/(registration)/password_reset_verification',
          params: {
            email: email,
          },
        });
      } else {
        setLoading(false);
        setWarning('Unexpected response from server');
      }
      
    } catch (err: any) {
      setLoading(false);
      
      // Handle specific error cases
      if (err?.response?.status === 400) {
        setWarning(t('forgot_password_page.noMailFound'));
      } else {
        setWarning(err?.response?.data?.detail || err?.message || t('defaultError'));
      }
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
              gap: 20,
              flex: 1,
              zIndex: 100,
            }}
          >
            <Text
              style={{
                maxWidth: 768,
                width: '100%',
                fontWeight: 400,
                fontSize: 14,
                letterSpacing: 0.25,
                textAlign: 'center',
                color: Colors[colorScheme].textColor,
              }}
            >
              {t('forgot_password_page.description')}
            </Text>
            <TextInput
              onChangeText={handleEmailChange}
              warning={warning}
              type="text"
              placeholder={t('forgot_password_page.placeholder')}
            />
            <Button
              loading={loading}
              label={t('forgot_password_page.verify').toUpperCase()}
              onPress={() => {
                handleContinue();
              }}
              disabled={!email.trim() || loading}
            />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
