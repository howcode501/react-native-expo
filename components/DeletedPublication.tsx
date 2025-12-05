import React from 'react';
import { View, Text } from 'react-native';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/Colors';
import { useTranslation } from 'react-i18next';

interface DeletedPublicationProps {
  style?: any;
}

export const DeletedPublication: React.FC<DeletedPublicationProps> = ({ style }) => {
  const colorScheme = useColorScheme() ?? 'light';
  const { t } = useTranslation();

  return (
    <View
      style={[
        {
          backgroundColor: Colors[colorScheme].boxBackgroundColor,
          borderRadius: 12,
          padding: 16,
          marginLeft: 36,
          marginRight: 16,
          marginTop: 8,
          borderWidth: 1,
          borderColor: Colors[colorScheme].disabledBorderColor,
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 80,
        },
        style,
      ]}
    >
      <Text
        style={{
          color: Colors[colorScheme].textColor,
          fontSize: 16,
          fontWeight: '600',
          textAlign: 'center',
          marginBottom: 4,
        }}
      >
        {t('not_found')}
      </Text>
      <Text
        style={{
          color: Colors[colorScheme].secondaryTextColor,
          fontSize: 14,
          fontWeight: '400',
          textAlign: 'center',
          opacity: 0.7,
        }}
      >
        {t('sorry')}
      </Text>
    </View>
  );
};