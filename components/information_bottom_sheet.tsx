import BirthdayIcon from '@/assets/svg/birthday-icon';
import DegreeIcon from '@/assets/svg/degree-icon';
import EditIcon from '@/assets/svg/edit-icon';
import FacultyIcon from '@/assets/svg/faculty';
import University from '@/assets/svg/university';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import BottomSheet, { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import React, { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Device from 'expo-device';

interface InformationBottomSheetProps {
    university?: string;
    faculty?: string;
    learningProgram?: string;
    degree?: string;
    birthdate?: string;
}

export interface InformationBottomSheetRef {
    open: () => void;
    close: () => void;
}

const InformationBottomSheet = forwardRef<InformationBottomSheetRef, InformationBottomSheetProps>(
    ({ university, faculty, learningProgram, degree, birthdate }, ref) => {

        const { t } = useTranslation();
        const sheetRef = useRef<BottomSheet>(null);
        const colorScheme = useColorScheme() ?? 'dark';
        const insets = useSafeAreaInsets();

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
            open: () => sheetRef.current?.snapToIndex(0),
            close: () => sheetRef.current?.close(),
        }));

        return (
            <BottomSheet
                ref={sheetRef}
                enableDynamicSizing={true}
                enablePanDownToClose={true}
                handleIndicatorStyle={{ backgroundColor: Colors[colorScheme].textColor }}
                backgroundStyle={{
                    backgroundColor: Colors[colorScheme].backgroundColor,
                    alignContent: 'center',
                    justifyContent: 'center',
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
                <BottomSheetScrollView contentContainerStyle={{ minWidth: '100%', alignItems: 'center', paddingHorizontal: 16, gap: 20, justifyContent: 'center', paddingBottom: insets.bottom }}>
                    <Text style={{ width: '100%', textAlign: 'center', color: Colors[colorScheme].textColor, fontSize: 16, fontWeight: 400, letterSpacing: 0.15 }} >{t('info_bottom_sheet.title')}</Text>
                    <View style={{ paddingHorizontal: 20, gap: 20 }}>
                        {university && (
                            <View style={{ width: '100%', gap: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
                                <University width={20} height={20} color={Colors[colorScheme].textColor} />
                                <Text numberOfLines={1} style={{ color: Colors[colorScheme].textColor, fontSize: 14, fontWeight: 500, flexShrink: 0 }}>{t('info_bottom_sheet.university')}</Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    style={{
                                        color: Colors[colorScheme].secondaryTextColor,
                                        fontSize: 14,
                                        fontWeight: 400,
                                        flexGrow: 1,
                                        flexShrink: 1,
                                        minWidth: 0,
                                        textAlign: 'right',
                                    }}
                                >
                                    {university}
                                </Text>
                            </View>
                        )}
                        {faculty && (
                            <View style={{ width: '100%', gap: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
                                <FacultyIcon width={20} height={20} color={Colors[colorScheme].textColor} />
                                <Text numberOfLines={1} style={{ color: Colors[colorScheme].textColor, fontSize: 14, fontWeight: 500, flexShrink: 0 }}>{t('info_bottom_sheet.faculty')}</Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    style={{
                                        color: Colors[colorScheme].secondaryTextColor,
                                        fontSize: 14,
                                        fontWeight: 400,
                                        flexGrow: 1,
                                        flexShrink: 1,
                                        minWidth: 0,
                                        textAlign: 'right',
                                    }}
                                >
                                    {faculty}
                                </Text>
                            </View>
                        )}
                        {learningProgram && (
                            <View style={{ width: '100%', gap: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
                                <EditIcon width={20} height={20} color={Colors[colorScheme].textColor} />
                                <Text numberOfLines={1} style={{ color: Colors[colorScheme].textColor, fontSize: 14, fontWeight: 500, flexShrink: 0 }}>{t('info_bottom_sheet.learning_program')}</Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    style={{
                                        color: Colors[colorScheme].secondaryTextColor,
                                        fontSize: 14,
                                        fontWeight: 400,
                                        flexGrow: 1,
                                        flexShrink: 1,
                                        minWidth: 0,
                                        textAlign: 'right',
                                    }}
                                >
                                    {learningProgram}
                                </Text>
                            </View>
                        )}
                        {degree && (
                            <View style={{ width: '100%', gap: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
                                <DegreeIcon width={20} height={20} color={Colors[colorScheme].textColor} />
                                <Text numberOfLines={1} style={{ color: Colors[colorScheme].textColor, fontSize: 14, fontWeight: 500, flexShrink: 0 }}>{t('info_bottom_sheet.degree')}</Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    style={{
                                        color: Colors[colorScheme].secondaryTextColor,
                                        fontSize: 14,
                                        fontWeight: 400,
                                        flexGrow: 1,
                                        flexShrink: 1,
                                        minWidth: 0,
                                        textAlign: 'right',
                                    }}
                                >
                                    {degree}
                                </Text>
                            </View>
                        )}
                        {birthdate && (
                            <View style={{ width: '100%', gap: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
                                <BirthdayIcon width={20} height={20} color={Colors[colorScheme].textColor} />
                                <Text numberOfLines={1} style={{ color: Colors[colorScheme].textColor, fontSize: 14, fontWeight: 500, flexShrink: 0 }}>{t('info_bottom_sheet.bod')}</Text>
                                <Text
                                    numberOfLines={1}
                                    ellipsizeMode="tail"
                                    style={{
                                        color: Colors[colorScheme].secondaryTextColor,
                                        fontSize: 14,
                                        fontWeight: 400,
                                        flexGrow: 1,
                                        flexShrink: 1,
                                        minWidth: 0,
                                        textAlign: 'right',
                                    }}
                                >
                                    {birthdate}
                                </Text>
                            </View>
                        )}
                    </View>
                </BottomSheetScrollView>
            </BottomSheet>
        );
    }
);

export default InformationBottomSheet;