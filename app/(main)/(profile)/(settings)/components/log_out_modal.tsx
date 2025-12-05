import React from 'react';
import { Modal, View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { Button } from '@/components/button';
import { useSelector } from 'react-redux';
import { selectLoading } from '@/redux/slices/SettingsSlice/SettingsSlice';
import Logout from '@/assets/svg/logout';

export const LogOutModal = ({
  visible,
  setVisible,
  handleLogout,
}: {
  visible: boolean;
  setVisible: (visible: boolean) => void;
  handleLogout: () => void;
}) => {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const loading = useSelector(selectLoading);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={() => setVisible(false)}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.6)',
          justifyContent: 'center',
          padding: 20,
        }}
      >
        {/* Background click to close */}
        <Pressable
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
          onPress={() => setVisible(false)}
        />

        {/* Modal content */}
        <View
          style={{
            backgroundColor: colors.backgroundColor,
            borderRadius: 20,
            padding: 24,
            elevation: 5,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Logout color={colors.textColor} />
          <Text
            style={{
              fontSize: 20,
              marginBottom: 12,
              color: colors.textColor,
              marginTop: 5,
            }}
          >
            {t('settings.logOut.logOutFromAccount')}
          </Text>
          <Text
            style={{
              marginBottom: 16,
              marginTop: 5,
              color: colors.secondaryTextColor,
              textAlign: 'center',
            }}
          >
            {t('settings.logOut.logOutDescription')}
          </Text>

          <View style={{ gap: 8, width: '100%' }}>
            <Button
              label={t('settings.logOut.cancel')}
              onPress={() => setVisible(false)}
            />
            <Button
              secondary
              label={t('settings.logOut.logOut')}
              onPress={handleLogout}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
