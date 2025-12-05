import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import ArrowRight from '@/assets/svg/arrow-right';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Colors } from '@/constants/Colors';
import { useState } from 'react';
import ArrowDown from '@/assets/svg/arrow-down';
import ArrowUp from '@/assets/svg/arrow-up';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function FAQ() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];

  const OPTIONS = [
    {
      question: t('settings.faq.why_student_email'),
      answer: t('settings.faq.why_student_email_answer'),
    },
    {
      question: t('settings.faq.how_my_data_protected'),
      answer: t('settings.faq.how_my_data_protected_answer'),
    },
    {
      question: t('settings.faq.how_i_report'),
      answer: t('settings.faq.how_i_report_answer'),
    },
  ];

  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex((prev) => (prev === index ? null : index));
  };

  return (
    <View
      style={{ flex: 1, padding: 20, backgroundColor: colors.backgroundColor }}
    >
      <FlatList
        contentContainerStyle={{
          gap: 16,
          borderRadius: 20,
        }}
        data={OPTIONS}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => {
          const isExpanded = index === expandedIndex;

          return (
            <TouchableOpacity
              onPress={() => handleToggle(index)}
              activeOpacity={0.8}
              style={{
                padding: 10,
                backgroundColor: colors.boxBackgroundColor,
                paddingVertical: 12,
                borderRadius: 20,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{ fontSize: 16, color: colors.textColor, flex: 1 }}
                >
                  {item.question}
                </Text>
                {isExpanded ? (
                  <ArrowUp color={colors.textColor} />
                ) : (
                  <ArrowDown color={colors.textColor} />
                )}
              </View>

              {isExpanded && (
                <Text
                  style={{
                    marginTop: 8,
                    fontSize: 14,
                    color: colors.textColor,
                  }}
                >
                  {item.answer}
                </Text>
              )}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}
