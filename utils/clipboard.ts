import * as Clipboard from 'expo-clipboard';
import i18next from 'i18next';
import { showToast } from './toast';

/**
 * Get current language
 */
export const getCurrentLanguage = (): string => {
  return i18next.language;
};

/**
 * Copy content to clipboard with simple feedback
 */
export const copyToClipboard = async (content: string): Promise<void> => {
  try {
    await Clipboard.setStringAsync(content);
    showToast(i18next.t('copied'));
  } catch (error) {
    showToast(i18next.t('fail_to_copy'));
  }
};

/**
 * Copy simple text to clipboard
 */
export const copyText = async (text: string): Promise<void> => {
  try {
    await Clipboard.setStringAsync(text);
    showToast(i18next.t('copied'));
  } catch (error) {
    showToast(i18next.t('fail_to_copy'));
  }
};