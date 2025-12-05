import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useVideoSkeletonState } from '@/hooks/useVideoSkeletonState';
import { VideoPlayerPool } from '@/services/VideoPlayerPool';
import { VideoView } from 'expo-video';
import React, { forwardRef, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  LayoutChangeEvent,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { Shimmer } from './Shimmer';

export interface VideoWithSkeletonProps {
  source: string | { uri: string } | number; // expo-video compatible source
  thumbnailUrl?: string; // Optional thumbnail to show under shimmer
  aspectRatio?: number; // Fallback when not derivable from video
  paused?: boolean;
  onReady?: () => void;
  onError?: (e: Error) => void;
  showDuration?: boolean;
  resizeMode?: 'cover' | 'contain'; // VideoView contentFit
  loop?: boolean;
  muted?: boolean;
  autoPlay?: boolean;
  borderRadius?: number;
  testID?: string;
  style?: any;
  // Pass player directly (for FeedVideoPlayer integration)
  player?: any;
  // Video player control
  isVisible?: boolean; // Control if video should be playing
  videoId?: string; // Unique identifier for debugging
  onRetry?: () => void; // Callback for retry button
}

const AnimatedVideoView = Animated.createAnimatedComponent(VideoView);

export const VideoWithSkeleton = forwardRef<any, VideoWithSkeletonProps>(
  (
    {
      source,
      thumbnailUrl,
      aspectRatio: propAspectRatio,
      paused = false,
      onReady,
      onError,
      showDuration = false,
      resizeMode = 'cover',
      loop = true,
      muted = true,
      autoPlay = true,
      borderRadius = 12,
      testID,
      style,
      player: externalPlayer,
      isVisible = true,
      videoId,
      onRetry,
    },
    ref
  ) => {
    const colorScheme = useColorScheme() ?? 'dark';
    const [containerDimensions, setContainerDimensions] = useState({ width: 0, height: 0 });
    const [thumbnailLoaded, setThumbnailLoaded] = useState(false);

    // Create player if not provided externally
    const [internalPlayer] = useState(() => {
      if (externalPlayer) return null;
      
      const { createVideoPlayer } = require('expo-video');
      const videoSource = typeof source === 'string' ? { uri: source } : source;
      const newPlayer = createVideoPlayer(videoSource);
      newPlayer.loop = loop;
      newPlayer.muted = muted;
      return newPlayer;
    });

    const player = externalPlayer || internalPlayer;

    if (__DEV__ && externalPlayer && videoId) {
      console.log(`[VideoWithSkeleton ${videoId}] Player status:`, {
        hasPlayer: !!player,
        status: player?.status,
        playing: player?.playing,
      });
    }

    // Use state hook to manage video states and animations
    const {
      videoState,
      skeletonOpacity,
      videoOpacity,
      bufferingOverlayOpacity,
      aspectRatio: detectedAspectRatio,
      error,
      retry,
    } = useVideoSkeletonState({
      player,
      onReady,
      onError,
    });

    // Use detected aspect ratio or fallback to prop
    const finalAspectRatio = detectedAspectRatio || propAspectRatio || 16 / 9;

    // Calculate container height from aspect ratio to prevent layout shift
    const containerHeight = useMemo(() => {
      if (containerDimensions.width > 0) {
        return containerDimensions.width / finalAspectRatio;
      }
      // Default fallback
      const screenWidth = Dimensions.get('window').width;
      return screenWidth / finalAspectRatio;
    }, [containerDimensions.width, finalAspectRatio]);

    // Handle container layout
    const handleLayout = (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      if (width > 0 && height > 0) {
        setContainerDimensions({ width, height });
      }
    };

    // Cleanup internal player on unmount
    useEffect(() => {
      return () => {
        if (internalPlayer) {
          try {
            internalPlayer.release();
          } catch (err) {
            console.warn('[VideoWithSkeleton] Error releasing player:', err);
          }
        }
      };
    }, [internalPlayer]);

    // Control playback based on visibility and paused prop
    // CRITICAL: Only control playback if using internal player
    // If external player is provided, let the parent component handle playback
    useEffect(() => {
      if (!player) return;
      
      // If using external player, don't interfere with playback control
      // The parent component (FeedVideoPlayer) handles it
      if (externalPlayer) {
        return;
      }

      // Only control playback for internal player
      if (!isVisible || paused) {
        player.pause();
      } else if (isVisible && !paused && videoState === 'ready') {
        player.play();
      }
    }, [player, isVisible, paused, videoState, externalPlayer]);

    // Handle retry logic - use either pool retry or internal retry
    const handleRetry = () => {
      if (onRetry) {
        onRetry(); // Use external retry callback if provided
      } else if (videoId) {
        // Try pool-based retry first
        const retried = VideoPlayerPool.retryVideo(videoId);
        if (!retried) {
          // Fallback to internal retry
          retry();
        }
      } else {
        // Fallback to internal retry
        retry();
      }
    };

    // Animated styles for crossfade
    const skeletonAnimatedStyle = useAnimatedStyle(() => {
      return {
        opacity: skeletonOpacity.value,
      };
    });

    const videoAnimatedStyle = useAnimatedStyle(() => {
      return {
        opacity: videoOpacity.value,
      };
    });

    const bufferingOverlayAnimatedStyle = useAnimatedStyle(() => {
      return {
        opacity: bufferingOverlayOpacity.value,
      };
    });

    return (
      <View
        style={[
          styles.container,
          {
            height: containerHeight,
            borderRadius,
          },
          style,
        ]}
        onLayout={handleLayout}
        testID={testID}
        accessible
        accessibilityLabel={
          videoState === 'error'
            ? 'Video failed to load'
            : videoState === 'loading'
            ? 'Video loading'
            : 'Video player'
        }
      >
        {/* Skeleton Layer (with shimmer and optional thumbnail) */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { borderRadius },
            skeletonAnimatedStyle,
          ]}
          pointerEvents="none"
        >
          {/* Optional thumbnail background */}
          {thumbnailUrl && (
            <Image
              source={{ uri: thumbnailUrl }}
              style={[
                StyleSheet.absoluteFill,
                { borderRadius },
              ]}
              resizeMode="cover"
              onLoad={() => setThumbnailLoaded(true)}
              blurRadius={Platform.OS === 'ios' ? 10 : 5}
            />
          )}

          {/* Shimmer overlay */}
          {videoState === 'loading' && containerDimensions.width > 0 && (
            <Shimmer
              width={containerDimensions.width}
              height={containerHeight}
              borderRadius={borderRadius}
              isActive={videoState === 'loading'}
            />
          )}
        </Animated.View>

        {/* Video Layer */}
        {player ? (
          <AnimatedVideoView
            key={videoId || 'video'} // One player per video, stable key
            ref={ref}
            player={player}
            style={[
              StyleSheet.absoluteFill,
              { borderRadius },
              videoAnimatedStyle,
            ]}
            contentFit={resizeMode}
            nativeControls={false}
            allowsPictureInPicture={false}
            surfaceType={Platform.OS === 'android' ? 'textureView' : undefined}
          />
        ) : (
          /* Show loading state when player is null */
          <View style={[
            StyleSheet.absoluteFill,
            { borderRadius, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }
          ]}>
            <ActivityIndicator size="large" color="#fff" />
          </View>
        )}

        {/* Buffering Overlay (only shows after video is ready and buffering persists >300ms) */}
        {videoState === 'buffering' && (
          <Animated.View
            style={[
              styles.bufferingOverlay,
              { borderRadius },
              bufferingOverlayAnimatedStyle,
            ]}
            pointerEvents="none"
          >
            <ActivityIndicator
              size="large"
              color={Colors[colorScheme].textColor}
            />
          </Animated.View>
        )}

        {/* Error State */}
        {videoState === 'error' && (
          <View
            style={[
              styles.errorOverlay,
              {
                backgroundColor: Colors[colorScheme].backgroundColor,
                borderRadius,
              },
            ]}
          >
            <Text
              style={[
                styles.errorText,
                { color: Colors[colorScheme].redColor },
              ]}
            >
              Connection Issue
            </Text>
            <Text
              style={[
                styles.errorSubtext,
                { color: Colors[colorScheme].textColor },
              ]}
            >
              Unable to load video
            </Text>
            <TouchableOpacity
              style={[
                styles.retryButton,
                {
                  backgroundColor: Colors[colorScheme].redColor,
                },
              ]}
              onPress={handleRetry}
              accessibilityRole="button"
              accessibilityLabel="Retry loading video"
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
            {error && __DEV__ && (
              <Text
                style={[
                  styles.errorDetails,
                  { color: Colors[colorScheme].textColor },
                ]}
              >
                {error.message}
              </Text>
            )}
          </View>
        )}
      </View>
    );
  }
);

VideoWithSkeleton.displayName = 'VideoWithSkeleton';

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  bufferingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  errorDetails: {
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
    opacity: 0.7,
  },
});
