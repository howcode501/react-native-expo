// ConfirmDeleting.tsx
import { DeleteAccountModal } from '@/app/(main)/(profile)/(settings)/components/delete_account_modal';
import Button from '@/components/button';
import TextInput from '@/components/text_input';
import { Colors } from '@/constants/Colors';
import { useAppDispatch } from '@/hooks/redux/useRedux';
import { useColorScheme } from '@/hooks/useColorScheme';
import { selectProfileInfo } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { deleteUserAccount } from '@/redux/slices/SettingsSlice/asyncthunk';
import { SmartImageUtil } from '@/utils/imageUtils/smartImageUtil';
import { clearAllSecureData } from '@/utils/secureStoreUtil';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { useSelector } from 'react-redux';

export default function ConfirmDeleting() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const [visible, setVisible] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const dispatch = useAppDispatch();
  const router = useRouter();
  const params = useLocalSearchParams();
  const profileData = useSelector(selectProfileInfo);

  const selectedReasons: string[] = params.reasons
    ? JSON.parse(params.reasons as string)
    : [];

  const handleDeleteAccount = async () => {
    try {
      setError(''); // Clear any previous errors
      
      const resultAction = await dispatch(
        deleteUserAccount({
          password,
          reason: selectedReasons.join('; '),
          refresh_token: '', // This is handled in the thunk
        }),
      );
      
      if (deleteUserAccount.fulfilled.match(resultAction)) {
        // Account successfully deleted
        setVisible(false);
        
        // Clear all secure data and navigate to login
        await clearAllSecureData();
        router.replace('/(registration)');
      } else {
        // Handle deletion failure
        const errorMessage = resultAction.payload as string || 'Failed to delete account';
        setError(errorMessage);
        console.error('Account deletion failed:', resultAction.payload);
      }
    } catch (error) {
      const errorMessage = 'An unexpected error occurred';
      setError(errorMessage);
      console.error('Error during account deletion:', error);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 20,
        backgroundColor: colors.backgroundColor,
        gap: 20,
        paddingBottom: 100,
      }}
      pointerEvents="auto"
    >
      <SmartImageUtil
        imgKey={profileData?.avatar?.current?.url}
        borderRadius={30}
        width={60}
        height={60}
        onLoad={() => {}}
        onError={() => {}}
        style={{}}
      />
      <Text
        style={{
          color: colors.textColor,
          fontSize: 16,
          textAlign: 'center',
          width: 250,
        }}
      >
        {t('settings.delete_account.confirm_deletion')}
      </Text>
      <View style={{ width: '100%', alignItems: 'center' }}>
        <TextInput
          label={t('settings.delete_account.password')}
          height={70}
          type="password"
          value={password}
          onChangeText={setPassword}
          placeholder={t('settings.settings.delete_account.enter_password')}
          autoCapitalize="none"
          width={300}
          warning={error}
        />
      </View>
      <Button
        label={t('settings.delete_account.continue')}
        onPress={() => setVisible(true)}
      />
      {/* <ForgotPassword /> */}
      <DeleteAccountModal
        visible={visible}
        setVisible={setVisible}
        handleDeleteAccount={handleDeleteAccount}
      />
    </View>
  );
}
