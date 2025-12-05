import ArmeniaFlag from '@/assets/svg/armenia_flag';
import RussiaFlag from '@/assets/svg/russia_flag';
import UsaFlag from '@/assets/svg/usa_flag';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from 'react-native';
import LanguageOption from './language_option';

interface LanguageSelectProps {
  onSelect?: (language: string) => void;
  type?: string;
}

export interface LanguageSelectRef {
  open: () => void;
  close: () => void;
}

const LanguageSelect = forwardRef<LanguageSelectRef, LanguageSelectProps>(
  ({ onSelect, type }, ref) => {
    const { i18n, t } = useTranslation();
    const sheetRef = useRef<BottomSheet>(null);
    const colorScheme = useColorScheme() ?? 'dark';
    const [currentLanguage, setCurrentLanguage] = useState('eng');

    useEffect(() => {
      const loadLanguage = async () => {
        try {
          const savedLanguage = await AsyncStorage.getItem('language');
          
          if (savedLanguage) {
            await i18n.changeLanguage(savedLanguage);
            setCurrentLanguage(savedLanguage);
          } else {
            setCurrentLanguage(i18n.language || 'eng');
          }
        } catch (error) {
          console.error('❌ Error loading language:', error);
        }
      };
      loadLanguage();
    }, [i18n]);

    const changeLanguage = async (lang: string) => {
      try {
        await AsyncStorage.setItem('language', lang);
        
        await i18n.changeLanguage(lang);
        
        setCurrentLanguage(lang);
        
        // Close the bottom sheet
        sheetRef.current?.close();
        
        // Call onSelect if provided
        if (onSelect) {
          onSelect(lang);
        }
      } catch (error) {
        console.error('❌ Error changing language:', error);
      }
    };

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={1}
          opacity={1}
          pressBehavior="close"
        />
      ),
      [],
    );

    useImperativeHandle(ref, () => ({
      open: () => sheetRef.current?.expand(),
      close: () => sheetRef.current?.close(),
    }));

    return (
      <BottomSheet
        ref={sheetRef}
        enableDynamicSizing={true}
        enablePanDownToClose={true}
        handleIndicatorStyle={{
          backgroundColor: Colors[colorScheme].textColor,
        }}
        backgroundStyle={{
          backgroundColor: Colors[colorScheme].boxBackgroundColor,
          alignContent: 'center',
          justifyContent: 'center',
        }}
        containerStyle={{
          maxWidth: 768,
          marginHorizontal: 'auto',
          width: '100%',
        }}
        backdropComponent={renderBackdrop}
        index={-1}
      >
        <BottomSheetScrollView
          contentContainerStyle={{
            paddingBottom: 100,
            minWidth: '100%',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text
            style={{
              width: '100%',
              textAlign: 'center',
              color: Colors[colorScheme].textColor,
              fontSize: 16,
              fontWeight: 400,
              letterSpacing: 0.15,
            }}
          >
            {t('chooseLanguage')}
          </Text>
          <LanguageOption
            icon={<ArmeniaFlag />}
            language="Հայերեն"
            selected={currentLanguage === 'arm'}
            onPress={() => changeLanguage('arm')}
          />
          <LanguageOption
            icon={<UsaFlag />}
            language="English"
            selected={currentLanguage === 'eng'}
            onPress={() => changeLanguage('eng')}
          />
          <LanguageOption
            icon={<RussiaFlag />}
            language="Русский"
            selected={currentLanguage === 'rus'}
            onPress={() => changeLanguage('rus')}
          />
        </BottomSheetScrollView>
      </BottomSheet>
    );
  },
);

export default LanguageSelect;
