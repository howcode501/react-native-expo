import { videoCDN } from '@/constants/AppConstants';
import { useFeedVideo } from '@/contexts/FeedVideoContext';
import { VideoPlayerPool } from '@/services/VideoPlayerPool';
import { VisibilitySensor } from '@futurejj/react-native-visibility-sensor';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { VideoPreviewModal } from './VideoPreviewModal';
import { VideoWithSkeleton } from './VideoWithSkeleton';

interface FeedVideoPlayerProps {
  videoUrl: string;
  videoId: string;
  onLayout?: (event: any) => void;
}

// Helper function to transform S3 URL to CloudFront CDN URL
const transformVideoUrl = (url: string): string => {
  const parts = url.split('/media/');
  if (parts.length > 1) {
    return `${videoCDN}${parts[1]}`;
  }
  return url;
};

const FeedVideoPlayerComponent: React.FC<FeedVideoPlayerProps> = ({
  videoUrl,
  videoId,
  onLayout,
}) => {
  const { 
    isGloballyMuted, 
    toggleGlobalMute, 
    setGlobalMute, 
    setActiveVideoId,
    markVideoAsLoaded, 
    isVideoLoaded,
    updateVideoPosition,
    getTopmostVisibleVideo,
    activateVideo,
    deactivateVideo,
  } = useFeedVideo();
  
  // Track screen/tab focus
  const [isFocused, setIsFocused] = useState(true);
  
  // Track visibility from VisibilitySensor (90%+ threshold)
  const [isVisible90Plus, setIsVisible90Plus] = useState(false);
  const [percentVisible, setPercentVisible] = useState(0);
  const yPositionRef = useRef(0);
  const containerRef = useRef<View>(null);
  
  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      
      return () => {
        setIsFocused(false);
        // Deactivate but don't detach (keep assignment for quick return)
        VideoPlayerPool.deactivatePlayer(videoId);
      };
    }, [videoId])
  );
  
  const [aspectRatio, setAspectRatio] = useState<number | undefined>(undefined);
  const [containerDimensions, setContainerDimensions] = useState({ width: 0, height: 0 });
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [isLoading, setIsLoading] = useState(!isVideoLoaded(videoId));
  
  // Player state - now managed by pool
  const [player, setPlayer] = useState<any>(null);
  const playerRef = useRef<any>(null);
  const hasInitializedRef = useRef(false);
  
  // Get or create player from pool - ONLY once per videoId/videoUrl
  useEffect(() => {
    // Skip if already initialized for this video
    if (hasInitializedRef.current) {
      if (__DEV__) {
        console.log(`[FeedVideoPlayer] Already initialized for: ${videoId}`);
      }
      return;
    }
    
    const transformedUrl = transformVideoUrl(videoUrl);
    
    try {
      if (__DEV__) {
        console.log(`[FeedVideoPlayer] Initializing player for: ${videoId}`);
      }
      
      // Get player from pool (will create if doesn't exist)
      const pooledPlayer = VideoPlayerPool.getPlayer(videoId, transformedUrl);
      if (!pooledPlayer) {
        console.error('[FeedVideoPlayer] Failed to get player from pool');
        setIsLoading(false);
        return;
      }
      
      // Validate player has required properties
      if (typeof pooledPlayer.muted === 'undefined') {
        console.error('[FeedVideoPlayer] Invalid player object');
        setIsLoading(false);
        return;
      }
      
      if (__DEV__) {
        console.log(`[FeedVideoPlayer] Got valid player for: ${videoId}, status:`, pooledPlayer.status);
      }
      
      pooledPlayer.muted = isGloballyMuted;
      
      playerRef.current = pooledPlayer;
      setPlayer(pooledPlayer);
      hasInitializedRef.current = true;
      
      if (__DEV__) {
        console.log(`[FeedVideoPlayer] ✅ Player set in state for: ${videoId}`);
      }
    } catch (error) {
      console.error(`[FeedVideoPlayer] ❌ Error getting player from pool:`, error);
      setIsLoading(false);
    }
  }, [videoUrl, videoId, isGloballyMuted]);
  
  // Cleanup on unmount - DETACH player instead of destroying
  useEffect(() => {
    return () => {
      if (__DEV__) {
        console.log(`[FeedVideoPlayer] 🔓 Unmounting: ${videoId}`);
      }
      // Detach player from this video (releases it for recycling)
      VideoPlayerPool.detachPlayerFromVideo(videoId);
      hasInitializedRef.current = false;
    };
  }, [videoId]);

  // Update mute state when global mute changes - do NOT recreate player
  useEffect(() => {
    if (!playerRef.current) return;
    
    try {
      // Directly update player muted state without recreation
      if (typeof playerRef.current.muted !== 'undefined') {
        playerRef.current.muted = isGloballyMuted;
        
        if (__DEV__) {
          console.log(`[VideoPlayer ${videoId}] Mute state updated to:`, isGloballyMuted);
        }
      }
    } catch (error) {
      if (__DEV__) {
        console.log('[VideoPlayer] Player disposed during mute update');
      }
    }
  }, [isGloballyMuted, videoId]); // Removed player from deps to prevent recreation

  // Measure Y position for topmost detection
  useEffect(() => {
    const measurePosition = () => {
      if (containerRef.current) {
        containerRef.current.measureInWindow((x, y) => {
          yPositionRef.current = y;
          updateVideoPosition(videoId, y, isVisible90Plus);
        });
      }
    };

    measurePosition();
    const interval = setInterval(measurePosition, 100);

    return () => clearInterval(interval);
  }, [videoId, isVisible90Plus, updateVideoPosition]);

  // Handle play/pause based on 90%+ visibility, focus, AND being topmost
  useEffect(() => {
    if (!player) return;
    
    const checkAndPlay = () => {
      // Skip if player is not ready
      if (!player || !playerRef.current) return;
      
      try {
        // Check if player is disposed or invalid
        const status = player.status;
        if (status === 'idle' || status === 'loading' || status === 'error') {
          return; // Don't try to control player that's not ready
        }
      } catch (error) {
        // Player disposed, skip this check
        return;
      }
      
      const topmostVideoId = getTopmostVisibleVideo();
      const isTopmost = topmostVideoId === videoId;
      
      // Only play if: 90%+ visible, focused, AND topmost
      const shouldPlay = isVisible90Plus && isFocused && isTopmost;
      
      try {
        const isActuallyPlaying = player?.playing ?? false;
        
        if (shouldPlay && !isActuallyPlaying) {
          player.play();
          setActiveVideoId(videoId);
          VideoPlayerPool.activatePlayer(videoId); // Mark as active in pool
        } else if (!shouldPlay && isActuallyPlaying) {
          player.pause();
          VideoPlayerPool.deactivatePlayer(videoId); // Mark as inactive in pool
        }
      } catch (error) {
        // Silently handle player control errors (player might be disposed)
      }
    };
    
    checkAndPlay();
    const interval = setInterval(checkAndPlay, 100);
    
    return () => clearInterval(interval);
  }, [player, videoId, isVisible90Plus, isFocused, percentVisible, setActiveVideoId, getTopmostVisibleVideo]);

  // Calculate aspect ratio from video dimensions
  useEffect(() => {
    const match = videoUrl.match(/_(\d+)x(\d+)\./);
    if (match) {
      const width = parseInt(match[1]);
      const height = parseInt(match[2]);
      setAspectRatio(width / height);
    }
  }, [videoUrl]);

  // Track video loading state
  useEffect(() => {
    if (!player) return;
    
    let statusSubscription: any = null;
    
    const checkLoadingState = () => {
      try {
        if (!player || typeof player.status === 'undefined') {
          setIsLoading(false);
          return;
        }
        
        const status = player.status;
        
        if (status === 'readyToPlay') {
          setIsLoading(false);
          markVideoAsLoaded(videoId);
        } else if (status === 'loading' && !isVideoLoaded(videoId)) {
          setIsLoading(true);
        } else if (status === 'idle' && !isVideoLoaded(videoId)) {
          setIsLoading(true);
        } else if (status === 'error') {
          setIsLoading(false);
        }
      } catch (error) {
        setIsLoading(false);
      }
    };
    
    // Initial check with delay to allow player to initialize
    setTimeout(checkLoadingState, 100);
    
    try {
      if (player && typeof player.addListener === 'function') {
        statusSubscription = player.addListener('statusChange', (status: any) => {
          checkLoadingState();
        });
      }
    } catch (error) {
      // Player disposed or invalid
    }

    return () => {
      try {
        statusSubscription?.remove();
      } catch (error) {
        // Ignore cleanup errors
      }
    };
  }, [player, videoId, markVideoAsLoaded, isVideoLoaded]);

  const handleVideoTap = () => {
    setShowPreviewModal(true);
  };

  const handleClosePreview = () => {
    setShowPreviewModal(false);
  };

  const handleMuteToggle = () => {
    toggleGlobalMute();
  };

  const handleContainerLayout = (event: any) => {
    const { width, height } = event.nativeEvent.layout;
    setContainerDimensions({ width, height });
    if (onLayout) {
      onLayout(event);
    }
  };

  // Calculate container dimensions based on aspect ratio
  const screenHeight = Dimensions.get('window').height;
  const maxHeight = screenHeight * 0.50;
  const availableWidth = containerDimensions.width || Dimensions.get('window').width;
  const videoAspectRatio = aspectRatio || (9 / 16);
  
  let videoWidth = availableWidth;
  let videoHeight = availableWidth / videoAspectRatio;
  
  if (videoHeight > maxHeight) {
    videoHeight = maxHeight;
    videoWidth = maxHeight * videoAspectRatio;
    
    if (videoWidth > availableWidth) {
      const scale = availableWidth / videoWidth;
      videoWidth = availableWidth;
      videoHeight = videoHeight * scale;
    }
  }

  // Callback for VisibilitySensor percent change
  const handlePercentChange = useCallback((percent: number) => {
    setPercentVisible(percent);
    const is90Plus = percent >= 90;
    
    if (__DEV__ && isVisible90Plus !== is90Plus) {
      console.log(`[VideoPlayer ${videoId}] Visibility: ${percent}% (90%+: ${is90Plus})`);
    }
    
    setIsVisible90Plus(is90Plus);
  }, [videoId, isVisible90Plus]);

  // Required onChange callback (can be simple since we use onPercentChange)
  const handleVisibilityChange = useCallback((visible: boolean) => {
    // Primary logic is in handlePercentChange
  }, []);

  // Don't render until player is created
  if (!player) {
    return (
      <View style={styles.container} onLayout={handleContainerLayout}>
        <View style={[styles.videoContainer, { height: videoHeight, width: videoWidth }]}>
          <View style={[styles.video, { backgroundColor: '#000' }]} />
        </View>
      </View>
    );
  }

  return (
    <VisibilitySensor
      onChange={handleVisibilityChange}
      onPercentChange={handlePercentChange}
      threshold={{ top: 0, bottom: 0 }}
      style={styles.container}
      onLayout={handleContainerLayout}
    >
      <View ref={containerRef} style={{ width: '100%' }}>
      <View style={[styles.videoContainer, { height: videoHeight, width: videoWidth }]}>
        {(Platform.OS !== 'android' || !showPreviewModal) && (
          <VideoWithSkeleton
            player={player}
            source={{ uri: transformVideoUrl(videoUrl) }}
            isVisible={isVisible90Plus}
            videoId={videoId}
            aspectRatio={aspectRatio}
            borderRadius={10}
            resizeMode="cover"
            loop={true}
            autoPlay={false}
            onReady={() => {
              setIsLoading(false);
              markVideoAsLoaded(videoId);
            }}
            onError={(error) => {
              console.error('[FeedVideoPlayer] Video error:', error);
              setIsLoading(false);
            }}
            onRetry={() => {
              // Use pool retry mechanism
              setIsLoading(true);
              const retried = VideoPlayerPool.retryVideo(videoId);
              if (!retried) {
                console.warn('[FeedVideoPlayer] Retry failed or max attempts reached');
                setIsLoading(false);
              }
            }}
            style={styles.video}
          />
        )}

        <TouchableOpacity
          style={styles.tapOverlay}
          onPress={handleVideoTap}
          activeOpacity={1}
        />

        <TouchableOpacity
          style={styles.muteButton}
          onPress={handleMuteToggle}
          activeOpacity={0.7}
        >
          <Svg width="20" height="20" viewBox="0 0 24 24">
            {isGloballyMuted ? (
              <>
                <Path d="M11 5L6 9H2v6h4l5 4V5z" fill="white" />
                <Path d="M23 9l-6 6M17 9l6 6" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </>
            ) : (
              <>
                <Path d="M11 5L6 9H2v6h4l5 4V5z" fill="white" />
                <Path d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" stroke="white" strokeWidth="2" strokeLinecap="round" />
              </>
            )}
          </Svg>
        </TouchableOpacity>
      </View>

      <VideoPreviewModal
        visible={showPreviewModal}
        player={player}
        videoUrl={videoUrl}
        onClose={handleClosePreview}
        onMuteChange={setGlobalMute}
      />
      </View>
    </VisibilitySensor>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 10,
    alignItems: 'flex-start',
  },
  videoContainer: {
    position: 'relative',
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  video: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  tapOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  muteButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 8,
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

// Memoize the component with custom comparison
export const FeedVideoPlayer = React.memo(
  FeedVideoPlayerComponent,
  (prevProps, nextProps) => {
    return (
      prevProps.videoUrl === nextProps.videoUrl &&
      prevProps.videoId === nextProps.videoId
    );
  }
);
