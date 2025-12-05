import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Link } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';

const ForgotPassword: React.FC<{}> = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();

  return (
    <Link
      href="/(registration)/forgot_password"
      style={{
        fontSize: 14,
        fontWeight: '400',
        textDecorationLine: 'underline',
        color: Colors[colorScheme].redColor,
        letterSpacing: 0.25,
        maxWidth: '100%',
        textAlign: 'center',
      }}
    >
      {t('login_page.forgotPassword')}
    </Link>
  );
};

export default ForgotPassword;
