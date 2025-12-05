import OptionChecked from '@/assets/svg/option_checked';
import OptionUnchecked from '@/assets/svg/option_unchecked';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import React from 'react';
import { GestureResponderEvent, Text, TouchableOpacity } from 'react-native';

interface LanguageOptionProps {
  language: string;
  icon: React.ReactNode;
  selected: boolean | false;
  onPress?: (event: GestureResponderEvent) => void;
}

const LanguageOption: React.FC<LanguageOptionProps> = ({
  language,
  icon,
  selected,
  onPress,
}) => {
  const colorScheme = useColorScheme() ?? 'dark';

  return (
    <TouchableOpacity
      style={{
        width: '100%',
        paddingVertical: 14,
        alignItems: 'center',
        paddingHorizontal: 16,
        borderRadius: 30,
        gap: 10,
        flexDirection: 'row',
      }}
      onPress={onPress}
    >
      {icon}
      <Text
        numberOfLines={1}
        style={{
          fontSize: 16,
          flexShrink: 1,
          width: '100%',
          letterSpacing: 0.5,
          fontWeight: '500',
          color: Colors[colorScheme].textColor,
        }}
      >
        {language}
      </Text>
      {selected ? (
        <OptionChecked color={Colors[colorScheme].textColor} />
      ) : (
        <OptionUnchecked color={Colors[colorScheme].textColor} />
      )}
    </TouchableOpacity>
  );
};

export default LanguageOption;
