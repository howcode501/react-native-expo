import React from 'react';
import { Modal, View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { Button } from '@/components/button';
import { useSelector } from 'react-redux';
import { selectLoading } from '@/redux/slices/SettingsSlice/SettingsSlice';

export const UnblockAccount = ({
  visible,
  setVisible,
  handleUnblockAccount,
}: {
  visible: boolean;
  setVisible: SetState;
  handleUnblockAccount: () => void;
}) => {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const loading = useSelector(selectLoading);
  return (
    <View
      style={{
        flex: 1,
        padding: 16,
      }}
    >
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          onPress={() => setVisible(false)}
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.6)',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <View
            onStartShouldSetResponder={() => true}
            style={{
              backgroundColor: colors.backgroundColor,
              borderRadius: 20,
              padding: 14,
              elevation: 5,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                fontSize: 24,
                marginBottom: 12,
                color: colors.textColor
              }}
            >
              {t('settings.block.unblockUser')}
            </Text>
            <Text
              style={{
                marginBottom: 16,
                marginTop: 5,
                color: colors.secondaryTextColor,
                fontSize: 16,
                width: '100%',
              }}
            >
              {' '}
              {t('settings.block.unblockUserDescription')}
            </Text>
            <View style={{ gap: 8 }}>
              <Button
                secondary={true}
                label={t('settings.block.unblock')}
                onPress={handleUnblockAccount}
              />
              <Button
                label={t('settings.block.cancel')}
                onPress={() => setVisible(false)}
              />
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};
