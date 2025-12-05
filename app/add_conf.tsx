import WarningFilled from '@/assets/svg/warning-filled';
import { postAddConf } from '@/axios/services/feedService';
import { TextLimitsDisplay } from '@/components/TextLimitsDisplay';
import WarningBottomSheet, { WarningBottomSheetRef } from '@/components/warning_bottom_sheet';
import { Colors } from '@/constants/Colors';
import { useAppSelector } from '@/hooks/redux/useRedux';
import { useSearchSequencing } from '@/hooks/search/useSearchSequencing';
import { useColorScheme } from '@/hooks/useColorScheme';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { searchUserMention } from '@/redux/slices/SearchSlice/asyncThunk';
import { selectSearchResult } from '@/redux/slices/SearchSlice/SearchSlice';
import { SmartImageAvatar } from '@/utils/imageUtils/smartImageAvatar';
import { validateAndProcessText } from '@/utils/textValidation';
import { useNavigation } from '@react-navigation/native';
import { router } from 'expo-router';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface SuggestedProfile {
  avatar_url: string;
  full_name: string;
  nickname: string;
}
  
export default function AddConfScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme() ?? 'dark';
  const [text, setText] = useState(''); // input value
  const [loading, setLoading] = useState(false); // loading state
  const [showMentions, setShowMentions] = useState<boolean>(false);
  const [mentionFilter, setMentionFilter] = useState<string>("");
  const [illegalWords, setIllegalWords] = useState<string[]>([]);
  const user = useAppSelector(selectUser);
  const warningRef = useRef<WarningBottomSheetRef>(null);
  
  // Universal search sequencing for mentions
  const { searchWithSequencing } = useSearchSequencing({
    searchAction: searchUserMention,
    minQueryLength: 1
  });
  const { t } = useTranslation();
  
  // Check if iOS version is 26+ for glassmorphism
  const shouldUseGlassmorphism = Platform.OS === 'ios' && 
    Platform.Version && 
    parseInt(Platform.Version as string, 10) >= 26;
  // For mentions functionality
  const searchResults = useAppSelector(selectSearchResult);
  const filteredProfiles: SuggestedProfile[] = showMentions 
    ? searchResults
        .slice(0, 5)
        .map((user: any) => ({
          avatar_url: user.avatar || user.profile_picture || '',
          full_name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
          nickname: user.username || ''
        }))
    : [];
  // Set header with Post button
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={handlePost}
          style={{
            paddingVertical: 10,
            borderRadius: 10,
            paddingHorizontal: 14,
            backgroundColor: text.trim() !== '' 
              ? (shouldUseGlassmorphism ? 'transparent' : Colors[colorScheme].buttonBackgroundColor)
              : (shouldUseGlassmorphism ? 'transparent' : Colors[colorScheme].secondaryTextColor),
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 70,
            
          }}
          disabled={loading || text.trim() === ''}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color={Colors[colorScheme].buttonTextColor}
            />
          ) : (
            <Text style={{ color: text.trim() !== '' ? shouldUseGlassmorphism ? Colors[colorScheme].ios26textActive : Colors[colorScheme].buttonTextColor: shouldUseGlassmorphism ? Colors[colorScheme].ios26textInactive : Colors[colorScheme].buttonTextColor }}>
              {t('conf_post.post')}
            </Text>
          )}
        </TouchableOpacity>
      ),
      headerStyle: {
        backgroundColor: Colors[colorScheme].backgroundColor,
      },
      headerTintColor: Colors[colorScheme].textColor,
    });
  }, [navigation, colorScheme, text, loading, shouldUseGlassmorphism]);

  const handleTextChange = (newText: string) => {
    const processedText = validateAndProcessText(newText, text);
    setText(processedText);

    const atIndex = processedText.lastIndexOf("@");
    if (atIndex !== -1) {
      const afterAt = processedText.slice(atIndex + 1);
      const beforeAt = processedText.slice(0, atIndex);

      const hasSpaceAfterAt = afterAt.includes(" ");

      if (!hasSpaceAfterAt) {
        setShowMentions(true);
        setMentionFilter(afterAt.toLowerCase());
        // Use sequenced search instead of direct dispatch
        searchWithSequencing(afterAt);
      } else {
        setShowMentions(false);
        setMentionFilter("");
        searchWithSequencing(null); // Clear search state
      }
    } else {
      setShowMentions(false);
      setMentionFilter("");
      searchWithSequencing(null); // Clear search state
    }
  };

  const handleMentionSelect = (profile: SuggestedProfile) => {
    const atIndex = text.lastIndexOf("@");
    if (atIndex !== -1) {
      const beforeAt = text.slice(0, atIndex);
      const newText = beforeAt + "@" + profile.nickname + " ";
      setText(newText);
      setShowMentions(false);
      setMentionFilter("");
    }
  };

  const handlePost = () => {
    if (text.trim() === '') return;
    setLoading(true);

    postAddConf({
      content: text,
      region: Number((`${user?.edu_info.id?.toString().slice(0, 3)}0000`)),
    })
      .then((res) => {
        setLoading(false);
        setText('');
        // Navigate back to conf tab - user can pull-to-refresh to see new conf
        // This preserves scroll position and avoids unnecessary re-renders
        router.back();
      })
      .catch((error) => {
        setLoading(false);
        // Handle illegal words error
        if (error.response?.status === 400 && error.response?.data?.error === 'illegal_word') {
          const words = error.response.data.words || [];
          setIllegalWords(words);
          // Dismiss keyboard before showing warning
          Keyboard.dismiss();
          warningRef.current?.open();
        }
      });
  };

  return (
    <SafeAreaView
      style={{
        backgroundColor: Colors[colorScheme].backgroundColor,
        flex: 1,
      }}
      edges={['bottom']}
    >
      <KeyboardAvoidingView
        style={{ 
          flex: 1,
          backgroundColor: Colors[colorScheme].backgroundColor,
        }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      >
        <TextInput
          multiline
          value={text}
          onChangeText={handleTextChange}
          placeholder={t('conf_post.placeholder')}
          placeholderTextColor={Colors[colorScheme].secondaryTextColor}
          style={{
            flex: 1,
            color: Colors[colorScheme].textColor,
            textAlignVertical: 'top',
            fontSize: 14,
            letterSpacing: 0.5,
            paddingHorizontal: 16,
            paddingTop: 16,
            paddingBottom: showMentions ? 0 : 16,
          }}
        />
        
        {/* Text limits display positioned above mentions */}
        {!showMentions && (
          <View style={{ paddingHorizontal: 16, paddingBottom: 20 }}>
            <TextLimitsDisplay text={text} />
          </View>
        )}
        
        {showMentions && (
          <View
            style={{
              width: "100%",
              maxHeight: 220,
              borderTopWidth: 2,
              borderTopColor: Colors[colorScheme].redColor,
              backgroundColor: Colors[colorScheme].boxBackgroundColor,
            }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="none"
              contentContainerStyle={{
                gap: 10,
                paddingVertical: 10,
                paddingHorizontal: 16,
              }}
              style={{ width: "100%" }}
            >
              {filteredProfiles.map((profile, index) => (
                <Pressable
                  key={`mention-${profile.nickname}-${index}`}
                  style={{
                    width: "100%",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                  onPress={() => handleMentionSelect(profile)}
                >
                  <SmartImageAvatar imgKey={profile.avatar_url} />
                  <View
                    style={{
                      flex: 1,
                      height: "100%",
                      alignItems: "center",
                      gap: 10,
                      flexDirection: "row",
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={{
                        color: Colors[colorScheme].textColor,
                        fontWeight: 400,
                        fontSize: 14,
                        letterSpacing: 0.5,
                      }}
                    >
                      {profile.full_name}{" "}
                      <Text
                        numberOfLines={1}
                        style={{
                          color: Colors[colorScheme].secondaryTextColor,
                          letterSpacing: 0.5,
                        }}
                      >
                        @{profile.nickname}
                      </Text>
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
      </KeyboardAvoidingView>
      
      <WarningBottomSheet
        ref={warningRef}
        icon={<WarningFilled color={Colors[colorScheme].textColor} backgroundColor="#F09310" width={60} height={60} />}
        title={t('illegal_words.title')}
        description={`${t('illegal_words.description')} ${illegalWords.join(', ')}`}
        buttonText={t('illegal_words.button')}
      />
    </SafeAreaView>
  );
}
