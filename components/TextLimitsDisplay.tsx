import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { getCharacterCount, getLineCount } from '@/utils/textValidation';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';

interface TextLimitsDisplayProps {
  text: string;
  showCharacterCount?: boolean;
  showLineCount?: boolean;
  style?: any;
}

export const TextLimitsDisplay: React.FC<TextLimitsDisplayProps> = ({
  text,
  showCharacterCount = true,
  showLineCount = true,
  style,
}) => {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const charCount = getCharacterCount(text);
  const lineCount = getLineCount(text);

  const getCountColor = (isAtLimit: boolean, isNearLimit: boolean) => {
    if (isAtLimit) return '#FF5252'; // Red for at limit
    if (isNearLimit) return '#FF9800'; // Orange for near limit
    return Colors[colorScheme].secondaryTextColor; // Default color
  };

  return (
    <View style={[{
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 8,
    }, style]}>
      {showCharacterCount && (
        <Text style={{
          fontSize: 12,
          color: getCountColor(charCount.isAtLimit, charCount.isNearLimit),
        }}>
          {charCount.current}/2000 {t('text_limits.characters')}
        </Text>
      )}
      {showLineCount && (
        <Text style={{
          fontSize: 12,
          color: getCountColor(lineCount.isAtLimit, lineCount.isNearLimit),
        }}>
          {lineCount.current}/70 {t('text_limits.lines')}
        </Text>
      )}
    </View>
  );
};