import { useColorScheme } from '@/hooks/useColorScheme';
import Slider from '@react-native-community/slider';
import { VideoView } from 'expo-video';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line, Path } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface VideoPreviewModalProps {
  visible: boolean;
  player: any; // The existing player instance from feed
  videoUrl: string; // Need URL to extract dimensions from filename
  onClose: () => void;
  onMuteChange?: (isMuted: boolean) => void; // Callback to update global mute state
}

export const VideoPreviewModal: React.FC<VideoPreviewModalProps> = ({
  visible,
  player,
  videoUrl,
  onClose,
  onMuteChange,
}) => {
  // Don't render anything until visible - this ensures fresh mount every time
  if (!visible) return null;
  
  return <VideoPreviewModalContent visible={visible} player={player} videoUrl={videoUrl} onClose={onClose} onMuteChange={onMuteChange} />;
};

const VideoPreviewModalContent: React.FC<VideoPreviewModalProps> = ({
  visible,
  player,
  videoUrl,
  onClose,
  onMuteChange,
}) => {
  const colorScheme = useColorScheme() ?? 'dark';

  // Early validation - if player is invalid, close modal immediately
  useEffect(() => {
    if (visible && player) {
      try {
        // Try to access a property to see if player is valid
        const _ = player.muted;
      } catch (error) {
        // Player is disposed/invalid - close modal
        if (__DEV__) {
          console.log('[VideoPreviewModal] Invalid player detected, closing modal');
        }
        onClose();
      }
    }
  }, [visible, player, onClose]);

  const [showControls, setShowControls] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false); // Start paused, will play on mount
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<number | undefined>(undefined);
  const [isSliderActive, setIsSliderActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // No loading needed, player already loaded

  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  // Gesture animation values
  const translateY = useSharedValue(0);
  const dismissing = useSharedValue(false);

  // Calculate aspect ratio from URL pattern (e.g., processing_xxx_720x1280.mp4)
  useEffect(() => {
    const match = videoUrl?.match(/_(\d+)x(\d+)\./);
    if (match) {
      const width = parseInt(match[1]);
      const height = parseInt(match[2]);
      setAspectRatio(width / height);
    } else {
      // Fallback: try to get from video track
      if (player?.videoTrack?.width && player?.videoTrack?.height) {
        setAspectRatio(player.videoTrack.width / player.videoTrack.height);
      }
    }
  }, [player, videoUrl]);

  // Store initial mute state from player
  useEffect(() => {
    if (player) {
      setIsMuted(player.muted);
    }
  }, [player]);

  // Log player status - with safe access to prevent crashes on disposed players
  useEffect(() => {
    if (!player) return;
    
    try {
      // Safely access player properties - may throw if player was disposed
      const status = player.status;
      const currentTime = player.currentTime;
    } catch (error) {
      // Player was disposed/released - ignore silently
      if (__DEV__) {
        console.log('[VideoPreviewModal] Player access error (player disposed)');
      }
    }
  }, [player]);

  // Reset state when modal becomes visible - with safe player access
  useEffect(() => {
    setIsLoading(false); // No loading needed
    
    // Safely access player properties
    try {
      setCurrentTime(player?.currentTime || 0);
      setDuration(player?.duration || 0);
    } catch (error) {
      // Player disposed, use defaults
      setCurrentTime(0);
      setDuration(0);
    }
    
    setIsPlaying(false); // Will be set to true when we play
    setShowControls(true);
  }, [player]);

  // Play video on mount and pause on unmount - with safe player access
  useEffect(() => {
    isMountedRef.current = true;

    // Start playing immediately - player is already loaded from feed
    const playTimer = setTimeout(() => {
      try {
        if (isMountedRef.current && player && typeof player.play === 'function') {
          player.loop = false; // Disable loop for preview
          player.play();
          setIsPlaying(true);
        }
      } catch (error) {
        if (__DEV__) {
          console.log('[VideoPreviewModal] Error playing video on mount - player may be disposed');
        }
      }
    }, 50); // Shorter delay since player is already loaded

    return () => {
      // Mark as unmounted first
      isMountedRef.current = false;

      // Clear play timer
      clearTimeout(playTimer);

      // Clean up timeout
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }

      // On Android, we need to ensure the player is in a clean state when returning to feed
      // Continue playing when closing modal (feed will resume)
      try {
        if (player && typeof player.play === 'function' && typeof player.loop !== 'undefined') {
          player.loop = true; // Re-enable loop for feed
          // On Android, add a small delay to allow the VideoView in the modal to fully unmount
          // before the feed VideoView tries to reattach the player
          if (Platform.OS === 'android') {
            setTimeout(() => {
              try {
                if (player && typeof player.play === 'function') {
                  player.play(); // Continue playing in feed
                }
              } catch (err) {
                // Player disposed during delay
              }
            }, 100);
          } else {
            player.play(); // Continue playing in feed immediately on iOS
          }
        }
      } catch (error) {
        // Player disposed - silently ignore
        if (__DEV__) {
          console.log('[VideoPreviewModal] Player disposed during cleanup');
        }
      }
    };
  }, [player]); // Re-run if player changes

  // Update time and loading state - with safe player access
  useEffect(() => {
    const interval = setInterval(() => {
      if (!player) return;
      
      try {
        // Safely access player properties - may throw if player was disposed
        const currentTime = player.currentTime;
        const duration = player.duration;
        const status = player.status;
        
        setCurrentTime(currentTime);
        if (!duration && duration > 0) {
          setDuration(duration);
        }

        // Check if video ended and replay it
        if (duration > 0 && currentTime >= duration - 0.1) {
          player.currentTime = 0;
          player.play();
          setIsPlaying(true);
        }

        // Check if video is loading/buffering
        const hasValidDuration = duration && duration > 0;
        const isReady = status === 'readyToPlay';

        if ((isReady && hasValidDuration) || status === 'error') {
          if (isLoading) {
          }
          setIsLoading(false);
        } else if (status === 'loading' || status === 'idle' || !hasValidDuration) {
          if (!isLoading) {
          }
          setIsLoading(true);
        }
      } catch (error) {
        // Player was disposed - stop loading and clear interval
        setIsLoading(false);
        if (__DEV__) {
          console.log('[VideoPreviewModal] Player disposed during update');
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [player, isLoading]);

  // Auto-hide controls
  const resetControlsTimeout = useCallback(() => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    setShowControls(true);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  }, [isPlaying]);

  useEffect(() => {
    if (visible) {
      resetControlsTimeout();
    }
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying, visible, resetControlsTimeout]);

  const handleClose = useCallback(() => {
    // Clean up timeout
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }

    // On Android, pause briefly to help the player detach cleanly from the modal VideoView
    // before reattaching to the feed VideoView
    if (Platform.OS === 'android') {
      try {
        if (player && typeof player.pause === 'function') {
          player.pause();
        }
      } catch (error) {
        // Silently ignore - player might already be destroyed
      }
    }

    // Call parent onClose
    onClose();
  }, [player, onClose]);

  const handlePlayPause = useCallback(() => {
    try {
      // Check if player is still valid
      if (!player || typeof player.play !== 'function' || typeof player.pause !== 'function') {
        return;
      }
      
      if (isPlaying) {
        player.pause();
        setIsPlaying(false);
        setShowControls(true);
      } else {
        player.play();
        setIsPlaying(true);
        resetControlsTimeout();
      }
    } catch (error) {
      // Player disposed, close modal
      if (__DEV__) {
        console.log('[VideoPreviewModal] Player disposed during play/pause');
      }
      handleClose();
    }
  }, [isPlaying, player, resetControlsTimeout, handleClose]);

  const handleMuteToggle = useCallback(() => {
    try {
      // Check if player is still valid
      if (!player || typeof player.muted === 'undefined') {
        return;
      }
      
      const newMutedState = !isMuted;
      setIsMuted(newMutedState);
      player.muted = newMutedState;
      
      // Notify parent component about mute state change so it can update global state
      if (onMuteChange) {
        onMuteChange(newMutedState);
      }
      
      resetControlsTimeout();
    } catch (error) {
      // Player disposed
      if (__DEV__) {
        console.log('[VideoPreviewModal] Player disposed during mute toggle');
      }
    }
  }, [isMuted, player, onMuteChange, resetControlsTimeout]);

  const handleSeek = useCallback(
    (value: number) => {
      try {
        // Check if player is still valid
        if (!player || typeof player.currentTime === 'undefined') {
          return;
        }
        
        player.currentTime = value;
        setCurrentTime(value);
      } catch (error) {
        // Player disposed
        if (__DEV__) {
          console.log('[VideoPreviewModal] Player disposed during seek');
        }
      }
    },
    [player]
  );

  const handleVideoPress = useCallback(() => {
    if (showControls) {
      setShowControls(false);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    } else {
      resetControlsTimeout();
    }
  }, [showControls, resetControlsTimeout]);

  const handleSliderStart = useCallback(() => {
    setIsSliderActive(true);
    resetControlsTimeout();
  }, [resetControlsTimeout]);

  const handleSliderEnd = useCallback(() => {
    setIsSliderActive(false);
    resetControlsTimeout();
  }, [resetControlsTimeout]);

  // Animated style for swipe-to-dismiss
  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(translateY.value, [-200, 0, 200], [0, 1, 0]);
    const scale = interpolate(translateY.value, [-200, 0, 200], [0.9, 1, 0.9]);

    return {
      transform: [{ translateY: translateY.value }, { scale }],
      opacity,
    };
  }, [translateY]);

  // Swipe gesture for dismiss
  const gesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetY([-10, 10])
        .failOffsetX([-20, 20])
        .enableTrackpadTwoFingerGesture(false)
        .onUpdate((e) => {
          const isVerticalGesture = Math.abs(e.translationY) > Math.abs(e.translationX);
          if (isVerticalGesture && Math.abs(e.translationX) < 50) {
            translateY.value = e.translationY;
          }
        })
        .onEnd((e) => {
          const isVerticalGesture = Math.abs(e.translationY) > Math.abs(e.translationX);
          if (isVerticalGesture && Math.abs(e.translationY) > 120) {
            dismissing.value = true;
            translateY.value = withTiming(
              e.translationY > 0 ? 1000 : -1000,
              { duration: 150 },
              () => runOnJS(handleClose)()
            );
          } else {
            translateY.value = withTiming(0, { duration: 200 });
          }
        }),
    [handleClose]
  );

  // Calculate video dimensions
  const videoAspectRatio = aspectRatio || 9 / 16;
  const screenAspectRatio = SCREEN_WIDTH / SCREEN_HEIGHT;

  let videoWidth, videoHeight;

  if (videoAspectRatio > screenAspectRatio) {
    videoWidth = SCREEN_WIDTH;
    videoHeight = SCREEN_WIDTH / videoAspectRatio;
  } else {
    videoHeight = SCREEN_HEIGHT;
    videoWidth = SCREEN_HEIGHT * videoAspectRatio;
  }

  if (!visible) return null;
  
  // Don't render if player is invalid/disposed
  if (!player) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={styles.container}>
          <StatusBar hidden />

          {/* Close Button - Fixed to top left of screen */}
          <View
            style={[styles.topControlsContainer, { opacity: showControls ? 1 : 0 }]}
            pointerEvents={showControls ? 'auto' : 'none'}
          >
            <TouchableOpacity style={styles.closeButton} onPress={handleClose} activeOpacity={0.7}>
              <Svg width="24" height="24" viewBox="0 0 24 24">
                <Line x1="18" y1="6" x2="6" y2="18" stroke="white" strokeWidth="2" strokeLinecap="round" />
                <Line x1="6" y1="6" x2="18" y2="18" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </Svg>
            </TouchableOpacity>
          </View>

          {/* Video Container with Swipe Gesture - Centered */}
          <GestureDetector gesture={gesture}>
            <Animated.View style={[styles.videoContainer, { width: videoWidth, height: videoHeight }, animatedStyle]}>
              <VideoView 
                player={player} 
                style={styles.video} 
                nativeControls={false} 
                contentFit="contain"
                allowsPictureInPicture={false}
                surfaceType={Platform.OS === 'android' ? 'textureView' : undefined}
              />

              {/* Tap overlay to toggle controls */}
              <Pressable style={StyleSheet.absoluteFillObject} onPress={handleVideoPress} />

              {/* Loading Indicator - Instagram style */}
              {isLoading && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#FFFFFF" />
                </View>
              )}
            </Animated.View>
          </GestureDetector>

          {/* Bottom Controls - Fixed to bottom of screen */}
          <View
            style={[styles.bottomControlsContainer, { opacity: showControls ? 1 : 0 }]}
            pointerEvents={showControls ? 'auto' : 'none'}
          >
            <View style={styles.bottomControls}>
              {/* Play/Pause Button */}
              <TouchableOpacity style={styles.playPauseButton} onPress={handlePlayPause} activeOpacity={0.7}>
                <Svg width="28" height="28" viewBox="0 0 28 28">
                  {isPlaying ? (
                    <>
                      <Line x1="10" y1="7" x2="10" y2="21" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                      <Line x1="18" y1="7" x2="18" y2="21" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                    </>
                  ) : (
                    <Path d="M10 7 L10 21 L21 14 Z" fill="white" />
                  )}
                </Svg>
              </TouchableOpacity>

              {/* Slider */}
              <View style={styles.sliderContainer}>
                <Slider
                  style={styles.slider}
                  minimumValue={0}
                  maximumValue={duration || 1}
                  value={currentTime}
                  onValueChange={handleSeek}
                  onSlidingStart={handleSliderStart}
                  onSlidingComplete={handleSliderEnd}
                  minimumTrackTintColor="#FFFFFF"
                  maximumTrackTintColor="rgba(255, 255, 255, 0.3)"
                  thumbTintColor="#FFFFFF"
                />
              </View>

              {/* Mute/Unmute Button */}
              <TouchableOpacity style={styles.muteButton} onPress={handleMuteToggle} activeOpacity={0.7}>
                <Svg width="24" height="24" viewBox="0 0 24 24">
                  {isMuted ? (
                    <>
                      <Path d="M11 5L6 9H2v6h4l5 4V5z" fill="white" />
                      <Line x1="23" y1="9" x2="17" y2="15" stroke="white" strokeWidth="2" strokeLinecap="round" />
                      <Line x1="17" y1="9" x2="23" y2="15" stroke="white" strokeWidth="2" strokeLinecap="round" />
                    </>
                  ) : (
                    <>
                      <Path d="M11 5L6 9H2v6h4l5 4V5z" fill="white" />
                      <Path
                        d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"
                        stroke="white"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </>
                  )}
                </Svg>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topControlsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 50,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  videoContainer: {
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 5,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 22,
  },
  bottomControlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 40,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  bottomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 44,
  },
  playPauseButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderContainer: {
    flex: 1,
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  muteButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
