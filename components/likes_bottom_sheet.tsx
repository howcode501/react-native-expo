import HeartFilledIcon from '@/assets/svg/heart_filled';
import { LikesSkeleton } from '@/components/skeleton/likes-skeleton';
import { Colors } from '@/constants/Colors';
import { useAppDispatch, useAppSelector } from '@/hooks/redux/useRedux';
import { useColorScheme } from '@/hooks/useColorScheme';
import { getLikesThunk } from '@/redux/slices/feedSlice/asyncthunk';
import { selectLikes, setCleanLikes } from '@/redux/slices/feedSlice/FeedSlice';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { SmartImageSmall } from '@/utils/imageUtils/smartImageSmall';

import { useScrollContext } from '@/app/(main)/_layout';
import BottomSheet, { BottomSheetBackdrop, BottomSheetBackdropProps, BottomSheetFlatList } from '@gorhom/bottom-sheet';
import { useRouter } from 'expo-router';
import React, { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, Text, TouchableOpacity, View, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import * as Device from 'expo-device';


interface LikesBottomSheetProps {
    users?: Array<{ id: string; name: string; avatar: string }>;
    post?: { id: number; feed_type: string };
    disableOwnProfileNavigation?: boolean;
}

export interface LikesBottomSheetRef {
    open: () => void;
    close: () => void;
}

const LikesBottomSheet = forwardRef<LikesBottomSheetRef, LikesBottomSheetProps>(
    ({ users = [], post, disableOwnProfileNavigation }, ref) => {
        const dispatch = useAppDispatch();
        const likedUsers = useAppSelector(selectLikes);
        const user = useAppSelector(selectUser);
        const router = useRouter();
        const { i18n, t } = useTranslation();
        const [isLoadingMore, setIsLoadingMore] = useState(false);
        const [isRefreshing, setIsRefreshing] = useState(false);
        const [isInitialLoading, setIsInitialLoading] = useState(false);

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
                        style={{ zIndex: 100 }}
                        pressBehavior="close"
                    />
                );
            },
            []
        );

        useImperativeHandle(ref, () => ({
            open: () => {
                // Clear old likes data and show loading when opening
                dispatch(setCleanLikes());
                setIsInitialLoading(true);
                sheetRef.current?.snapToIndex(0);

                // Load fresh likes data
                if (post) {
                    dispatch(getLikesThunk({
                        id: post.id,
                        type: post.feed_type,
                        url: null
                    })).finally(() => {
                        setIsInitialLoading(false);
                    });
                }
            },
            close: () => sheetRef.current?.close(),
        }));

        const loadMore = useCallback(async () => {
            if (isLoadingMore || !post) {
                return;
            }

            if (likedUsers && likedUsers.next) {
                setIsLoadingMore(true);

                try {
                    await dispatch(getLikesThunk({
                        id: post.id,
                        type: post.feed_type,
                        url: likedUsers.next
                    }));
                } catch (error) {
                } finally {
                    setIsLoadingMore(false);
                }
            } else {
            }
        }, [likedUsers, post, dispatch, isLoadingMore]);

        const onRefresh = useCallback(async () => {
            if (isRefreshing || !post) {
                return;
            }
            setIsRefreshing(true);

            try {
                await dispatch(getLikesThunk({
                    id: post.id,
                    type: post.feed_type,
                    url: null
                }));
            } catch (error) {
            } finally {
                setIsRefreshing(false);
            }
        }, [post, dispatch, isRefreshing]);

        // Create unique, deduplicated data with proper keys
        const uniqueLikedUsers = React.useMemo(() => {
            if (!likedUsers?.results) return [];

            // Remove duplicates based on user ID
            const seen = new Set();
            return likedUsers.results.filter((item: any) => {
                if (seen.has(item.id)) {
                    return false;
                }
                seen.add(item.id);
                return true;
            });
        }, [likedUsers?.results]);

        // Navigation handler for user press
        // Use scroll context if available, otherwise fallback to null
        let setScrollDirection: ((direction: 'up' | 'down' | null) => void) | null = null;
        try {
            const scrollContext = useScrollContext();
            setScrollDirection = scrollContext.setScrollDirection;
        } catch (error) {
            // ScrollContext not available, that's okay
            setScrollDirection = null;
        }

        const handleUserPress = useCallback((likedUser: any) => {
            // Close the bottom sheet first
            sheetRef.current?.close();

            // Check if it's the current user
            if (likedUser.id === user?.id) {
                // Don't navigate to own profile if disabled
                if (disableOwnProfileNavigation) {
                    return;
                }
                // Navigate to own profile
                setScrollDirection?.(null); // Show bottom tab bar if context is available
                router.push("/(main)/(profile)/userProfile/UserProfile");
            } else {
                // Navigate to other user's profile
                setScrollDirection?.(null); // Show bottom tab bar if context is available
                const timestamp = Date.now();
                router.push({
                    pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
                    params: {
                        id: likedUser.id.toString(),
                        key: `${likedUser.id}-${timestamp}` // Force new instance
                    },
                });
            }
        }, [user?.id, router, disableOwnProfileNavigation]);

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
                        {t('settings.likes_bottom_sheet.title')}
                    </Text>
                </View>

                {/* Content - either skeleton or likes list */}
                {isInitialLoading ? (
                    <LikesSkeleton count={6} />
                ) : (
                    <BottomSheetFlatList
                        data={uniqueLikedUsers}
                        keyExtractor={(item: any, index: number) => `like-${item.id}-${index}`}
                        style={{ width: '100%' }}
                        contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8, gap: 10, width: '100%' }}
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
                        renderItem={({ item }: { item: any }) => (
                            <TouchableOpacity
                                onPress={() => handleUserPress(item)}
                                style={{ flexDirection: 'row', alignItems: 'center', width: '100%', gap: 12, paddingVertical: 8 }}
                            >
                                <SmartImageSmall imgKey={item.avatar} />
                                <Text
                                    numberOfLines={1}
                                    style={{ flex: 1, fontSize: 16, color: Colors[colorScheme].textColor, fontWeight: '500', letterSpacing: 0.5 }}
                                >
                                    {item.first_name} {item.last_name}
                                </Text>
                                <HeartFilledIcon width={24} height={24} />
                            </TouchableOpacity>
                        )}
                        onEndReached={loadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={() =>
                            isLoadingMore ? (
                                <View style={{ padding: 20, alignItems: 'center' }}>
                                    <Text style={{ color: Colors[colorScheme].textColor }}>Loading more likes...</Text>
                                </View>
                            ) : null
                        }
                    />
                )}
            </BottomSheet>
        );
    }
);

export default LikesBottomSheet;