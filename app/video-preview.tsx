import { useColorScheme } from '@/hooks/useColorScheme';
import Slider from '@react-native-community/slider';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  Pressable,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Line, Path } from 'react-native-svg';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function VideoPreview() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const colorScheme = useColorScheme() ?? 'dark';

  const videoUrl = params.videoUrl as string;
  const startTime = params.startTime ? parseFloat(params.startTime as string) : 0;

  const [showControls, setShowControls] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<number | undefined>(undefined);
  const [isSliderActive, setIsSliderActive] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef(true);

  // Gesture animation values
  const translateY = useSharedValue(0);
  const dismissing = useSharedValue(false);

  // Calculate aspect ratio from URL
  useEffect(() => {
    const match = videoUrl?.match(/_(\d+)x(\d+)\./);
    if (match) {
      const width = parseInt(match[1]);
      const height = parseInt(match[2]);
      setAspectRatio(width / height);
    }
  }, [videoUrl]);

  const player = useVideoPlayer(videoUrl, (player) => {
    player.loop = false;
    player.muted = isMuted;
    player.currentTime = startTime;
  });

  // Play video on mount and cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    
    // Start playing with a slight delay to ensure player is ready
    const playTimer = setTimeout(() => {
      try {
        if (isMountedRef.current && player && typeof player.play === 'function') {
          player.play();
          setIsPlaying(true);
        }
      } catch (error) {
        // Silently ignore
      }
    }, 100);
    
    return () => {
      // Mark as unmounted first
      isMountedRef.current = false;
      
      // Clear play timer
      clearTimeout(playTimer);
      
      // Clean up timeout
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      
      // Try to pause player safely
      try {
        if (player && typeof player.pause === 'function') {
          player.pause();
        }
      } catch (error) {
        // Silently ignore - player might already be destroyed
      }
    };
  }, []);

  // Update time and loading state
  useEffect(() => {
    const interval = setInterval(() => {
      if (player) {
        setCurrentTime(player.currentTime);
        if (!duration && player.duration) {
          setDuration(player.duration);
        }
        
        // Check if video is loading/buffering
        // Video is considered loaded when it has duration and is ready to play
        const hasValidDuration = player.duration && player.duration > 0;
        const isReady = player.status === 'readyToPlay';
        
        if ((isReady && hasValidDuration) || player.status === 'error') {
          setIsLoading(false);
        } else if (player.status === 'loading' || player.status === 'idle' || !hasValidDuration) {
          setIsLoading(true);
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [player, duration]);

  // Auto-hide controls
  const resetControlsTimeout = () => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    setShowControls(true);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  };

  useEffect(() => {
    resetControlsTimeout();
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying]);

  const handleClose = useCallback(() => {
    // Clean up timeout
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    
    // Try to pause player safely
    try {
      if (player && typeof player.pause === 'function') {
        player.pause();
      }
    } catch (error) {
      // Silently ignore - player might already be destroyed
    }
    
    // Navigate back immediately
    router.back();
  }, [player, router]);

  const handlePlayPause = () => {
    if (isPlaying) {
      player.pause();
      setIsPlaying(false);
      setShowControls(true);
    } else {
      player.play();
      setIsPlaying(true);
      resetControlsTimeout();
    }
  };

  const handleMuteToggle = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    player.muted = newMutedState;
    resetControlsTimeout();
  };

  const handleSeek = (value: number) => {
    player.currentTime = value;
    setCurrentTime(value);
  };

  const handleVideoPress = () => {
    if (showControls) {
      setShowControls(false);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    } else {
      resetControlsTimeout();
    }
  };

  const handleSliderStart = () => {
    setIsSliderActive(true);
    resetControlsTimeout();
  };

  const handleSliderEnd = () => {
    setIsSliderActive(false);
    resetControlsTimeout();
  };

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
    // Video is wider than screen
    videoWidth = SCREEN_WIDTH;
    videoHeight = SCREEN_WIDTH / videoAspectRatio;
  } else {
    // Video is taller than screen
    videoHeight = SCREEN_HEIGHT;
    videoWidth = SCREEN_HEIGHT * videoAspectRatio;
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: false,
          animation: 'none',
          presentation: 'transparentModal',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      />
      <Modal
        visible={true}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
        statusBarTranslucent
      >
        <View style={styles.container}>
          <StatusBar hidden />
          
          {/* Background Pressable - tap outside to close */}
          <Pressable 
            style={StyleSheet.absoluteFillObject} 
            onPress={handleClose}
          />
          
          {/* Close Button - Fixed to top left of screen */}
        <View 
          style={[
            styles.topControlsContainer, 
            { opacity: showControls ? 1 : 0 }
          ]} 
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
              contentFit="cover"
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
          style={[
            styles.bottomControlsContainer,
            { opacity: showControls ? 1 : 0 }
          ]}
          pointerEvents={showControls ? 'auto' : 'none'}
        >
          <View style={[styles.bottomControls, { height: isSliderActive ? 60 : 40 }]}>
            {/* Play/Pause Button */}
            <TouchableOpacity style={styles.playPauseButton} onPress={handlePlayPause} activeOpacity={0.7}>
              <Svg width="28" height="28" viewBox="0 0 28 28">
                {isPlaying ? (
                  // Pause icon
                  <>
                    <Line x1="10" y1="7" x2="10" y2="21" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                    <Line x1="18" y1="7" x2="18" y2="21" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                  </>
                ) : (
                  // Play icon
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
                  // Muted icon
                  <>
                    <Path d="M11 5L6 9H2v6h4l5 4V5z" fill="white" />
                    <Line x1="23" y1="9" x2="17" y2="15" stroke="white" strokeWidth="2" strokeLinecap="round" />
                    <Line x1="17" y1="9" x2="23" y2="15" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  </>
                ) : (
                  // Unmuted icon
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
    </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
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
