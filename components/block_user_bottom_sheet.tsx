import NotificationCancelIcon from '@/assets/svg/notification-cancel-icon';
import SearchCancelIcon from '@/assets/svg/search-cancel-icon';
import SendMessageCancelIcon from '@/assets/svg/send-message-cancel-icon';
import SettingsIcon from '@/assets/svg/settings-icon';
import Button from '@/components/button';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { SmartImageUtil } from '@/utils/imageUtils/smartImageUtil';
import BottomSheet, { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetFooter, BottomSheetFooterProps, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import React, { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Device from 'expo-device';

interface BlockUserBottomSheetProps {
    firstName?: string;
    lastName?: string;
    profilePicture?: string;
    user_id?: string;
    onBlock?: () => void;
}

export interface BlockUserBottomSheetRef {
    open: () => void;
    close: () => void;
}

const BlockUserBottomSheet = forwardRef<BlockUserBottomSheetRef, BlockUserBottomSheetProps>(
    ({ firstName, lastName, profilePicture, user_id, onBlock }, ref) => {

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

        const renderFooter = useCallback(
            (props: BottomSheetFooterProps) => (
                <BottomSheetFooter
                    {...props}
                    style={{
                        padding: 20,
                        paddingBottom: insets.bottom,
                        backgroundColor: Colors[colorScheme].backgroundColor,
                    }}
                >
                    <Button
                        label={t('blockUser.blockButton')}
                        secondary
                        onPress={() => {
                            sheetRef.current?.close();
                            if (onBlock) {
                                onBlock();
                            } else {
                            }
                        }}
                    />
                </BottomSheetFooter>
            ),
            [onBlock, insets.bottom, colorScheme, t]
        );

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
                <BottomSheetScrollView contentContainerStyle={{ minWidth: '100%', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, gap: 20, justifyContent: 'center', paddingBottom: insets.bottom + 72 }}>
                    <View style={{ width: '100%', alignItems: 'center', gap: 10 }}>
                        <SmartImageUtil
                            imgKey={profilePicture || ''}
                            borderRadius={45}
                            width={90}
                            height={90}
                            onLoad={() => { }}
                            onError={() => { }}
                            style={{}}
                        />
                        <Text style={{ width: '100%', textAlign: 'center', color: Colors[colorScheme].textColor, fontSize: 18, letterSpacing: 0.5, fontWeight: '500' }}>{t('blockUser.wantToBlock', { firstName, lastName })}</Text>
                        <Text style={{ width: '100%', textAlign: 'center', color: Colors[colorScheme].textColor, fontSize: 14, letterSpacing: 0.5 }}>{t('blockUser.header')}</Text>
                    </View>
                    <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <SendMessageCancelIcon color={Colors[colorScheme].textColor} width={24} height={24} />
                        <Text style={{ color: Colors[colorScheme].textColor, fontSize: 14, fontWeight: 500, flexShrink: 0, flexGrow: 1 }}>{t('blockUser.cantMessage')}</Text>
                    </View>
                    <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <SearchCancelIcon color={Colors[colorScheme].textColor} width={24} height={24} />
                        <Text style={{ color: Colors[colorScheme].textColor, fontSize: 14, fontWeight: 500, flexShrink: 0, flexGrow: 1 }}>{t('blockUser.cantFind')}</Text>
                    </View>
                    <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <NotificationCancelIcon color={Colors[colorScheme].textColor} width={24} height={24} />
                        <Text style={{ color: Colors[colorScheme].textColor, fontSize: 14, fontWeight: 500, flexShrink: 0, flexGrow: 1 }}>{t('blockUser.noNotification')}</Text>
                    </View>
                    <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                        <SettingsIcon color={Colors[colorScheme].textColor} width={24} height={24} />
                        <Text style={{ color: Colors[colorScheme].textColor, fontSize: 14, fontWeight: 500, flexShrink: 0, flexGrow: 1 }}>{t('blockUser.canUnblock')}</Text>
                    </View>
                </BottomSheetScrollView>
            </BottomSheet>
        );
    }
);

export default BlockUserBottomSheet;