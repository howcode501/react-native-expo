import React from 'react';
import { Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';

interface UserNameProps {
  name: string;
  university: string;
  fontSizeName: number;
  fontSizeUniversity: number;
}

const UserName: React.FC<UserNameProps> = ({
  name,
  university,
  fontSizeName,
  fontSizeUniversity,
}) => {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ color: colors.textColor, fontSize: fontSizeName }}>
        {name}
      </Text>
      <Text
        style={{
          color: colors.secondaryTextColor,
          fontSize: fontSizeUniversity,
        }}
      >
        {university}
      </Text>
    </View>
  );
};

export default UserName;
