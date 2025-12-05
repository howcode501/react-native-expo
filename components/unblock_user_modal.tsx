import { Button } from '@/components/button';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, Text, View } from 'react-native';

export const UnblockUserModal = ({
  visible,
  setVisible,
  handleUnblockUser,
  firstName,
  lastName,
  isLoading = false,
}: {
  visible: boolean;
  setVisible: (visible: boolean) => void;
  handleUnblockUser: () => void;
  firstName?: string;
  lastName?: string;
  isLoading?: boolean;
}) => {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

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
                color: colors.textColor,
                fontWeight: '600',
                textAlign: 'center',
              }}
            >
              {t('blockedUser.unblockConfirm', { firstName, lastName })}
            </Text>
            <Text
              style={{
                marginBottom: 16,
                marginTop: 5,
                color: colors.secondaryTextColor,
                fontSize: 16,
                width: '100%',
                textAlign: 'center',
              }}
            >
              {t('blockedUser.unblockDescription')}
            </Text>
            <View style={{ gap: 8, width: '100%' }}>
              <Button
                secondary={true}
                label={t('blockedUser.unblockButton')}
                onPress={handleUnblockUser}
                loading={isLoading}
              />
              <Button
                label={t('button.cancel')}
                onPress={() => setVisible(false)}
              />
            </View>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};