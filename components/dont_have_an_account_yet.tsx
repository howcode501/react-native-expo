import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Link } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';

const DontYouHaveAnAccountYet: React.FC<{}> = () => {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();

  return (
    <Text
      style={{
        fontSize: 14,
        fontWeight: '400',
        color: Colors[colorScheme].textColor,
        letterSpacing: 0.25,
        textAlign: 'center',
      }}
    >
      {t('login_page.dontHaveAnAccountYet')}{' '}
      <Link
        style={{
          fontSize: 14,
          fontWeight: '700',
          textDecorationLine: 'underline',
          color: Colors[colorScheme].textColor,
          letterSpacing: 0.25,
        }}
        href="/(registration)/select_university"
      >
        {t('login_page.signUp')}
      </Link>
    </Text>
  );
};

export default DontYouHaveAnAccountYet;
