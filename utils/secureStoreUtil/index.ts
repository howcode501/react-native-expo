import { STORAGE } from '@/constants/keys/storage';
import * as SecureStore from 'expo-secure-store';

export const getTokenSecure = async (key: string) => {
  return await SecureStore.getItemAsync(key);
};

export const saveTokenSecure = async (key: string, value: string) => {
  await SecureStore.setItemAsync(key, value);
};

export const clearAllSecureData = async () => {
  const SECURE_KEYS = [
    STORAGE.secureAccessToken,
    STORAGE.secureRefreshToken,
    STORAGE.secureToken,
  ];

  for (const key of SECURE_KEYS) {
    await SecureStore.deleteItemAsync(key);
  }
};
