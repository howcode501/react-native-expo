import { postForgetNewPassword } from '@/axios/services/authService';
import MainButton from '@/components/button';
import TextInput from '@/components/text_input';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SafeAreaView, ScrollView, Text, View } from 'react-native';

const PASSWORD_MIN_LENGTH = 6;

const getPasswordWarning = (
  password: string,
  t: (key: string) => string,
): string => {
  if (password.length < PASSWORD_MIN_LENGTH)
    return '· Must be at least 6 characters long';
  return '';
};

const getConfirmPasswordWarning = (
  password: string,
  confirmPassword: string,
  t: (key: string) => string,
): string => {
  if (confirmPassword.length === 0) return '';
  if (confirmPassword.length < PASSWORD_MIN_LENGTH)
    return '· Must be at least 6 characters long';
  if (password !== confirmPassword)
    return '· Passwords do not match';
  return '';
};

export default function ChangePassword() {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const params = useLocalSearchParams();
  const [passwordWarning, setPasswordWarning] = useState('');
  const [confirmPasswordWarning, setConfirmPasswordWarning] = useState('');

  const getPasswordSuccess = (
    password: string,
    t: (key: string) => string,
  ): string =>
    password.length > 0 && !getPasswordWarning(password, t)
      ? t('account_information_page.passwordSuccess')
      : '';

  const handlePasswordBlur = () => {
    setPasswordWarning(getPasswordWarning(password, t));
    if (confirmPassword.length > 0) {
      setConfirmPasswordWarning(
        getConfirmPasswordWarning(password, confirmPassword, t),
      );
    }
  };

  const handleConfirmPasswordBlur = () => {
    setConfirmPasswordWarning(
      getConfirmPasswordWarning(password, confirmPassword, t),
    );
  };

  const handleSave = () => {
    const passwordWarn = getPasswordWarning(password, t);
    const confirmWarn = getConfirmPasswordWarning(password, confirmPassword, t);

    setPasswordWarning(passwordWarn);
    setConfirmPasswordWarning(confirmWarn);

    if (passwordWarn || confirmWarn) {
      // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      return;
    }
    postForgetNewPassword(password)
      .then(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.push({
          pathname: '/(registration)/password_reset_success',
          params: {
            ...params,
          },
        });
      })
      .catch((err: any) => {
        setPasswordWarning(err?.response?.data?.detail || 'Error updating password');
      });
  };

  const isPasswordValid = !getPasswordWarning(password, t);
  const isConfirmPasswordValid = !getConfirmPasswordWarning(
    password,
    confirmPassword,
    t,
  );

  return (
    <SafeAreaView
      style={{ backgroundColor: Colors[colorScheme].backgroundColor, flex: 1 }}
    >
      <View style={{ flex: 1 }}>
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 12,
          }}
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
        >
          <View
            style={{
              width: '100%',
              flexGrow: 1,
              gap: 24,
              alignItems: 'center',
            }}
          >
            <View style={{ width: '100%' }}>
              <Text
                style={{
                  fontWeight: 400,
                  fontSize: 12,
                  letterSpacing: 0.4,
                  color: Colors[colorScheme].textColor,
                  width: '100%',
                }}
              >
                {t('change_password_page.description')}
              </Text>
              <Text
                style={{
                  fontWeight: 400,
                  fontSize: 12,
                  letterSpacing: 0.4,
                  color: Colors[colorScheme].textColor,
                  width: '100%',
                }}
              >
                {t('change_password_page.rules')}
              </Text>
            </View>
            <TextInput
              label={t('account_information_page.password')}
              placeholder={t('account_information_page.password')}
              value={password}
              type="password"
              onChangeText={(val) => {
                setPassword(val);
                setPasswordWarning('');
                if (confirmPassword.length > 0) {
                  setConfirmPasswordWarning('');
                }
              }}
              onBlur={handlePasswordBlur}
              warning={passwordWarning}
              success={getPasswordSuccess(password, t)}
            />
            <TextInput
              label={t('account_information_page.confirmPassword')}
              placeholder={t('account_information_page.confirmPassword')}
              value={confirmPassword}
              type="password"
              onChangeText={(val) => {
                setConfirmPassword(val);
                setConfirmPasswordWarning('');
              }}
              onBlur={handleConfirmPasswordBlur}
              warning={confirmPasswordWarning}
              success={
                // Only show success if there is no warning and passwords are non-empty and match
                confirmPassword.length > 0 &&
                password.length > 0 &&
                !getConfirmPasswordWarning(password, confirmPassword, t) &&
                password === confirmPassword
                  ? t('account_information_page.confirmPasswordSuccess')
                  : ''
              }
            />
            {password.length > 0 &&
              confirmPassword.length > 0 &&
              isPasswordValid &&
              isConfirmPasswordValid && (
                <MainButton
                  label={t('account_information_page.continue').toUpperCase()}
                  onPress={handleSave}
                />
              )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
