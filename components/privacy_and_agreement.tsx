import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Link } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';

interface PrivacyAndAgreementProps {
  width?: number;
}

const PrivacyAndAgreement: React.FC<PrivacyAndAgreementProps> = ({
  width = 480,
}) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();

  return (
    <Text
      style={{
        fontSize: 12,
        fontWeight: '400',
        color: Colors[colorScheme].textColor,
        letterSpacing: 0.4,
        maxWidth: '100%',
        width: width,
      }}
    >
      {t('register_email_address_page.byContinuingYouAgreeTo')}{' '}
      <Link
        style={{ textDecorationLine: 'underline' }}
        href="https://huddle.am/privacy"
      >
        {t('register_email_address_page.privacyPolicy')}
      </Link>{' '}
      {t('register_email_address_page.and')}{' '}
      <Link
        style={{ textDecorationLine: 'underline' }}
        href="https://huddle.am/privacy"
      >
        {t('register_email_address_page.termsOfService')}
      </Link>
    </Text>
  );
};

export default PrivacyAndAgreement;
