import { Button } from '@/components/button';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, Text, View } from 'react-native';

interface UnblockUserModalProps {
  visible: boolean;
  onClose: () => void;
  onUnblock: () => void;
  firstName?: string;
  lastName?: string;
  isLoading?: boolean;
}

export const UnblockUserModal: React.FC<UnblockUserModalProps> = ({
  visible,
  onClose,
  onUnblock,
  firstName,
  lastName,
  isLoading = false,
}) => {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        onPress={onClose}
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
            padding: 20,
            elevation: 5,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              fontSize: 20,
              fontWeight: '600',
              marginBottom: 8,
              color: colors.textColor,
              textAlign: 'center',
            }}
          >
            {t('blockedUser.unblockConfirm', { firstName, lastName })}
          </Text>
          <Text
            style={{
              fontSize: 14,
              marginBottom: 20,
              color: colors.secondaryTextColor,
              textAlign: 'center',
              lineHeight: 20,
            }}
          >
            {t('blockedUser.unblockDescription')}
          </Text>
          <View style={{ flexDirection: 'row', gap: 12, width: '100%' }}>
            <Button
              label={t('button.cancel')}
              onPress={onClose}
              secondary={true}
              style={{ flex: 1 }}
            />
            <Button
              label={t('blockedUser.unblockButton')}
              onPress={onUnblock}
              loading={isLoading}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </Pressable>
    </Modal>
  );
};

export default UnblockUserModal;