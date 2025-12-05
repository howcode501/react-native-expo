import CalendarIcon from '@/assets/svg/calendar';
import CheckmarkSingle from '@/assets/svg/checkmarkSingle';
import { patchAvatar, postFeedPhoto } from '@/axios/services/imagesService';
import { ImageWithUploadProgress } from '@/components/ImageWithUploadProgress';
import TextInput from '@/components/text_input';
import UserAvatar from '@/components/user-avatar';
import UserName from '@/components/user-name';
import { Colors } from '@/constants/Colors';
import { useEnhancedImagePicker } from '@/hooks/image/useEnhancedImagePicker';
import { useAppDispatch, useAppSelector } from '@/hooks/redux/useRedux';
import { useColorScheme } from '@/hooks/useColorScheme';
import { selectAllImagesUploaded, selectImagesData, selectUploadedS3Urls } from '@/redux/slices/imageSlice/ImageSlice';
import { selectProfileInfo } from '@/redux/slices/ProfileSlice/ProfileSlice';
import {
  setBio,
  setNewUsername,
  setUserMainInfo,
} from '@/redux/slices/SettingsSlice/asyncthunk';
import BottomSheet, { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetView } from '@gorhom/bottom-sheet';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import i18next from 'i18next';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSelector } from 'react-redux';

export default function PersonalInformation() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme() ?? 'dark';
  const colors = Colors[colorScheme];
  const navigation = useNavigation();
  const profileInfo = useSelector(selectProfileInfo);
  const dispatch = useAppDispatch();

  // Enhanced image picker for avatar uploads
  const imagesData = useAppSelector(selectImagesData);
  const allImagesUploaded = useAppSelector(selectAllImagesUploaded);
  const uploadedS3Urls = useAppSelector(selectUploadedS3Urls);
  
  const {
    pickImages: pickAvatarImageEnhanced,
    isAnyImageUploading,
    clearAllImages,
  } = useEnhancedImagePicker();

  // Custom avatar picker function that uses enhanced UI but existing upload flow
  const pickAvatarImage = async () => {
    // Clear any existing images first
    clearAllImages();
    // Pick avatar image (this will show progress but won't actually upload yet)
    await pickAvatarImageEnhanced('photos');
  };

  // Custom avatar upload function that uses enhanced system's uploaded S3 URL
  const handleAvatarUpload = async (s3Url: string) => {
    try {
      // Extract presigned URL root (without query parameters) for feed_photos API
      const presignedUrlRoot = s3Url.split("?")[0];
      
      // Create feed photo entry with the presigned URL root
      const feedPhotoResponse = await postFeedPhoto({
        images: [presignedUrlRoot]
      });
      
      // Patch avatar to use the feed photo
      await patchAvatar(feedPhotoResponse.data.id);
      
      // Update local avatar URL state to show the new image immediately
      setAvatarUrl(s3Url);
      
      return true;
    } catch (error) {
      throw error;
    }
  };

  const [newBio, setNewBio] = useState('');
  const [newUsername, setUsername] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(profileInfo?.avatar?.current?.url);
  const [usernameWarning, setUsernameWarning] = useState('');
  const [ageError, setAgeError] = useState('');
  const [bioError, setBioError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const datePickerBottomSheetRef = useRef<BottomSheet>(null);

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

  // Age validation function
  const validateAge = useCallback((birthDate: string) => {
    if (!birthDate) {
      setAgeError('');
      return true;
    }
    
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    if (age < 16) {
      setAgeError(t('personal_information_page.ageMustBe16Plus'));
      return false;
    } else {
      setAgeError('');
      return true;
    }
  }, [t]);

  // Bio validation function
  const validateBio = useCallback((bioText: string) => {
    // Check if text exceeds 100 characters
    if (bioText.length > 100) {
      setBioError(t('personal_information_page.bioMaxLength'));
      return false;
    }
    
    // Split text into lines to check line constraints
    const lines = bioText.split('\n');
    
    // Check if first line is empty and there are more lines
    if (lines.length > 1 && lines[0].trim() === '') {
      setBioError(t('personal_information_page.bioFirstLineEmpty') || 'First line cannot be empty');
      return false;
    }
    
    // Check if there are more than 3 lines
    if (lines.length > 3) {
      setBioError(t('personal_information_page.bioMaxLines') || 'Maximum 3 lines allowed');
      return false;
    }
    
    setBioError('');
    return true;
  }, [t]);

  // Username validation function
  const getUsernameWarning = useCallback((username: string): string => {
    const usernameRegex = /^[a-z0-9_]+$/;
    if (username.length === 0) return '';
    // Check minimum length (4+ characters)
    if (username.length < 4)
      return (
        t('account_information_page.usernameMinLength') ||
        '· Username must be at least 4 characters long'
      );
    // Check username format (lowercase letters, numbers, underscores only)
    if (!usernameRegex.test(username))
      return (
        t('account_information_page.usernameFormat') ||
        '· Username can only contain lowercase letters, numbers, and underscores'
      );
    return '';
  }, [t]);

  // Username blur handler - ensure validation is applied on blur as well
  const handleUsernameBlur = useCallback(() => {
    const validationError = getUsernameWarning(newUsername);
    setUsernameWarning(validationError);
  }, [newUsername, getUsernameWarning]);

  // useEffect(() => {
  //   if (converted) {
  //     handleUploadAvatar().then((res)=>{
  //       setAvatarUrl(images[0])
  //     })
  //   }
  // }, [converted]);

  // useEffect(() => {
  //   if (uploaded) {
  //     console.log('uploaded navigate to next screen');
  //   }
  // }, [uploaded]);

  useEffect(() => {
    if (profileInfo) {
      setNewBio(profileInfo?.bio_info);
      setUsername(profileInfo?.username);
      if (profileInfo?.date_of_birth) {
        setDateOfBirth(profileInfo.date_of_birth);
        setSelectedDate(new Date(profileInfo.date_of_birth));
      }
    }
  }, [profileInfo]);

  // Check if any changes have been made
  const hasChanges = useCallback(() => {
    const hasAvatarChange = imagesData.length > 0 && imagesData[0].uri;
    const hasBioChange = newBio !== (profileInfo?.bio_info || '');
    const hasUsernameChange = newUsername !== (profileInfo?.username || '');
    const hasDateChange = dateOfBirth && dateOfBirth !== profileInfo?.date_of_birth;
    
    return hasAvatarChange || hasBioChange || hasUsernameChange || hasDateChange;
  }, [imagesData, newBio, newUsername, dateOfBirth, profileInfo]);

  const handleSave = async () => {
    if (isSaving) return; // Prevent multiple simultaneous saves
    
    try {
      setIsSaving(true); // Disable the button
      
      // Validate username before saving
      const usernameWarn = getUsernameWarning(newUsername);
      if (usernameWarn) {
        setUsernameWarning(usernameWarn);
        setIsSaving(false);
        return; // Don't proceed with save if username is invalid
      }

      // Handle avatar upload if enhanced images are present
      if (imagesData.length > 0) {
        const avatarImage = imagesData[0];
        
        // Check if image upload is complete using uploadState
        if (!avatarImage.uploadState?.isUploading && avatarImage.uploadState?.s3Url) {
          // Image is already uploaded to S3, use the S3 URL
          await handleAvatarUpload(avatarImage.uploadState.s3Url);
        } else if (avatarImage.uploadState?.isUploading) {
          setIsSaving(false);
          return; // Don't proceed with save if image is still uploading
        } else if (avatarImage.uri && !avatarImage.uploadState?.s3Url) {
          setIsSaving(false);
          return; // Don't proceed if image isn't uploaded
        }
      }

      // Update bio and username if they have changed
      if (newBio !== profileInfo?.bio_info) {
        await dispatch(setBio(newBio));
      }
      
      if (newUsername !== profileInfo?.username) {
        try {
          await dispatch(setNewUsername(newUsername)).unwrap();
        } catch (error: any) {
          // Handle server-side username validation errors
          const errorMessage = error?.message || error;
          
          // If error message contains 'username' or indicates username is taken
          if (errorMessage && (
            errorMessage.toLowerCase().includes('username') ||
            errorMessage.toLowerCase().includes('taken') ||
            errorMessage.toLowerCase().includes('exists') ||
            errorMessage.toLowerCase().includes('already')
          )) {
            setUsernameWarning(
              t('account_information_page.usernameTaken') || 
              '· Username is already taken'
            );
            setIsSaving(false);
            return; // Don't proceed with other updates if username failed
          } else {
            // For other errors, show generic username error
            setUsernameWarning(errorMessage || 'Failed to update username');
            setIsSaving(false);
            return;
          }
        }
      }
      
      // Update date of birth if changed
      if (dateOfBirth && dateOfBirth !== profileInfo?.date_of_birth) {
        await dispatch(setUserMainInfo({ 
          date_of_bird: dateOfBirth, 
          region: profileInfo?.region || 1 
        }));
      }

      // Clear enhanced images after successful save
      clearAllImages();
      
      // Navigate back to profile after successful save
      navigation.goBack();
    } catch (e) {
      // Handle any unexpected errors
      console.error('Save failed:', e);
      setIsSaving(false);
    }
  };

  // Cleanup images when component unmounts or loses focus
  useFocusEffect(
    useCallback(() => {
      return () => {
        // Clear images when navigating away from this screen
        clearAllImages();
      };
    }, [clearAllImages])
  );

  useLayoutEffect(() => {
    // Check if any image is uploading
    const isImageUploading = imagesData.some((img: any) => img.uploadState?.isUploading);
    // Check if there's an age error (user is under 16), bio error (over 100 chars), or username error
    const hasAgeError = ageError !== '';
    const hasBioError = bioError !== '';
    const hasUsernameError = usernameWarning !== '';
    // Check if there are any changes to save
    const hasNoChanges = !hasChanges();
    const isDisabled = isImageUploading || hasAgeError || hasBioError || hasUsernameError || hasNoChanges || isSaving;
    
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity 
          onPress={() => {
            if (!isDisabled) {
              handleSave();
            }
          }} 
          style={{ 
            padding: 10, // Increase touchable area
            opacity: isDisabled ? 0.5 : 1 
          }}
          disabled={isDisabled}
        >
          <CheckmarkSingle color={colors.textColor} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, handleSave, newBio, dateOfBirth, newUsername, imagesData, ageError, bioError, usernameWarning, hasChanges, isSaving, colors.textColor]);

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, '0');
    const day = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (event: any, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false); // Hide the picker first
      if (event.type === 'set' && date) {
        setSelectedDate(date);
        const formattedDate = formatDate(date);
        setDateOfBirth(formattedDate); // Update the displayed date
        validateAge(formattedDate); // Validate age
      }
    } else if (date) {
      setSelectedDate(date);
    }
  };

  useEffect(() => {
  }, [dateOfBirth]);

  return (
    <>
      <KeyboardAvoidingView 
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={100}
      >
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingVertical: 20,
            backgroundColor: colors.backgroundColor,
            paddingBottom: 100,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
        <View
          style={{
            padding: 16,
            borderRadius: 20,
            gap: 10,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {imagesData.length > 0 && imagesData[0].uri ? (
            <View style={{
              width: 110,
              height: 110,
              borderRadius: 55,
              overflow: 'hidden',
            }}>
              <ImageWithUploadProgress
                uri={imagesData[0].uri}
                uploadProgress={imagesData[0].uploadState?.progress || 0}
                isUploading={imagesData[0].uploadState?.isUploading || false}
                onPress={pickAvatarImage}
                style={{
                  width: 110,
                  height: 110,
                  borderRadius: 55,
                }}
                useFixedSize={true}
              />
            </View>
          ) : (
            <UserAvatar
              onPress={pickAvatarImage}
              width={110}
              image={
                avatarUrl 
                  ? { uri: avatarUrl }
                  : { uri: profileInfo?.avatar?.current?.url }
              }
            />
          )}
          <UserName
            name={profileInfo?.first_name + ' ' + profileInfo?.last_name}
            university={
              profileInfo?.education?.[i18next.language]?.university || ''
            }
            fontSizeName={22}
            fontSizeUniversity={16}
          />
        </View>

        <View style={{ gap: 30, marginTop: 30 }}>
          <TextInput
            label={t('settings.user_settings.name')}
            value={profileInfo?.first_name || ''}
            disabled={true}
            type={'text'}
            // height={70}
          />
          <TextInput
            label={t('settings.user_settings.surname')}
            value={profileInfo?.last_name || ''}
            disabled={true}
            type={'text'}
            // height={70}
          />
          <TextInput
            label={t('settings.change_username')}
            value={newUsername}
            type={'text'}
            // height={70}
            onChangeText={(text) => {
              setUsername(text);
              // Real-time validation - show errors immediately as user types
              const validationError = getUsernameWarning(text);
              setUsernameWarning(validationError);
            }}
            onBlur={handleUsernameBlur}
            warning={usernameWarning}
          />
          <View>
            <Text
              style={{
                fontSize: 12,
                fontWeight: '600',
                lineHeight: 15,
                color: Colors[colorScheme].secondaryTextColor,
                marginBottom: 8,
              }}
            >
              {t('settings.user_settings.date_of_birth')}
            </Text>
            <TouchableOpacity
              onPress={() => {
                if (Platform.OS === 'ios') {
                  datePickerBottomSheetRef.current?.snapToIndex(0);
                } else {
                  setShowDatePicker(true);
                }
              }}
              style={{
                flexDirection: 'row',
                padding: 16,
                width: '100%',
                height: 50,
                backgroundColor: colors.boxBackgroundColor,
                borderRadius: 8,
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text style={{ color: colors.textColor }}>
                {dateOfBirth || t('select')}
              </Text>
              <CalendarIcon color={Colors[colorScheme].textColor} />
            </TouchableOpacity>
            
            {Platform.OS === 'android' && showDatePicker && (
              <DateTimePicker
                value={selectedDate}
                mode="date"
                display="default"
                onChange={handleDateChange}
                maximumDate={new Date()}
                minimumDate={new Date(1900, 0, 1)}
              />
            )}
            {ageError !== '' && (
              <Text style={{
                color: Colors[colorScheme].redColor,
                fontSize: 12,
                marginTop: 5,
                fontWeight: '500'
              }}>
                {ageError}
              </Text>
            )}
          </View>

          <View>
            <TextInput
              label={t('settings.user_settings.bio')}
              value={newBio}
              onChangeText={(text) => {
                // Process the text to enforce line rules
                const lines = text.split('\n');
                const previousLines = (newBio || '').split('\n');
                
                // Check if user is trying to add a new line (Enter was pressed)
                const isAddingNewLine = lines.length > previousLines.length;
                
                if (isAddingNewLine) {
                  // Get the current line (the one before the new line)
                  const currentLineIndex = previousLines.length - 1;
                  const currentLine = previousLines[currentLineIndex];
                  
                  // If current line is empty, don't allow new line
                  if (currentLine.trim() === '') {
                    return; // Don't update if current line is empty
                  }
                }

                // Limit to maximum 3 lines
                if (lines.length > 3) {
                  return; // Don't update if more than 3 lines
                }
                
                setNewBio(text);
                validateBio(text);
              }}
              type={'text'}
              placeholder={t('settings.user_settings.bio')}
              multiline={true}
              textInputHeight={80}
            />
            <View style={{ 
              flexDirection: 'row', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginTop: 5 
            }}>
              {bioError !== '' && (
                <Text style={{
                  color: Colors[colorScheme].redColor,
                  fontSize: 12,
                  fontWeight: '500'
                }}>
                  {bioError}
                </Text>
              )}
              <Text style={{
                color: (newBio || '').length > 100 ? Colors[colorScheme].redColor : Colors[colorScheme].secondaryTextColor,
                fontSize: 12,
                marginLeft: 'auto'
              }}>
                {(newBio || '').length}/100
              </Text>
            </View>
          </View>
        </View>
        {/* iOS Date Picker Bottom Sheet */}
        {Platform.OS === 'ios' && (
          <BottomSheet
            ref={datePickerBottomSheetRef}
            index={-1}
            snapPoints={['50%']}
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
                }}>{t('settings.personal.select')}</Text>
                <TouchableOpacity onPress={() => {
                  const formattedDate = formatDate(selectedDate);
                  setDateOfBirth(formattedDate);
                  validateAge(formattedDate);
                  datePickerBottomSheetRef.current?.close();
                }}>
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
                <DateTimePicker
                  value={selectedDate}
                  onChange={(event, date) => {
                    if (date) {
                      setSelectedDate(date);
                    }
                  }}
                  mode="date"
                  display="spinner"
                  maximumDate={new Date()}
                  minimumDate={new Date(1900, 0, 1)}
                  style={{
                    width: '100%',
                    backgroundColor: Colors[colorScheme].backgroundColor,
                  }}
                />
              </View>
            </BottomSheetView>
          </BottomSheet>
        )}
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}
