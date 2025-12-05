import OptionChecked from '@/assets/svg/option_checked';
import OptionUnchecked from '@/assets/svg/option_unchecked';
import { postFeedReport } from '@/axios/services/feedService';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetFooter,
  BottomSheetFooterProps,
  BottomSheetScrollView,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from './button';
import SuccessCheckmarkAnimated from './success_checkmark_animated';
import * as Device from 'expo-device';

export interface ReportItemProps {
  label: string;
  needsDescription: boolean;
}

interface ReportBottomSheetProps {
  items: ReportItemProps[];
  onSubmit?: (selected: ReportItemProps, description: string) => void;
  publication?: {
    id: number;
    feed_type: string;
  };
}

export interface ReportBottomSheetRef {
  open: () => void;
  close: () => void;
}

const ReportBottomSheet = forwardRef<ReportBottomSheetRef, ReportBottomSheetProps>(
  ({ items = [], onSubmit, publication }, ref) => {
    const sheetRef = useRef<BottomSheet>(null);
    const colorScheme = useColorScheme() ?? 'dark';
    const insets = useSafeAreaInsets();
    const { t } = useTranslation();
    const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
    const [description, setDescription] = useState('');
    const [step, setStep] = useState<'select' | 'description' | 'success'>('select');

    const handleSubmit = async () => {
      if (step === 'select') {
        if (selectedIndex === null) {
          Alert.alert('Please select a reason to report.');
          return;
        }

        const selectedItem = items[selectedIndex];

        if (selectedItem.needsDescription) {
          setStep('description');
          return;
        }

        // Call API for report without description
        await submitReport(selectedItem.label, 'standard');
      } else if (step === 'description') {
        if (description.trim().length < 5) {
          Alert.alert('Please describe the problem with at least 5 characters.');
          return;
        }

        const selectedItem = items[selectedIndex!];
        // Call API for report with description
        await submitReport(selectedItem.label, description.trim());
      } else if (step === 'success') {
        resetAndClose();
      }
    };

    const submitReport = async (mainCause: string, content: string) => {
      try {
        if (publication) {
          await postFeedReport({
            main_cause: mainCause,
            content: content,
            feed_type: publication.feed_type,
            object_id: publication.id,
            images: []
          });
        }

        // Call the optional onSubmit callback if provided
        onSubmit?.(items[selectedIndex!], content);

        setStep('success');

        // Auto close after success animation
        setTimeout(() => {
          resetAndClose();
        }, 2000);
      } catch (error) {
        // Silent catch as requested
      }
    };

    const resetAndClose = () => {
      setSelectedIndex(null);
      setDescription('');
      setStep('select');
      sheetRef.current?.close();
    };

    const renderFooter = useCallback(
      (props: BottomSheetFooterProps) => (
        <BottomSheetFooter
          {...props}
          style={{
            padding: 20,
            paddingBottom: Platform.OS === 'android' ? Math.max(insets.bottom + 10, 10) : insets.bottom,
            backgroundColor: Colors[colorScheme].backgroundColor,
          }}
        >
          {step !== 'success' && (
            <Button
              label={t('report')}
              onPress={handleSubmit}
            />
          )}
        </BottomSheetFooter>
      ),
      [step, selectedIndex, description]
    );

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => {
        return (
          <BottomSheetBackdrop
            {...props}
            disappearsOnIndex={-1}
            appearsOnIndex={1}
            opacity={1}
            style={{ zIndex: (Platform.OS === 'android' && Device.manufacturer?.toLowerCase() === 'xiaomi') ? 0 : 100 }}
            pressBehavior="close"
          />
        );
      },
      []
    );

    useImperativeHandle(ref, () => ({
      open: () => {
        resetAndClose(); // Reset before showing
        sheetRef.current?.expand();
      },
      close: () => sheetRef.current?.close(),
    }));

    return (
      <BottomSheet
        ref={sheetRef}
        enableDynamicSizing
        enablePanDownToClose
        footerComponent={renderFooter}
        handleIndicatorStyle={{ backgroundColor: Colors[colorScheme].textColor }}
        backgroundStyle={{
          backgroundColor: Colors[colorScheme].backgroundColor,
        }}
        containerStyle={{
          maxWidth: 768,
          marginHorizontal: 'auto',
          width: '100%',
          zIndex: 12000,
        }}
        backdropComponent={renderBackdrop}
        index={-1}
      >
        <BottomSheetScrollView
          contentContainerStyle={{
            minWidth: '100%',
            alignItems: 'center',
            paddingHorizontal: 20,
            gap: 20,
            justifyContent: 'center',
            paddingBottom: insets.bottom + 72,
          }}
        >
          {step !== "success" && (
            <Text
              style={{
                width: '100%',
                textAlign: 'center',
                color: Colors[colorScheme].textColor,
                fontSize: 16,
                fontWeight: '500',
                letterSpacing: 0.15,
              }}
            >
              {t('report')}
            </Text>
          )}

          {step === 'select' && (
            <>
              <Text
                style={{
                  width: '100%',
                  color: Colors[colorScheme].textColor,
                  fontSize: 18,
                  fontWeight: '400',
                  letterSpacing: 0.15,
                }}
              >
                {t('why')}
              </Text>

              <View style={{ width: '100%', gap: 8 }}>
                {items.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => setSelectedIndex(index)}
                    style={{
                      width: '100%',
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                    }}
                  >
                    {selectedIndex === index ? (
                      <OptionChecked color={Colors[colorScheme].textColor} />
                    ) : (
                      <OptionUnchecked color={Colors[colorScheme].textColor} />
                    )}
                    <Text
                      numberOfLines={1}
                      style={{
                        flex: 1,
                        color: Colors[colorScheme].textColor,
                        fontSize: 16,
                        fontWeight: '400',
                        letterSpacing: 0.15,
                      }}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {step === 'description' && (
            <>
              <Text
                style={{
                  width: '100%',
                  color: Colors[colorScheme].textColor,
                  fontSize: 18,
                  fontWeight: '400',
                  letterSpacing: 0.15,
                }}
              >
                {t('describe')}
              </Text>
              <View style={{ width: '100%', gap: 10 }}>
                <Text
                  style={{
                    color: Colors[colorScheme].secondaryTextColor,
                    fontSize: 12,
                    fontWeight: '500',
                    letterSpacing: 0.5,
                  }}
                >
                  {t('details')}
                </Text>
                <BottomSheetTextInput
                  placeholder="Type your report"
                  multiline
                  value={description}
                  onChangeText={setDescription}
                  style={{
                    width: '100%',
                    height: 220,
                    backgroundColor: Colors[colorScheme].boxBackgroundColor,
                    padding: 20,
                    textAlignVertical: 'top',
                    textAlign: 'left',
                    borderRadius: 12,
                    color: Colors[colorScheme].textColor,
                  }}
                />
              </View>
            </>
          )}

          {step === 'success' && (
            <View
              style={{
                width: '100%',
                alignItems: 'center',
                paddingTop: 40,
                gap: 20
              }}
            >
              <SuccessCheckmarkAnimated />
              <Text
                style={{
                  width: '100%',
                  color: Colors[colorScheme].textColor,
                  fontSize: 20,
                  fontWeight: '400',
                  letterSpacing: 0.15,
                  textAlign: 'center'
                }}
              >
                {t('halal')}
              </Text>
              <Text
                style={{
                  width: '100%',
                  color: Colors[colorScheme].textColor,
                  fontSize: 14,
                  fontWeight: '400',
                  letterSpacing: 0.15,
                  textAlign: 'center'
                }}
              >
                {t('thanksForHelping')}
              </Text>
            </View>
          )}
        </BottomSheetScrollView>
      </BottomSheet>
    );
  }
);

export default ReportBottomSheet;
