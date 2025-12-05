import { Button } from '@/components/button';
import TextInput from '@/components/text_input';
import { Colors } from '@/constants/Colors';
import { useAppDispatch } from '@/hooks/redux/useRedux';
import { useColorScheme } from '@/hooks/useColorScheme';
import { setUserNewPassword } from '@/redux/slices/SettingsSlice/asyncthunk';
import {
  selectLoading,
  selectSettingsError,
} from '@/redux/slices/SettingsSlice/SettingsSlice';
import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, Text, View } from 'react-native';
import { useSelector } from 'react-redux';

// Password validation constants (same as registration)
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_DIGIT_REGEX = /[0-9]/;
const PASSWORD_SPECIAL_REGEX = /[@#$%?&!(),./]/;
const PASSWORD_LOWER_REGEX = /[a-z]/;
const PASSWORD_UPPER_REGEX = /[A-Z]/;

// Password validation function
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

// Confirm password validation function
const getConfirmPasswordWarning = (
  password: string,
  confirmPassword: string,
  t: (key: string) => string,
): string => {
  if (confirmPassword.length === 0) return '';
  if (confirmPassword.length < PASSWORD_MIN_LENGTH)
    return (
      t('account_information_page.passwordMinLength') ||
      '· Must be at least 8 characters long'
    );
  if (!PASSWORD_DIGIT_REGEX.test(confirmPassword))
    return (
      t('account_information_page.passwordDigit') ||
      '· Use at least one digit (0-9)'
    );
  if (!PASSWORD_SPECIAL_REGEX.test(confirmPassword))
    return (
      t('account_information_page.passwordSpecial') ||
      '· Use at least one special character (@#$%?&!(),./)'  
    );
  if (
    !PASSWORD_LOWER_REGEX.test(confirmPassword) ||
    !PASSWORD_UPPER_REGEX.test(confirmPassword)
  )
    return (
      t('account_information_page.passwordCase') ||
      '· Use lowercase and uppercase letters (a-Z)'
    );
  if (password !== confirmPassword)
    return (
      t('account_information_page.passwordsDoNotMatch') ||
      '· Passwords do not match'
    );
  return '';
};

// New password vs current password validation
const getNewPasswordSameAsCurrentWarning = (
  currentPassword: string,
  newPassword: string,
  t: (key: string) => string,
): string => {
  if (newPassword.length === 0 || currentPassword.length === 0) return '';
  if (currentPassword === newPassword)
    return (
      t('settings.change_password.same_as_current_error') ||
      '· New password must be different from current password'
    );
  return '';
};

// Password success message
const getPasswordSuccess = (
  password: string,
  t: (key: string) => string,
): string =>
  password.length > 0 && !getPasswordWarning(password, t)
    ? t('account_information_page.passwordSuccess') || '✓ Password meets requirements'
    : '';

export default function ChangePasswordPage() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const dispatch = useAppDispatch();
  const selectedError = useSelector(selectSettingsError);
  const loading = useSelector(selectLoading);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  
  // Validation warnings
  const [currentPasswordWarning, setCurrentPasswordWarning] = useState('');
  const [newPasswordWarning, setNewPasswordWarning] = useState('');
  const [confirmPasswordWarning, setConfirmPasswordWarning] = useState('');

  // Validation handler functions
  const handleCurrentPasswordBlur = () => {
    // For current password, we only check if it's not empty
    setCurrentPasswordWarning(currentPassword.length === 0 ? '' : '');
  };

  const handleNewPasswordBlur = () => {
    const passwordWarn = getPasswordWarning(newPassword, t);
    const sameAsCurrentWarn = getNewPasswordSameAsCurrentWarning(currentPassword, newPassword, t);
    
    // Priority: show same-as-current error first, then password requirements
    setNewPasswordWarning(sameAsCurrentWarn || passwordWarn);
    
    if (confirmPassword.length > 0) {
      setConfirmPasswordWarning(
        getConfirmPasswordWarning(newPassword, confirmPassword, t),
      );
    }
  };

  const handleConfirmPasswordBlur = () => {
    setConfirmPasswordWarning(
      getConfirmPasswordWarning(newPassword, confirmPassword, t),
    );
  };

  const handleChangePassword = () => {
    const newPasswordWarn = getPasswordWarning(newPassword, t);
    const sameAsCurrentWarn = getNewPasswordSameAsCurrentWarning(currentPassword, newPassword, t);
    const confirmWarn = getConfirmPasswordWarning(newPassword, confirmPassword, t);
    
    // Priority: show same-as-current error first, then password requirements
    const finalNewPasswordWarn = sameAsCurrentWarn || newPasswordWarn;
    
    setNewPasswordWarning(finalNewPasswordWarn);
    setConfirmPasswordWarning(confirmWarn);
    
    if (finalNewPasswordWarn || confirmWarn) {
      return;
    }
    
    dispatch(
      setUserNewPassword({
        new_password: newPassword,
        current_password: currentPassword,
      }),
    ).then(() => {
      router.back();
    });
  };

  // Validation states
  const isCurrentPasswordValid = currentPassword.length > 0;
  const isNewPasswordValid = !getPasswordWarning(newPassword, t) && !getNewPasswordSameAsCurrentWarning(currentPassword, newPassword, t);
  const isConfirmPasswordValid = !getConfirmPasswordWarning(
    newPassword,
    confirmPassword,
    t,
  );
  
  const isFormValid = 
    isCurrentPasswordValid &&
    isNewPasswordValid &&
    isConfirmPasswordValid &&
    newPassword.length > 0 &&
    confirmPassword.length > 0;

  return (
    <ScrollView
      style={{
        flex: 1,
      }}
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingVertical: 20,
        gap: 20,
        justifyContent: 'space-between',
        paddingBottom: 100,
      }}
    >
      <View style={{ gap: 10, flex: 1, width: '100%' }}>
        <Text style={{ color: colors.textColor, fontSize: 20 }}>
          {t('settings.change_password.change_password')}
        </Text>
        <Text style={{ color: colors.secondaryTextColor, fontSize: 14 }}>
          {t('settings.change_password.change_password_description1')}
        </Text>
        <Text style={{ color: colors.secondaryTextColor, fontSize: 14 }}>
          {t('settings.change_password.change_password_description2')}
        </Text>

        <View style={{ gap: 20 }}>
          <TextInput
            label={t('settings.change_password.current_password')}
            type={'password'}
            value={currentPassword}
            onChangeText={(val) => {
              setCurrentPassword(val);
              setCurrentPasswordWarning('');
              // Re-validate new password when current password changes
              if (newPassword.length > 0) {
                const sameAsCurrentWarn = getNewPasswordSameAsCurrentWarning(val, newPassword, t);
                const passwordWarn = getPasswordWarning(newPassword, t);
                setNewPasswordWarning(sameAsCurrentWarn || passwordWarn);
              }
            }}
            onBlur={handleCurrentPasswordBlur}
            placeholder={t('settings.change_password.type_password')}
            warning={selectedError || currentPasswordWarning}
          />
          <TextInput
            label={t('settings.change_password.new_password')}
            type={'password'}
            value={newPassword}
            onChangeText={(val) => {
              setNewPassword(val);
              setNewPasswordWarning('');
              if (confirmPassword.length > 0) {
                setConfirmPasswordWarning('');
              }
            }}
            onBlur={handleNewPasswordBlur}
            placeholder={t('settings.change_password.type_password')}
            warning={newPasswordWarning}
            success={!newPasswordWarning ? getPasswordSuccess(newPassword, t) : ''}
          />
          <TextInput
            label={t('settings.change_password.confirm_password')}
            type={'password'}
            value={confirmPassword}
            onChangeText={(val) => {
              setConfirmPassword(val);
              setConfirmPasswordWarning('');
            }}
            onBlur={handleConfirmPasswordBlur}
            placeholder={t('settings.change_password.type_password')}
            warning={confirmPasswordWarning}
            success={
              !confirmPasswordWarning &&
              confirmPassword.length > 0 &&
              newPassword.length > 0 &&
              !getConfirmPasswordWarning(newPassword, confirmPassword, t) &&
              newPassword === confirmPassword
                ? t('account_information_page.confirmPasswordSuccess') || '✓ Passwords match'
                : ''
            }
          />
        </View>

        {/* <View style={{ width: '100%' }}>
          <ForgotPassword />
        </View> */}
      </View>

      {isFormValid && (
        <Button
          label={t('settings.change_password.change_password')}
          onPress={handleChangePassword}
          loading={loading}
        />
      )}
    </ScrollView>
  );
}
