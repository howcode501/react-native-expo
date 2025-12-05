import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import TextInput from '@/components/text_input';
import Button from '@/components/button';
import XIcon from '@/assets/svg/x-icon';
import {
  setBio,
  setNewUsername,
} from '@/redux/slices/SettingsSlice/asyncthunk';
import { selectProfileInfo } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/hooks/redux/useRedux';

export default function ChangeUsername({ visible, setVisible }) {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const profileInfo = useSelector(selectProfileInfo);
  const [newUsername, setUsername] = useState('');
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (profileInfo) {
      setUsername(profileInfo?.username);
    }
  }, [profileInfo]);
  const handleChangeUsername = () => {
    dispatch(setNewUsername(newUsername));
    setVisible(false);
  };

  return (
    <View
      style={{
        flex: 1,
        // justifyContent: 'center',
        padding: 16,
      }}
    >
      {visible && (
        <TouchableOpacity
          onPress={() => setVisible(false)}
          style={{
            width: '100%',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <XIcon />
        </TouchableOpacity>
      )}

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
              padding: 24,
              elevation: 5,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text
              style={{
                fontSize: 20,
                marginBottom: 12,
              }}
            >
              {t('settings.change_username')}
            </Text>
            <TextInput
              height={55}
              value={newUsername}
              onChangeText={setUsername}
            />
            <Text
              style={{
                marginBottom: 16,
                marginTop: 5,
                color: colors.secondaryTextColor,
              }}
            >
              {' '}
              {t('settings.change_username_description')}
            </Text>
            <Button
              label={t('settings.change')}
              onPress={handleChangeUsername}
            />
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}
