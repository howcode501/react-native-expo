import { FriendsSkeleton } from '@/components/skeleton/friends-skeleton';
import { Colors } from '@/constants/Colors';
import { useAppDispatch, useAppSelector } from '@/hooks/redux/useRedux';
import { useColorScheme } from '@/hooks/useColorScheme';
import { getUnionProfileThunk } from '@/redux/slices/ProfileSlice/asyncthunk';
import { selectProfileUnions, setCleanProfileUnions } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { SmartImageSmall } from '@/utils/imageUtils/smartImageSmall';
import BottomSheet, { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetFlatList } from '@gorhom/bottom-sheet';
import React, { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, Text, TouchableOpacity, View, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Device from 'expo-device';

interface FriendsBottomSheetProps {
    users?: Array<{ id: string; name: string; avatar: string, university: string }>;
    onUserPress?: (userId: string) => void;
    profileId?: number;
}

export interface FriendsBottomSheetRef {
    open: () => void;
    close: () => void;
}

const FriendsBottomSheet = forwardRef<FriendsBottomSheetRef, FriendsBottomSheetProps>(
    ({ users = [], onUserPress, profileId }, ref) => {
        const dispatch = useAppDispatch();
        const { t, i18n } = useTranslation();
        const sheetRef = useRef<BottomSheet>(null);
        const colorScheme = useColorScheme() ?? 'dark';
        const insets = useSafeAreaInsets();
        const unions = useAppSelector(selectProfileUnions);
        const [isLoadingMore, setIsLoadingMore] = useState(false);
        const [isRefreshing, setIsRefreshing] = useState(false);
        const [isInitialLoading, setIsInitialLoading] = useState(false);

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
                // Clear old friends data and show loading when opening
                dispatch(setCleanProfileUnions());
                setIsInitialLoading(true);
                sheetRef.current?.snapToIndex(0);

                // Load fresh friends data
                if (profileId) {
                    dispatch(getUnionProfileThunk({
                        id: profileId,
                        url: null
                    })).finally(() => {
                        setIsInitialLoading(false);
                    });
                }
            },
            close: () => sheetRef.current?.close(),
        }));

        const loadMore = useCallback(async () => {
            // Prevent multiple simultaneous requests
            if (isLoadingMore) {
                return;
            }

            if (unions && unions.next && profileId) {
                setIsLoadingMore(true);

                try {
                    await dispatch(getUnionProfileThunk({ id: profileId, url: unions.next }));
                } catch (error) {
                } finally {
                    setIsLoadingMore(false);
                }
            } else {
            }
        }, [unions, profileId, dispatch, isLoadingMore]);

        const onRefresh = useCallback(async () => {
            if (isRefreshing || !profileId) {
                return;
            }
            setIsRefreshing(true);

            try {
                // Clear current data and fetch fresh
                await dispatch(getUnionProfileThunk({ id: profileId, url: null }));
            } catch (error) {
            } finally {
                setIsRefreshing(false);
            }
        }, [profileId, dispatch, isRefreshing]);

        // Create unique, deduplicated data with proper keys
        const uniqueFriends = React.useMemo(() => {
            if (!unions?.results) return [];

            // Remove duplicates based on user ID
            const seen = new Set();
            return unions.results.filter((item: any) => {
                if (seen.has(item.id)) {
                    return false;
                }
                seen.add(item.id);
                return true;
            });
        }, [unions?.results]);

        return (
            <BottomSheet
                ref={sheetRef}
                enableDynamicSizing={false}
                enablePanDownToClose={true}
                snapPoints={["50%", "100%"]}
                index={-1}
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
                    zIndex: 10000,
                    marginTop: insets.top,
                }}
                backdropComponent={renderBackdrop}
            >
                {/* Header */}
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: Colors[colorScheme].disabledBorderColor
                }}>
                    <Text style={{
                        fontSize: 18,
                        fontWeight: '600',
                        color: Colors[colorScheme].textColor,
                        letterSpacing: 0.15
                    }}>
                        {t('settings.personal.drugs')}
                    </Text>
                </View>

                {/* Content - either skeleton or friends list */}
                {isInitialLoading ? (
                    <FriendsSkeleton count={6} />
                ) : (
                    <BottomSheetFlatList
                        data={uniqueFriends}
                        keyExtractor={(item: any, index: number) => `friend-${item.id}-${index}`}
                        style={{ width: '100%' }}
                        contentContainerStyle={{ padding: 16, width: '100%' }}
                        showsVerticalScrollIndicator={true}
                        removeClippedSubviews={false}
                        initialNumToRender={10}
                        maxToRenderPerBatch={10}
                        windowSize={10}
                        refreshControl={
                            <RefreshControl
                                refreshing={isRefreshing}
                                onRefresh={onRefresh}
                                tintColor={Colors[colorScheme].textColor}
                                colors={[Colors[colorScheme].textColor]}
                            />
                        }
                        renderItem={({ item }: { item: any }) => {
                            // Use i18n.language directly as it matches the API language keys ('eng', 'arm', 'rus')
                            const faculty = item.edu_info?.[i18n.language]?.faculty || item.region?.university || '';

                            return (
                                <TouchableOpacity
                                    onPress={() => onUserPress?.(item.id)}
                                    style={{
                                        flexDirection: 'row',
                                        borderBottomWidth: 1,
                                        borderBottomColor: Colors[colorScheme].disabledBorderColor,
                                        alignItems: 'center',
                                        width: '100%',
                                        gap: 12,
                                        paddingVertical: 12
                                    }}
                                >
                                    <SmartImageSmall
                                        imgKey={item.avatar}
                                    // width={30} 
                                    // height={30} 
                                    // borderRadius={30} 
                                    // onLoad={() => {}}
                                    // onError={() => {}}
                                    // style={{ backgroundColor: '#eee', flexShrink: 0 }} 
                                    />
                                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'flex-start', gap: 4 }}>
                                        <Text
                                            numberOfLines={1}
                                            style={{ fontSize: 18, color: Colors[colorScheme].textColor, fontWeight: '700', letterSpacing: 0.5 }}
                                        >
                                            {item.first_name} {item.last_name}
                                        </Text>
                                        <Text
                                            numberOfLines={1}
                                            style={{ fontSize: 14, color: Colors[colorScheme].secondaryTextColor, fontWeight: '300', letterSpacing: 0.1 }}
                                        >
                                            {faculty}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        }}
                        onEndReached={loadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={() =>
                            isLoadingMore ? (
                                <View style={{ padding: 20, alignItems: 'center' }}>
                                    <Text style={{ color: Colors[colorScheme].textColor }}>Loading more friends...</Text>
                                </View>
                            ) : null
                        }
                    />
                )}
            </BottomSheet>
        );
    }
);

export default FriendsBottomSheet;
