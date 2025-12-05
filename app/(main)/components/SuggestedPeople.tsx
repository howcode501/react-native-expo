import SuggestedPeopleItem from "@/app/(main)/components/SuggestedPeopleItem";
import { FlexRow } from '@/components/flex';
import { Colors } from '@/constants/Colors';
import { selectSuggestedUsers } from '@/redux/slices/NetworkSlice/NetworkSlice';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dimensions, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { useSelector } from 'react-redux';

export const SuggestedPeople = () => {
  const suggestedUsers = useSelector(selectSuggestedUsers);
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const colors = Colors[colorScheme];

  const [showAll, setShowAll] = useState(false);

  const { height: screenHeight } = Dimensions.get('window');
  const itemHeight = 70;
  const maxItemsHalfScreen = Math.floor((screenHeight * 0.5) / itemHeight);

  const displayedRequests = useMemo(() => {
    return showAll ? suggestedUsers : suggestedUsers.slice(0, maxItemsHalfScreen);
  }, [showAll, suggestedUsers, maxItemsHalfScreen]);

  return (
    <View style={{
      gap: 20,
      width: '100%',
      paddingBottom: 20
    }}>
      {/* Header */}
      <FlexRow justifyContent="space-between">
        <FlexRow style={{ gap: 5 }} alignItems={'center'}>
          <Text
            style={{
              fontSize: 14,
              fontWeight: 'bold',
              color: colors.textColor,
            }}
          >
            {t("maybe")}
          </Text>
        </FlexRow>
        {suggestedUsers?.length > maxItemsHalfScreen && (
          <TouchableOpacity onPress={() => setShowAll(prev => !prev)}>
            <Text
              style={{
                textDecorationLine: 'underline',
                fontSize: 14,
                fontWeight: 'bold',
                color: colors.secondaryTextColor,
              }}
            >
              {showAll ? t('seeLess') : t('seeAll')}
            </Text>
          </TouchableOpacity>
        )}
      </FlexRow>

      {/* Items */}
      {displayedRequests.map((item, index) => (
        <SuggestedPeopleItem key={index} item={item} />
      ))}
    </View>
  );
};
