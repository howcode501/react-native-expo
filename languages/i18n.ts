import AsyncStorage from '@react-native-async-storage/async-storage';
import { initReactI18next } from 'react-i18next';
import en from './locals/en.json';
import hy from './locals/hy.json';
import ru from './locals/ru.json';

import i18next from 'i18next';

const resources = {
  eng: {
    translation: en,
  },
  rus: {
    translation: ru,
  },
  arm: {
    translation: hy,
  },
};

// Initialize i18next with async language loading
const initI18n = async () => {
  try {
    // Try to get saved language from AsyncStorage
    const savedLanguage = await AsyncStorage.getItem('language');
    
    // Use saved language or default to 'eng'
    const initialLanguage = savedLanguage || 'eng';
    
    await i18next.use(initReactI18next).init({
      resources,
      lng: initialLanguage,
      interpolation: {
        escapeValue: false,
      },
    });
  } catch (error) {
    console.error('❌ Error initializing i18next:', error);
    // Fallback initialization with English
    await i18next.use(initReactI18next).init({
      resources,
      lng: 'eng',
      interpolation: {
        escapeValue: false,
      },
    });
  }
};

// Initialize immediately
initI18n();

export default i18next;
