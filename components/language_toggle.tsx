import ArmeniaFlag from '@/assets/svg/armenia_flag';
import RussiaFlag from '@/assets/svg/russia_flag';
import ShortDown from '@/assets/svg/short_down';
import UseFlag from '@/assets/svg/usa_flag';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GestureResponderEvent, TouchableOpacity } from 'react-native';

interface LanguageToggleProps {
  onPress?: (event: GestureResponderEvent) => void;
}

const LanguageToggle: React.FC<LanguageToggleProps> = ({ onPress }) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const { i18n } = useTranslation();
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  useEffect(() => {
    setCurrentLanguage(i18n.language);
  }, [i18n.language]);

  const icons: Record<string, React.ReactElement> = {
    eng: <UseFlag />,
    rus: <RussiaFlag />,
    arm: <ArmeniaFlag />,
  };

  return (
    <TouchableOpacity
      style={{
        backgroundColor: Colors[colorScheme].boxBackgroundColor,
        paddingVertical: 12,
        paddingHorizontal: 16,
        gap: 10,
        borderRadius: 20,
        flexDirection: 'row',
        overflow: 'hidden',
      }}
      onPress={onPress}
    >
      {icons[currentLanguage] || <UseFlag />}
      <ShortDown color={Colors[colorScheme].textColor} />
    </TouchableOpacity>
  );
};

export default LanguageToggle;
