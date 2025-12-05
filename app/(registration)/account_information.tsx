import { postSecuritySignUp } from '@/axios/services/authService';
import MainButton from '@/components/button';
import TextInput from '@/components/text_input';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SafeAreaView, ScrollView, View } from 'react-native';

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_DIGIT_REGEX = /[0-9]/;
const PASSWORD_SPECIAL_REGEX = /[@#$%?&!(),./]/;
const PASSWORD_LOWER_REGEX = /[a-z]/;
const PASSWORD_UPPER_REGEX = /[A-Z]/;

const getPasswordWarning = (
  password: string,
  t: (key: string) => string,
): string => {
  if (password.length < PASSWORD_MIN_LENGTH)
    return (
      t('account_information_page.passwordMinLength') ||
      '· Must be at least 8 characters long'
    );
  if (!PASSWORD_DIGIT_REGEX.test(password))
    return (
      t('account_information_page.passwordDigit') ||
      '· Use at least one digit (0-9)'
    );
  if (!PASSWORD_SPECIAL_REGEX.test(password))
    return (
      t('account_information_page.passwordSpecial') ||
      '· Use at least one special character (@#$%?&!(),./)'
    );
  if (
    !PASSWORD_LOWER_REGEX.test(password) ||
    !PASSWORD_UPPER_REGEX.test(password)
  )
    return (
      t('account_information_page.passwordCase') ||
      '· Use lowercase and uppercase letters (a-Z)'
    );
  return '';
};

const getConfirmPasswordWarning = (
  password: string,
  confirmPassword: string,
  t: (key: string) => string,
): string => {
  if (confirmPassword.length === 0) return '';
  if (password !== confirmPassword)
    return (
      t('account_information_page.passwordsDoNotMatch') ||
      '· Passwords do not match'
    );
  return '';
};

const getUsernameWarning = (
  username: string,
  t: (key: string) => string,
): string => {
  const usernameRegex = /^[a-z0-9_]+$/;
  if (username.length === 0) return '';
  // Check minimum length (4+ characters)
  if (username.length < 4)
    return (
      t('account_information_page.usernameMinLength') ||
      '· Username must be at least 4 characters long'
    );
  // Check username format (lowercase letters, numbers, underscores only)
  if (!usernameRegex.test(username))
    return (
      t('account_information_page.usernameFormat') ||
      '· Username can only contain lowercase letters, numbers, and underscores'
    );
  return '';
};

export default function AccountInformation() {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const params = useLocalSearchParams();
  const [usernameWarning, setUsernameWarning] = useState('');
  const [passwordWarning, setPasswordWarning] = useState('');
  const [confirmPasswordWarning, setConfirmPasswordWarning] = useState('');
  const [loading, setLoading] = useState(false);
  const getPasswordSuccess = (
    password: string,
    t: (key: string) => string,
  ): string =>
    password.length > 0 && !getPasswordWarning(password, t)
      ? t('account_information_page.passwordSuccess')
      : '';

  const handleUsernameBlur = () => {
    setUsernameWarning(getUsernameWarning(username, t));
  };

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
    setLoading(true);
    const usernameWarn = getUsernameWarning(username, t);
    const passwordWarn = getPasswordWarning(password, t);
    const confirmWarn = getConfirmPasswordWarning(password, confirmPassword, t);

    setUsernameWarning(usernameWarn);
    setPasswordWarning(passwordWarn);
    setConfirmPasswordWarning(confirmWarn);

    if (usernameWarn || passwordWarn || confirmWarn) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setLoading(false);
      return;
    }
    try {
      postSecuritySignUp({
        username: username,
        password: password,
      })
        .then((response) => {
          setLoading(false);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          router.push({
            pathname: '/(registration)/education',
            params: {
              ...params,
              username: username,
            },
          });
        })
        .catch((error) => {
          setLoading(false);
          
          // Handle username already exists error
          if (error?.response?.status === 400) {
            const errorData = error?.response?.data;
            let errorMessage = '';
            
            // Check different possible error formats
            if (errorData?.username?.[0]) {
              errorMessage = errorData.username[0];
            } else if (errorData?.non_field_errors?.[0]) {
              errorMessage = errorData.non_field_errors[0];
            } else if (errorData?.detail) {
              errorMessage = errorData.detail;
            }
            
            // If error message contains 'username', show username taken error
            if (errorMessage && errorMessage.toLowerCase().includes('username')) {
              setUsernameWarning(
                t('account_information_page.usernameTaken') || 
                '· Username is already taken'
              );
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
          }
        });
    } catch (error) {
      setLoading(false);
    }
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
            <TextInput
              label={t('account_information_page.username')}
              placeholder={t('account_information_page.username')}
              value={username}
              onChangeText={(val) => {
                setUsername(val);
                // Clear any previous warnings (both client-side and server-side)
                setUsernameWarning('');
              }}
              onBlur={handleUsernameBlur}
              warning={usernameWarning}
            />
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
            {username.length > 0 &&
              password.length > 0 &&
              confirmPassword.length > 0 &&
              isPasswordValid &&
              isConfirmPasswordValid && (
                <MainButton
                  label={t('account_information_page.continue').toUpperCase()}
                  onPress={handleSave}
                  loading={loading}
                />
              )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
