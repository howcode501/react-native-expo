import { View, Text, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import LanguageSelect, {
  LanguageSelectRef as LanguageSelectRefType,
} from '@/components/language_select';
import { useRef } from 'react';
import LanguageToggle from '@/components/language_toggle';
import Button from '@/components/button';

export default function Language() {
  const languageSelectRef = useRef<LanguageSelectRefType>(null);
  const { t } = useTranslation();

  const openLanguageSelect = () => {
    if (
      languageSelectRef.current &&
      typeof languageSelectRef.current.open === 'function'
    ) {
      languageSelectRef.current.open();
    }
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Button label={'none'} onPress={openLanguageSelect} />
      <TouchableOpacity onPress={openLanguageSelect}>
        {t('Language')}
      </TouchableOpacity>
      <LanguageSelect ref={languageSelectRef} />
    </View>
  );
}
