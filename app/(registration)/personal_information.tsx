import { postPersonalSignUp } from '@/axios/services/authService';
import MainButton from '@/components/button';
import TextInput from '@/components/text_input';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import BottomSheet, { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetView } from '@gorhom/bottom-sheet';
import DatePicker from '@react-native-community/datetimepicker';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Keyboard,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function EmailVerification() {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const params = useLocalSearchParams();
  const university = JSON.parse(params.university as string);
  const [name, setName] = useState(params.first_name as string);
  const [surname, setSurname] = useState(params.last_name as string);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ageError, setAgeError] = useState('');
  const [nameError, setNameError] = useState('');
  const [surnameError, setSurnameError] = useState('');
  const insets = useSafeAreaInsets();
  const datePickerBottomSheetRef = useRef<BottomSheet>(null);

  // Reset loading state when user navigates back to this screen
  useFocusEffect(
    useCallback(() => {
      // Reset loading state when screen comes into focus
      setLoading(false);
    }, [])
  );

  const calculateAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  const validateAge = (birthDate: string) => {
    const age = calculateAge(birthDate);
    if (age < 16) {
      setAgeError(t('personal_information_page.ageMustBe16Plus'));
      return false;
    }
    setAgeError('');
    return true;
  };

  const validateEnglishOnly = (text: string) => {
    // Only validate if there's text - empty string is handled separately
    if (text.length === 0) return true;
    // Check if text contains only English letters and spaces
    const englishOnlyRegex = /^[a-zA-Z\s]+$/;
    return englishOnlyRegex.test(text);
  };

  const handleNameChange = (text: string) => {
    setName(text);
    if (university?.id == 2 || university?.id === '2') { // BSU
      const isValid = validateEnglishOnly(text);
      if (text.length > 0 && !isValid) {
        setNameError(t('personal_information_page.nameEnglishOnly'));
      } else {
        setNameError('');
      }
    }
  };

  const handleSurnameChange = (text: string) => {
    setSurname(text);
    if (university?.id == 2 || university?.id === '2') { // BSU
      const isValid = validateEnglishOnly(text);
      if (text.length > 0 && !isValid) {
        setSurnameError(t('personal_information_page.surnameEnglishOnly'));
      } else {
        setSurnameError('');
      }
    }
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.7}
        pressBehavior="close"
      />
    ),
    []
  );

  const handleSave = () => {
    // Validate age before proceeding
    if (!validateAge(dateOfBirth)) {
      return;
    }
    
    try {
      setLoading(true);
      postPersonalSignUp({
        ...(surname !== "User" ? { firstname: name, lastname: surname } : {}),
  date_of_birth: dateOfBirth.split('T')[0],
      })
        .then((res: any) => {
          router.push({
            pathname: '/(registration)/account_information',
            params: {
              ...params,
              name: name,
              surname: surname,
              dateOfBirth: dateOfBirth,
            },
          });
        })
        .catch((err: any) => {
          setLoading(false);
        });
    } catch (error) {
    }
  };

  return (
    <SafeAreaView
      style={{ backgroundColor: Colors[colorScheme].backgroundColor, flex: 1 }}
    >
      <View style={{ flex: 1 }}>
        <ScrollView
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 16,
            paddingVertical: 12,
          }}
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1 }}
        >
          <View
            style={{
              width: '100%',
              flexGrow: 1,
              gap: 24,
              alignItems: 'center',
            }}
          >
            <View style={{ width: '100%', gap: 4 }}>
              <TextInput
                disabled={university?.id == 3 || university?.id == 1 || university?.id === '3' || university?.id === '1'} // YSU or RAU
                label={t('personal_information_page.name')}
                placeholder={t('personal_information_page.name')}
                value={name === "User" ? "" : name}
                onChangeText={handleNameChange}
                warning={nameError}
              />
            </View>
            <View style={{ width: '100%', gap: 4 }}>
              <TextInput
                disabled={university?.id == 3 || university?.id == 1 || university?.id === '3' || university?.id === '1'} // YSU or RAU
                label={t('personal_information_page.surname')}
                placeholder={t('personal_information_page.surname')}
                value={surname === "User" ? "" : surname}
                onChangeText={handleSurnameChange}
                warning={surnameError}
              />
            </View>
            <View
              style={{
                maxWidth: '100%',
                gap: 8,
                width: 480,
                marginHorizontal: 'auto',
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: Colors[colorScheme].secondaryTextColor,
                  width: '100%',
                }}
              >
                {t('personal_information_page.dateOfBirth')}
              </Text>
              {Platform.OS === 'web' ? (
                <input
                  type="date"
                  value={
                    dateOfBirth
                      ? new Date(dateOfBirth).toISOString().split('T')[0]
                      : ''
                  }
                  onChange={(e) => {
                    const newDate = e.target.value
                      ? new Date(e.target.value).toISOString()
                      : '';
                    setDateOfBirth(newDate);
                    if (newDate) {
                      validateAge(newDate);
                    }
                    setShowDatePicker(false);
                  }}
                  style={
                    {
                      boxSizing: 'border-box',
                      width: '100%',
                      maxWidth: 480,
                      paddingTop: 14,
                      paddingBottom: 14,
                      paddingLeft: 16,
                      paddingRight: 16,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: Colors[colorScheme].boxBackgroundColor,
                      backgroundColor: Colors[colorScheme].boxBackgroundColor,
                      color: Colors[colorScheme].textColor,
                      fontSize: 14,
                      fontWeight: '500',
                      boxShadow: 'none',
                      outline: 'none',
                      border: 'none',
                    } as React.CSSProperties
                  }
                />
              ) : (
                <View style={{ width: '100%', gap: 8 }}>
                  <TouchableOpacity
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: Colors[colorScheme].boxBackgroundColor,
                      borderRadius: 8,
                      borderWidth: 1,
                      borderColor: Colors[colorScheme].boxBackgroundColor,
                      paddingHorizontal: 16,
                      paddingVertical: 14,
                      width: '100%',
                    }}
                    onPress={() => {
                      // Dismiss keyboard first
                      Keyboard.dismiss();
                      if (Platform.OS === 'ios') {
                        // Add small delay to ensure keyboard dismisses before showing date picker
                        setTimeout(() => {
                          datePickerBottomSheetRef.current?.snapToIndex(0);
                        }, 150);
                      } else {
                        setShowDatePicker(true);
                      }
                    }}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={{
                        color: Colors[colorScheme].textColor,
                        fontSize: 14,
                        fontWeight: '500',
                      }}
                    >
                      {dateOfBirth
                        ? new Date(dateOfBirth).toLocaleDateString()
                        : t('personal_information_page.dateOfBirth') ||
                          'Date of Birth'}
                    </Text>
                  </TouchableOpacity>
                  
                  {Platform.OS === 'android' && showDatePicker && (
                    <DatePicker
                      value={dateOfBirth ? new Date(dateOfBirth) : new Date()}
                      onChange={(event, date) => {
                        setShowDatePicker(false);
                        if (date) {
                          const newDate = date.toISOString();
                          setDateOfBirth(newDate);
                          validateAge(newDate);
                        }
                      }}
                      mode="date"
                      display="default"
                      maximumDate={new Date()}
                    />
                  )}
                </View>
              )}
            </View>
            
            {/* Age Error Message */}
            {ageError && (
              <Text style={{
                color: Colors[colorScheme].redColor,
                fontSize: 12,
                textAlign: 'center',
                width: '100%',
                maxWidth: 480,
              }}>
                {ageError}
              </Text>
            )}
            
            {dateOfBirth &&
              // For BSU (id=2): require name and surname to be filled and not "User", and no validation errors
              // For RAU (id=1) and YSU (id=3): name and surname come from backend, so don't require user input
              ((university?.id == 2 || university?.id === '2') ? (name.length > 0 && surname.length > 0 && name !== "User" && surname !== "User" && !nameError && !surnameError) : true) &&
              !showDatePicker &&
              !ageError && (
                <MainButton
                  loading={loading}
                  label={t('personal_information_page.continue').toUpperCase()}
                  onPress={handleSave}
                />
              )}
          </View>
        </ScrollView>
      </View>
      
      {/* iOS Date Picker Bottom Sheet */}
      {Platform.OS === 'ios' && (
        <BottomSheet
          ref={datePickerBottomSheetRef}
          index={-1}
          snapPoints={['40%']}
          backdropComponent={renderBackdrop}
          enablePanDownToClose={true}
          backgroundStyle={{
            backgroundColor: Colors[colorScheme].backgroundColor,
          }}
          handleIndicatorStyle={{
            backgroundColor: Colors[colorScheme].secondaryTextColor,
          }}
        >
          <BottomSheetView style={{ flex: 1, paddingHorizontal: 20 }}>
            {/* Header */}
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 15,
              borderBottomWidth: 1,
              borderBottomColor: Colors[colorScheme].boxBackgroundColor,
              marginBottom: 20,
            }}>
              <TouchableOpacity onPress={() => datePickerBottomSheetRef.current?.close()}>
                <Text style={{
                  color: Colors[colorScheme].textColor,
                  fontSize: 16,
                }}>{t('settings.personal.cancel')}</Text>
              </TouchableOpacity>
              <Text style={{
                color: Colors[colorScheme].textColor,
                fontSize: 16,
                fontWeight: '600',
              }}>{t('settings.personal.select_date')}</Text>
              <TouchableOpacity onPress={() => datePickerBottomSheetRef.current?.close()}>
                <Text style={{
                  color: Colors[colorScheme].redColor,
                  fontSize: 16,
                  fontWeight: '600',
                }}>{t('settings.personal.done')}</Text>
              </TouchableOpacity>
            </View>
            
            {/* Date Picker */}
            <View style={{
              alignItems: 'center',
              justifyContent: 'center',
              flex: 1,
            }}>
              <DatePicker
                value={dateOfBirth ? new Date(dateOfBirth) : new Date()}
                onChange={(event, date) => {
                  if (date) {
                    const newDate = date.toISOString();
                    setDateOfBirth(newDate);
                    validateAge(newDate);
                  }
                }}
                mode="date"
                display="spinner"
                maximumDate={new Date()}
                style={{
                  width: '100%',
                  backgroundColor: Colors[colorScheme].backgroundColor,
                }}
              />
            </View>
          </BottomSheetView>
        </BottomSheet>
      )}
      
    </SafeAreaView>
  );
}
