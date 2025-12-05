import DeleteOutlinedIcon from '@/assets/svg/delete_outlined';
import StarIcon from '@/assets/svg/start';
import ThreeDotsVertical from '@/assets/svg/three_dots_vertical';
import { deleteAvatar, patchAvatar } from '@/axios/services/imagesService';
import { Colors } from '@/constants/Colors';
import { useAppDispatch, useAppSelector } from '@/hooks/redux/useRedux';
import { useColorScheme } from '@/hooks/useColorScheme';
import { getMe } from '@/redux/slices/ProfileSlice/asyncthunk';
import { selectMyInfo } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { useNavigation } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from "react-i18next";
import {
    Dimensions,
    FlatList,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewToken
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    interpolate,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MediaPlayer = () => {
    const { uri, uris, id, index, avatarData } = useLocalSearchParams();
    const { t } = useTranslation();
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'dark';
    const navigation = useNavigation();
    const myInfo = useAppSelector(selectMyInfo);
    const dispatch = useAppDispatch();

    const [currentIndex, setCurrentIndex] = React.useState(Number(index) || 0);
    const [panelVisible, setPanelVisible] = React.useState(false);
    const [processing, setProcessing] = useState(false);
    const flatListRef = React.useRef<FlatList>(null);

    // Determine if this is another user's profile (not own profile)
    const isAnotherUserProfile = React.useMemo(() => {
        const idStr = id as string;
        if (!idStr || !idStr.startsWith('profile-')) return false;
        
        // Extract the profile ID from the id parameter
        const profileId = idStr.replace('profile-', '');
        
        // If it contains a timestamp (like "123456789-0"), it's own profile from UserProfile.tsx
        // If it's just a number (another user's ID), it's another user's profile from AnotherUserProfile.tsx
        const hasTimestamp = profileId.includes('-') && profileId.split('-').length >= 2;
        
        // Own profile: has timestamp format, Another user profile: just a user ID number
        return !hasTimestamp && !isNaN(Number(profileId));
    }, [id]);

    const mediaUris: string[] = (() => {
        try {
            if (uris) {
                const parsed = JSON.parse(uris as string);
                return Array.isArray(parsed) ? parsed : [];
            } else if (uri) {
                return [uri as string];
            }
        } catch {
            return [];
        }
        return [];
    })();

    const avatarMetadata = (() => {
        try {
            if (avatarData) {
                const parsed = JSON.parse(avatarData as string);
                return Array.isArray(parsed) ? parsed : [];
            }
        } catch {
            return [];
        }
        return [];
    })();

    const currentUri = mediaUris[currentIndex];

    const idParts = (id as string)?.split('-') || [];
    const creator = idParts[0];
    const timestamp = idParts[1];
    const imageIndex = idParts[2];

    const translateY = useSharedValue(0);
    const dismissing = useSharedValue(false);
    const panelAnim = useSharedValue(0);

    const animatedStyle = useAnimatedStyle(() => {
        const opacity = interpolate(translateY.value, [-200, 0, 200], [0, 1, 0]);
        const scale = interpolate(translateY.value, [-200, 0, 200], [0.9, 1, 0.9]);

        return {
            transform: [{ translateY: translateY.value }, { scale }],
            opacity,
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            pointerEvents: dismissing.value ? 'none' : 'auto',
        };
    }, []);

    const panelStyle = useAnimatedStyle(() => ({
        opacity: panelAnim.value,
        transform: [
            { translateX: (1 - panelAnim.value) * 80 }, // move from left
            { translateY: (1 - panelAnim.value) * -40 }, // move from top
            { scale: panelAnim.value }, // scale from 0 to 1
        ],
    }));

    const overlayStyle = useAnimatedStyle(() => ({
        backgroundColor: `rgba(0, 0, 0, ${panelAnim.value * 0.5})`,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9,
        opacity: panelAnim.value,
    }));

    const gesture = Gesture.Pan()
        .activeOffsetY([-10, 10]) // Only activate for vertical movement
        .failOffsetX([-20, 20]) // Fail if horizontal movement is detected
        .enableTrackpadTwoFingerGesture(false)
        .onUpdate((e) => {
            // Only handle vertical movement and ignore horizontal
            const isVerticalGesture = Math.abs(e.translationY) > Math.abs(e.translationX);
            if (isVerticalGesture && Math.abs(e.translationX) < 50) {
                translateY.value = e.translationY;
            }
        })
        .onEnd((e) => {
            // Only dismiss if it's clearly a vertical gesture
            const isVerticalGesture = Math.abs(e.translationY) > Math.abs(e.translationX);
            if (isVerticalGesture && Math.abs(e.translationY) > 120) {
                dismissing.value = true;
                translateY.value = withTiming(
                    e.translationY > 0 ? 1000 : -1000,
                    { duration: 150 },
                    () => runOnJS(router.back)()
                );
            } else {
                translateY.value = withTiming(0, { duration: 200 });
            }
        });

    const onViewableItemsChanged = React.useRef(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            if (viewableItems.length > 0) {
                setCurrentIndex(viewableItems[0].index ?? 0);
            }
        }
    ).current;

    const validInitialIndex = React.useMemo(() => {
        const idx = Number(index) || 0;
        return idx >= 0 && idx < mediaUris.length ? idx : 0;
    }, [index, mediaUris.length]);

    // Handle initial scroll positioning on Android
    useEffect(() => {
        if (Platform.OS === 'android' && validInitialIndex > 0 && mediaUris.length > 0) {
            const timer = setTimeout(() => {
                flatListRef.current?.scrollToOffset({
                    offset: validInitialIndex * SCREEN_WIDTH,
                    animated: false,
                });
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [validInitialIndex, mediaUris.length]);

    // Ensure currentIndex is properly set initially
    useEffect(() => {
        if (validInitialIndex !== currentIndex) {
            setCurrentIndex(validInitialIndex);
        }
    }, [validInitialIndex]);

    // Get current photo metadata
    const currentPhotoData = avatarMetadata[currentIndex];
    const isCurrentMainAvatar = currentPhotoData?.isMainAvatar;
    const currentPhotoId = currentPhotoData?.id;
    
    // Only show avatar management for own profile and when we have avatar data
    const showAvatarManagement = !isAnotherUserProfile && avatarMetadata.length > 0 && currentPhotoData;
    


    // Avatar management functions
    const handleSetAsMainPicture = async () => {
        if (!currentPhotoId || processing || isCurrentMainAvatar) return;
        
        setProcessing(true);
        try {
            await patchAvatar(currentPhotoId);
            // Refresh profile data to get updated avatar info
            await dispatch(getMe());
            setPanelVisible(false);
            
            // Navigate back to refresh the media player with updated avatar data
            router.back();
            // TODO: Show success toast/feedback to user
        } catch (error) {
            console.error('Error setting main picture:', error);
            // TODO: Show error toast/alert to user
        } finally {
            setProcessing(false);
        }
    };

    const handleDeleteImage = async () => {
        if (!currentPhotoId || processing) return;
        
        setProcessing(true);
        try {
            await deleteAvatar(currentPhotoId);
            // Refresh profile data to get updated avatar info  
            await dispatch(getMe());
            
            setPanelVisible(false);
            
            // Navigate back to refresh the media player with updated data
            router.back();
        } catch (error) {
            console.error('Error deleting image:', error);
            // TODO: Show error toast/alert to user
        } finally {
            setProcessing(false);
        }
    };

    if (!currentUri || !id) {
        return (
            <View style={styles.errorContainer}>
                <Text style={{ color: 'white', fontSize: 18 }}>{t('media.no')}</Text>
            </View>
        );
    }

    React.useEffect(() => {
        panelAnim.value = withTiming(panelVisible ? 1 : 0, { duration: 250 });
    }, [panelVisible]);

    useLayoutEffect(() => {
        navigation.setOptions({
            headerTitle: `${currentIndex + 1} of ${mediaUris.length}`,
            headerTintColor: Colors[colorScheme].textColor,
            headerStyle: {
                backgroundColor: Colors[colorScheme].backgroundColor,
            },
            // Only show the 3-dot menu if avatar management is available
            headerRight: showAvatarManagement ? () => (
                <TouchableOpacity 
                    style={{ paddingLeft: 10, paddingVertical: 6 }} 
                    onPress={() => setPanelVisible(v => !v)}
                >
                    <ThreeDotsVertical
                        color={Colors[colorScheme].textColor}
                    />
                </TouchableOpacity>
            ) : undefined,
        });
    }, [navigation, currentIndex, mediaUris, colorScheme, showAvatarManagement]);

    return (
        <Animated.View style={[styles.fullscreen, animatedStyle]}>
            <GestureDetector gesture={gesture}>
            <View style={styles.gestureContainer}>
                <View style={styles.innerContainer}>
                        <FlatList
                            ref={flatListRef}
                            data={mediaUris}
                            horizontal
                            pagingEnabled
                            initialScrollIndex={Platform.OS === 'ios' ? validInitialIndex : undefined}
                            keyExtractor={(item, idx) => `${idx}-${item}`}
                            showsHorizontalScrollIndicator={false}
                            scrollEventThrottle={16}
                            decelerationRate="fast"
                            snapToInterval={SCREEN_WIDTH}
                            snapToAlignment="start"
                            directionalLockEnabled
                            bounces={false}
                            disableIntervalMomentum={true}
                            removeClippedSubviews={Platform.OS === 'android'}
                            windowSize={3}
                            maxToRenderPerBatch={3}
                            getItemLayout={(_, i) => ({
                                length: SCREEN_WIDTH,
                                offset: SCREEN_WIDTH * i,
                                index: i,
                            })}
                            renderItem={({ item, index: imgIdx }) => (
                                <View style={styles.imageWrapper}>
                                    <Animated.Image
                                        source={{ uri: item }}
                                        resizeMode="contain"
                                        style={styles.image}
                                    />
                                </View>
                            )}
                            onViewableItemsChanged={onViewableItemsChanged}
                            viewabilityConfig={{ 
                                viewAreaCoveragePercentThreshold: 80,
                                minimumViewTime: 50
                            }}
                            onScrollToIndexFailed={(info) => {
                                const timer = setTimeout(() => {
                                    flatListRef.current?.scrollToOffset({
                                        offset: info.index * SCREEN_WIDTH,
                                        animated: false
                                    });
                                }, 300);
                            }}
                        />
                    </View>
                </View>
            </GestureDetector>
            {panelVisible && showAvatarManagement && (
                <Animated.View
                    style={overlayStyle}
                    pointerEvents={panelVisible ? 'auto' : 'none'}
                >
                    <TouchableOpacity
                        style={{ flex: 1 }}
                        activeOpacity={1}
                        onPress={() => setPanelVisible(false)}
                    />
                </Animated.View>
            )}
            {showAvatarManagement && (
                <Animated.View
                    style={[
                        {
                            position: 'absolute',
                            top: 44, // Closer to the 3-dot button
                            right: 10,
                            backgroundColor: Colors[colorScheme].backgroundColor,
                            borderRadius: 10,
                            zIndex: 10,
                            minWidth: 180,
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 2 },
                            shadowOpacity: 0.25,
                            shadowRadius: 3.84,
                            elevation: 5,
                        },
                        panelStyle,
                    ]}
                    pointerEvents={panelVisible ? 'auto' : 'none'}
                >
                {/* Only show "Set as main picture" if it's not already the main avatar and has valid ID */}
                {!isCurrentMainAvatar && currentPhotoId && (
                    <TouchableOpacity 
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 4, padding: 10 }}
                        onPress={handleSetAsMainPicture}
                        disabled={processing}
                    >
                        <StarIcon color={Colors[colorScheme].textColor} />
                        <Text style={{ 
                            fontSize: 14, 
                            color: Colors[colorScheme].textColor,
                            opacity: processing ? 0.5 : 1 
                        }}>
                            {t('media.set_as_main_picture')}
                        </Text>
                    </TouchableOpacity>
                )}
                
                {/* Always show delete option if we have a valid photo ID */}
                {currentPhotoId && (
                    <TouchableOpacity 
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 4, padding: 10 }}
                        onPress={handleDeleteImage}
                        disabled={processing}
                    >
                        <DeleteOutlinedIcon color={Colors[colorScheme].redColor} />
                        <Text style={{ 
                            fontSize: 14, 
                            color: Colors[colorScheme].redColor,
                            opacity: processing ? 0.5 : 1 
                        }}>
                            {t('media.delete')}   
                        </Text>
                    </TouchableOpacity>
                )}
                
                {/* Fallback - always show at least one option */}
                {!currentPhotoId && (
                    <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: 4, padding: 10 }}>
                        <Text style={{ fontSize: 14, color: Colors[colorScheme].textColor }}>
                            {t('media.no_actions')}
                        </Text>
                    </TouchableOpacity>
                )}
            </Animated.View>
            )}
        </Animated.View>
    );
};

export default MediaPlayer;

const styles = StyleSheet.create({
    fullscreen: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    gestureContainer: {
        width: '100%',
        height: '100%',
    },
    innerContainer: {
        width: '100%',
        height: '100%',
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: 'transparent',
    },
    imageWrapper: {
        width: SCREEN_WIDTH,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    image: {
        width: SCREEN_WIDTH,
        flex: 1,
        borderRadius: 20,
    },
    errorContainer: {
        flex: 1,
        backgroundColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
