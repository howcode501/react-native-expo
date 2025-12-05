import { useColorScheme } from '@/hooks/useColorScheme';
import { SmartImageUtil } from '@/utils/imageUtils/smartImageUtil';
import { useNavigation } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useLayoutEffect, useState } from 'react';
import { useTranslation } from "react-i18next";
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    StyleSheet,
    Text,
    View,
    ViewToken,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    clamp,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';
import validator from 'validator';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Component for zoomable image with pinch and pan gestures
const ZoomableImage = ({ 
    uri, 
    index, 
    currentIndex, 
    onZoomChange,
    onDismissGesture 
}: { 
    uri: string; 
    index: number; 
    currentIndex: number;
    onZoomChange?: (isZoomed: boolean) => void;
    onDismissGesture?: (translationY: number, velocityY: number, isEnd?: boolean) => void;
}) => {
    const scale = useSharedValue(1);
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const colorScheme = useColorScheme() ?? 'dark';
    
    // Extract image dimensions for optimal loading with proper aspect ratio
    const getOptimalImageDimensions = (imageUrl: string) => {
        // Extract original dimensions from URL if available
        const dimensionMatch = imageUrl.match(/(\d+)x(\d+)/);
        if (dimensionMatch) {
            const originalWidth = parseInt(dimensionMatch[1], 10);
            const originalHeight = parseInt(dimensionMatch[2], 10);
            
            // Calculate optimal size maintaining aspect ratio and ensuring full visibility
            const aspectRatio = originalWidth / originalHeight;
            const safeWidth = SCREEN_WIDTH * 0.95; // Leave some margin
            const safeHeight = SCREEN_HEIGHT * 0.85; // Leave space for navigation
            
            let targetWidth, targetHeight;
            
            // Always ensure the image fits completely within the screen
            if (aspectRatio > (safeWidth / safeHeight)) {
                // Image is wider - fit to width
                targetWidth = safeWidth;
                targetHeight = targetWidth / aspectRatio;
            } else {
                // Image is taller - fit to height
                targetHeight = safeHeight;
                targetWidth = targetHeight * aspectRatio;
            }
            
            return {
                width: Math.round(targetWidth),
                height: Math.round(targetHeight),
                aspectRatio
            };
        }
        
        return {
            width: Math.round(SCREEN_WIDTH * 0.95),
            height: Math.round(SCREEN_HEIGHT * 0.7),
            aspectRatio: 1
        };
    };

    const optimalDimensions = getOptimalImageDimensions(uri);

    // Reset zoom and loading state when image changes
    React.useEffect(() => {
        if (index !== currentIndex) {
            scale.value = withSpring(1);
            translateX.value = withSpring(0);
            translateY.value = withSpring(0);
            savedScale.value = 1;
            savedTranslateX.value = 0;
            savedTranslateY.value = 0;
        }
    }, [currentIndex, index]);

    // Reset loading state when URI changes
    React.useEffect(() => {
        setIsLoading(true);
        setHasError(false);
    }, [uri]);

    // Store the saved scale and translations for accumulation
    const savedScale = useSharedValue(1);
    const savedTranslateX = useSharedValue(0);
    const savedTranslateY = useSharedValue(0);
    
    // Focal point for zoom
    const focalX = useSharedValue(0);
    const focalY = useSharedValue(0);

    // Enhanced pinch gesture with focal point support
    const pinchGesture = Gesture.Pinch()
        .onStart((event) => {
            // Store the focal point when pinch starts
            focalX.value = event.focalX - SCREEN_WIDTH / 2;
            focalY.value = event.focalY - SCREEN_HEIGHT / 2;
        })
        .onUpdate((event) => {
            // Update scale with proper bounds
            scale.value = clamp(savedScale.value * event.scale, 0.8, 3);
            
            // Calculate focal point-based translation
            const newScale = scale.value;
            const scaleDiff = newScale - savedScale.value;
            
            // Adjust translation based on focal point to zoom into the pinch center
            if (scaleDiff !== 0) {
                const focalAdjustX = (focalX.value * scaleDiff) / newScale;
                const focalAdjustY = (focalY.value * scaleDiff) / newScale;
                
                translateX.value = savedTranslateX.value - focalAdjustX;
                translateY.value = savedTranslateY.value - focalAdjustY;
                
                // Apply bounds after focal adjustment
                const scaledWidth = optimalDimensions.width * newScale;
                const scaledHeight = optimalDimensions.height * newScale;
                const maxTranslateX = Math.max(0, (scaledWidth - SCREEN_WIDTH) / 2);
                const maxTranslateY = Math.max(0, (scaledHeight - SCREEN_HEIGHT) / 2);
                
                translateX.value = clamp(translateX.value, -maxTranslateX, maxTranslateX);
                translateY.value = clamp(translateY.value, -maxTranslateY, maxTranslateY);
            }
        })
        .onEnd(() => {
            if (scale.value < 1) {
                scale.value = withSpring(1);
                translateX.value = withSpring(0);
                translateY.value = withSpring(0);
                savedScale.value = 1;
                savedTranslateX.value = 0;
                savedTranslateY.value = 0;
                
                if (onZoomChange && index === currentIndex) {
                    runOnJS(onZoomChange)(false);
                }
            } else {
                // Save the current values for future gestures
                savedScale.value = scale.value;
                savedTranslateX.value = translateX.value;
                savedTranslateY.value = translateY.value;
                
                if (onZoomChange && index === currentIndex) {
                    const isZoomed = scale.value > 1.05;
                    runOnJS(onZoomChange)(isZoomed);
                }
            }
        });

    // Enhanced pan gesture with proper accumulation and bounds
    const panGesture = Gesture.Pan()
        .enableTrackpadTwoFingerGesture(false)
        .manualActivation(true)
        .onTouchesMove((event, manager) => {
            // Only activate pan gesture when zoomed (reduced threshold for better responsiveness)
            if (scale.value > 1.05 && index === currentIndex) {
                manager.activate();
            } else {
                manager.fail();
            }
        })
        .onUpdate((event) => {
            // Calculate bounds dynamically based on current scale
            const scaledWidth = optimalDimensions.width * scale.value;
            const scaledHeight = optimalDimensions.height * scale.value;
            
            // Only allow panning if the scaled image is larger than the screen
            const maxTranslateX = Math.max(0, (scaledWidth - SCREEN_WIDTH) / 2);
            const maxTranslateY = Math.max(0, (scaledHeight - SCREEN_HEIGHT) / 2);
            
            // Accumulate translation from saved position
            const newTranslateX = savedTranslateX.value + event.translationX;
            const newTranslateY = savedTranslateY.value + event.translationY;
            
            // Apply bounds - if maxTranslate is 0, keep at 0 to prevent unnecessary movement
            translateX.value = maxTranslateX > 0 ? clamp(newTranslateX, -maxTranslateX, maxTranslateX) : 0;
            translateY.value = maxTranslateY > 0 ? clamp(newTranslateY, -maxTranslateY, maxTranslateY) : 0;
        })
        .onEnd(() => {
            if (scale.value <= 1.05) {
                translateX.value = withSpring(0);
                translateY.value = withSpring(0);
                savedTranslateX.value = 0;
                savedTranslateY.value = 0;
            } else {
                // Save current translation for next pan gesture
                savedTranslateX.value = translateX.value;
                savedTranslateY.value = translateY.value;
            }
        });

    // Double tap gesture to toggle zoom state
    const doubleTapGesture = Gesture.Tap()
        .numberOfTaps(2)
        .maxDistance(50) // Limit tap distance to avoid accidental triggers
        .maxDuration(300) // Faster double tap requirement
        .maxDelay(250) // Shorter delay between taps
        .requireExternalGestureToFail(pinchGesture) // Wait for pinch to fail first
        .onEnd((event) => {
            if (index === currentIndex) {
                if (scale.value > 1.05) {
                    // Currently zoomed - reset to original state instantly
                    scale.value = 1;
                    translateX.value = 0;
                    translateY.value = 0;
                    
                    // Reset saved values
                    savedScale.value = 1;
                    savedTranslateX.value = 0;
                    savedTranslateY.value = 0;
                    
                    // Notify zoom change
                    if (onZoomChange) {
                        runOnJS(onZoomChange)(false);
                    }
                } else {
                    // Currently at original state - zoom in to 2x at tap location
                    const targetScale = 2;
                    
                    // Calculate focal point from tap location
                    const tapFocalX = event.x - SCREEN_WIDTH / 2;
                    const tapFocalY = event.y - SCREEN_HEIGHT / 2;
                    
                    // Apply zoom with focal point adjustment
                    scale.value = targetScale;
                    
                    // Adjust translation to zoom into tap location
                    const scaleDiff = targetScale - 1;
                    const focalAdjustX = (tapFocalX * scaleDiff) / targetScale;
                    const focalAdjustY = (tapFocalY * scaleDiff) / targetScale;
                    
                    translateX.value = -focalAdjustX;
                    translateY.value = -focalAdjustY;
                    
                    // Apply bounds after focal adjustment
                    const scaledWidth = optimalDimensions.width * targetScale;
                    const scaledHeight = optimalDimensions.height * targetScale;
                    const maxTranslateX = Math.max(0, (scaledWidth - SCREEN_WIDTH) / 2);
                    const maxTranslateY = Math.max(0, (scaledHeight - SCREEN_HEIGHT) / 2);
                    
                    translateX.value = maxTranslateX > 0 ? clamp(translateX.value, -maxTranslateX, maxTranslateX) : 0;
                    translateY.value = maxTranslateY > 0 ? clamp(translateY.value, -maxTranslateY, maxTranslateY) : 0;
                    
                    // Save the new values
                    savedScale.value = targetScale;
                    savedTranslateX.value = translateX.value;
                    savedTranslateY.value = translateY.value;
                    
                    // Notify zoom change
                    if (onZoomChange) {
                        runOnJS(onZoomChange)(true);
                    }
                }
            }
        });

    // Ultra-simple dismissal gesture for low-end phones
    const dismissalGesture = Gesture.Pan()
        .enableTrackpadTwoFingerGesture(false)
        .activeOffsetY([-20, 20])
        .onUpdate((e) => {
            // Minimal feedback only for current image when not zoomed
            if (index === currentIndex && scale.value <= 1.05 && onDismissGesture) {
                const isVertical = Math.abs(e.translationY) > Math.abs(e.translationX) * 1.5;
                if (isVertical) {
                    runOnJS(onDismissGesture)(e.translationY, e.velocityY, false);
                }
            }
        })
        .onEnd((e) => {
            // Simple end handling
            if (index === currentIndex && scale.value <= 1.05 && onDismissGesture) {
                const isVertical = Math.abs(e.translationY) > Math.abs(e.translationX) * 1.5;
                if (isVertical) {
                    runOnJS(onDismissGesture)(e.translationY, e.velocityY, true);
                }
            }
        });

    // Use simultaneous gestures to allow pinch, pan, dismissal, and double tap
    const composedGesture = Gesture.Simultaneous(
        pinchGesture, 
        panGesture, 
        dismissalGesture,
        doubleTapGesture
    );

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
            { scale: scale.value },
        ],
    }));

    // Simple centered placeholder component
    const ImagePlaceholder = () => (
        <View
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'transparent',
            }}
        >
            {!hasError ? (
                <ActivityIndicator 
                    size="large" 
                    color={colorScheme === 'dark' ? '#ffffff' : '#666666'} 
                />
            ) : (
                <Text
                    style={{
                        color: colorScheme === 'dark' ? '#666666' : '#999999',
                        fontSize: 24,
                    }}
                >
                    📷
                </Text>
            )}
        </View>
    );

    return (
        <View style={styles.imageWrapper}>
            <GestureDetector gesture={composedGesture}>
                <Animated.View style={animatedStyle}>
                    {isLoading && <ImagePlaceholder />}
                    {validator.isURL(uri) ? (
                        <SmartImageUtil
                            imgKey={uri}
                            width={optimalDimensions.width}
                            height={optimalDimensions.height}
                            borderRadius={0}
                            resizeMode="contain"
                            onLoad={() => setIsLoading(false)}
                            onError={() => {
                                setIsLoading(false);
                                setHasError(true);
                            }}
                            style={{ opacity: isLoading ? 0 : 1 }}
                        />
                    ) : (
                        <Image
                            source={{ uri }}
                            style={{
                                width: optimalDimensions.width,
                                height: optimalDimensions.height,
                                borderRadius: 0,
                                opacity: isLoading ? 0 : 1,
                            }}
                            resizeMode="contain"
                            onLoad={() => setIsLoading(false)}
                            onError={() => {
                                setIsLoading(false);
                                setHasError(true);
                            }}
                        />
                    )}
                </Animated.View>
            </GestureDetector>
        </View>
    );
};

const MediaPlayer = () => {
    const { uri, uris, id, index } = useLocalSearchParams();
    const { t } = useTranslation();
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'dark';
    const navigation = useNavigation();
    const isMounted = React.useRef(true);

    const [currentIndex, setCurrentIndex] = React.useState(Number(index) || 0);

    // Cleanup on unmount
    React.useEffect(() => {
        return () => {
            isMounted.current = false;
        };
    }, []);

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

    const currentUri = mediaUris[currentIndex];

    const idParts = (id as string)?.split('-') || [];
    const creator = idParts[0];
    const timestamp = idParts[1];
    const imageIndex = idParts[2];

    const translateY = useSharedValue(0);
    const dismissing = useSharedValue(false);
    const isZoomed = useSharedValue(false);
    const backgroundOpacity = useSharedValue(1);
    const contentScale = useSharedValue(1);

    const handleZoomChange = React.useCallback((zoomed: boolean) => {
        isZoomed.value = zoomed;
    }, []);

    const handleDismissGesture = React.useCallback((translationY: number, velocityY: number, isEnd = false) => {
        if (!isMounted.current) return;
        
        if (isEnd) {
            const hasSignificantMovement = Math.abs(translationY) > 80;
            const hasHighVelocity = Math.abs(velocityY) > 800;
            
            if (hasSignificantMovement || hasHighVelocity) {
                // Add just a little smooth animation before closing
                dismissing.value = true;
                
                const direction = translationY > 0 ? 1 : -1;
                translateY.value = withSpring(direction * 80, { 
                    damping: 18, 
                    stiffness: 250 
                });
                backgroundOpacity.value = withSpring(0, { 
                    damping: 18, 
                    stiffness: 250 
                });
                
                // Close after a short delay
                setTimeout(() => {
                    router.back();
                }, 120);
            } else {
                // Simple snap back - only essential properties
                translateY.value = withSpring(0);
                backgroundOpacity.value = withSpring(1);
            }
        } else {
            // Minimal live feedback - only essential animations
            translateY.value = translationY * 0.3;
            const progress = Math.min(Math.abs(translationY) / 400, 0.5);
            backgroundOpacity.value = 1 - progress;
        }
    }, [router]);

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateY: translateY.value }],
            opacity: backgroundOpacity.value,
        };
    }, []);

    const onViewableItemsChanged = React.useRef(
        ({ viewableItems }: { viewableItems: ViewToken[] }) => {
            if (viewableItems.length > 0) {
                const newIndex = viewableItems[0].index ?? 0;
                setCurrentIndex(newIndex);
            }
        }
    ).current;

    const validInitialIndex =
        currentIndex >= 0 && currentIndex < mediaUris.length ? currentIndex : 0;

    if (!currentUri || !id) {
        return (
            <View style={styles.errorContainer}>
                <Text style={{ color: 'white', fontSize: 18 }}>{t('media.no')}</Text>
            </View>
        );
    }

    useLayoutEffect(() => {
        navigation.setOptions({
            headerTitle: `${currentIndex + 1} of ${mediaUris.length}`
        });
    }, [navigation, currentIndex, mediaUris.length]);

    return (
        <Animated.View style={[styles.fullscreen, animatedStyle]}>
            <View style={styles.gestureContainer}>
                <View style={styles.innerContainer}>
                        <FlatList
                            data={mediaUris}
                            horizontal
                            pagingEnabled
                            initialScrollIndex={validInitialIndex}
                            keyExtractor={(item, idx) => `${idx}-${item}`}
                            showsHorizontalScrollIndicator={false}
                            scrollEventThrottle={16}
                            decelerationRate="fast"
                            snapToInterval={SCREEN_WIDTH}
                            snapToAlignment="start"
                            directionalLockEnabled
                            bounces={false}
                            disableIntervalMomentum={true}
                            getItemLayout={(_, i) => ({
                                length: SCREEN_WIDTH,
                                offset: SCREEN_WIDTH * i,
                                index: i,
                            })}
                            renderItem={({ item, index: imgIdx }) => (
                                <ZoomableImage 
                                    uri={item} 
                                    index={imgIdx} 
                                    currentIndex={currentIndex} 
                                    onZoomChange={handleZoomChange}
                                    onDismissGesture={handleDismissGesture}
                                />
                            )}
                            onViewableItemsChanged={onViewableItemsChanged}
                            viewabilityConfig={{ 
                                viewAreaCoveragePercentThreshold: 80,
                                minimumViewTime: 50
                            }}
                        />
                    </View>
                </View>
        </Animated.View>
    );
};

export default MediaPlayer;

const styles = StyleSheet.create({
    fullscreen: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'black',
    },
    gestureContainer: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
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
        backgroundColor: 'transparent',
    },
    image: {
        borderRadius: 0,
    },
    errorContainer: {
        flex: 1,
        backgroundColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
