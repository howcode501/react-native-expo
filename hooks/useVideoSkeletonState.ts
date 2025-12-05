// filepath: hooks/useVideoSkeletonState.ts
// State machine + shared values + subscriptions to expo-video player
// Manages video loading states and crossfade animations on UI thread

import { VideoPlayer } from 'expo-video';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import {
  cancelAnimation,
  Easing,
  runOnJS,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

export type VideoState = 'idle' | 'loading' | 'buffering' | 'ready' | 'error';

interface UseVideoSkeletonStateOptions {
  player: VideoPlayer | null;
  onReady?: () => void;
  onError?: (error: Error) => void;
}

interface UseVideoSkeletonStateReturn {
  videoState: VideoState;
  skeletonOpacity: any; // Reanimated.SharedValue<number>
  videoOpacity: any; // Reanimated.SharedValue<number>
  bufferingOverlayOpacity: any; // Reanimated.SharedValue<number>
  aspectRatio: number | undefined;
  error: Error | null;
  retry: () => void;
}

const CROSSFADE_DURATION = 300; // 300ms for crossfade animation
const BUFFERING_DELAY = 300; // Show buffering overlay after 300ms

export const useVideoSkeletonState = ({
  player,
  onReady,
  onError,
}: UseVideoSkeletonStateOptions): UseVideoSkeletonStateReturn => {
  // State machine
  const [videoState, setVideoState] = useState<VideoState>('idle');
  const [aspectRatio, setAspectRatio] = useState<number | undefined>(undefined);
  const [error, setError] = useState<Error | null>(null);

  // Reanimated shared values for animations (UI thread)
  const skeletonOpacity = useSharedValue(1); // Start visible
  const videoOpacity = useSharedValue(0); // Start hidden
  const bufferingOverlayOpacity = useSharedValue(0); // Start hidden

  // Refs to track state and prevent duplicate operations
  const hasTransitionedToReady = useRef(false);
  const lastState = useRef<VideoState>('idle');
  const statusListenerRef = useRef<any>(null);
  const bufferingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Announce state changes for accessibility
  const announceState = useCallback((state: VideoState) => {
    const messages = {
      idle: '',
      loading: 'Video loading',
      buffering: 'Video buffering',
      ready: 'Video ready',
      error: 'Video error',
    };
    
    const message = messages[state];
    if (message) {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, []);

  // Crossfade animation: skeleton -> video
  const triggerCrossfade = useCallback(() => {
    'worklet';
    // Fade out skeleton, fade in video simultaneously
    skeletonOpacity.value = withTiming(0, {
      duration: CROSSFADE_DURATION,
      easing: Easing.out(Easing.cubic),
    });
    
    videoOpacity.value = withTiming(1, {
      duration: CROSSFADE_DURATION,
      easing: Easing.out(Easing.cubic),
    });
  }, [skeletonOpacity, videoOpacity]);

  // Show buffering overlay with delay
  const showBufferingOverlay = useCallback(() => {
    'worklet';
    bufferingOverlayOpacity.value = withDelay(
      BUFFERING_DELAY,
      withTiming(1, {
        duration: 200,
        easing: Easing.out(Easing.ease),
      })
    );
  }, [bufferingOverlayOpacity]);

  // Hide buffering overlay immediately
  const hideBufferingOverlay = useCallback(() => {
    'worklet';
    cancelAnimation(bufferingOverlayOpacity);
    bufferingOverlayOpacity.value = withTiming(0, {
      duration: 150,
      easing: Easing.out(Easing.ease),
    });
  }, [bufferingOverlayOpacity]);

  // Reset all animations to initial state
  const resetAnimations = useCallback(() => {
    'worklet';
    cancelAnimation(skeletonOpacity);
    cancelAnimation(videoOpacity);
    cancelAnimation(bufferingOverlayOpacity);
    
    skeletonOpacity.value = 1;
    videoOpacity.value = 0;
    bufferingOverlayOpacity.value = 0;
  }, [skeletonOpacity, videoOpacity, bufferingOverlayOpacity]);

  // Handle state transitions
  const transitionToState = useCallback(
    (newState: VideoState) => {
      if (lastState.current === newState) return;
      
      lastState.current = newState;
      setVideoState(newState);
      
      // Announce for accessibility
      announceState(newState);

      switch (newState) {
        case 'loading':
          // Keep skeleton visible
          break;

        case 'ready':
          if (!hasTransitionedToReady.current) {
            hasTransitionedToReady.current = true;
            // Trigger crossfade animation
            triggerCrossfade();
            // Notify parent
            if (onReady) {
              onReady();
            }
          }
          break;

        case 'buffering':
          // Only show buffering overlay if we've already shown the video
          if (hasTransitionedToReady.current) {
            showBufferingOverlay();
          }
          break;

        case 'error':
          // Hide buffering overlay, keep skeleton or show error
          hideBufferingOverlay();
          break;

        default:
          break;
      }
    },
    [
      announceState,
      triggerCrossfade,
      showBufferingOverlay,
      hideBufferingOverlay,
      onReady,
    ]
  );

  // Retry function for error recovery
  const retry = useCallback(() => {
    setError(null);
    hasTransitionedToReady.current = false;
    lastState.current = 'idle';
    
    // Reset animations on UI thread
    resetAnimations();
    
    // Transition to loading state
    transitionToState('loading');
    
    // Player will automatically reload if we reset the source
    // This is handled by the parent component
  }, [resetAnimations, transitionToState]);

  // Subscribe to player status updates
  useEffect(() => {
    if (!player) {
      transitionToState('idle');
      return;
    }

    // Reset for new player or recycled player
    hasTransitionedToReady.current = false;
    lastState.current = 'idle';
    
    // Reset animations to show skeleton
    resetAnimations();
    
    // Start in loading state
    transitionToState('loading');
    
    if (__DEV__) {
      try {
        console.log('[useVideoSkeletonState] Setting up player listeners, initial status:', player?.status);
      } catch (error) {
        console.log('[useVideoSkeletonState] Player already disposed, skipping');
        return;
      }
    }

    // Check initial status immediately
    const checkInitialStatus = () => {
      try {
        const status = player?.status;
        if (__DEV__) {
          console.log('[useVideoSkeletonState] Initial status check:', status);
        }
        if (status === 'readyToPlay') {
          // Force transition even if already ready
          if (!hasTransitionedToReady.current) {
            hasTransitionedToReady.current = true;
            if (__DEV__) {
              console.log('[useVideoSkeletonState] \u2705 Initial status is ready, triggering crossfade');
            }
            transitionToState('ready');
          }
        } else if (status === 'loading') {
          transitionToState('loading');
        } else if (status === 'error') {
          const err = new Error('Video playback error');
          setError(err);
          transitionToState('error');
          if (onError) {
            onError(err);
          }
        }
      } catch (error) {
        // Player disposed or invalid, ignore
        if (__DEV__) {
          console.log('[useVideoSkeletonState] Could not check initial player status:', error);
        }
      }
    };

    // Check status after a short delay to allow player to initialize
    const initialCheckTimeout = setTimeout(checkInitialStatus, 100);

    // Listen to player status changes
    // expo-video player.status can be: 'idle', 'loading', 'readyToPlay', 'error'
    const statusListener = player.addListener('statusChange', (payload: any) => {
      try {
        // First check if player is still valid by accessing status
        let currentStatus;
        let hasError = false;
        
        try {
          currentStatus = player?.status;
          hasError = payload?.error || currentStatus === 'error';
        } catch (accessError) {
          // Player disposed, ignore this event completely
          if (__DEV__) {
            console.log('[useVideoSkeletonState] Player disposed during status check, ignoring event');
          }
          return;
        }
        
        if (__DEV__) {
          console.log('[useVideoSkeletonState] Status change:', {
            payloadStatus: payload?.status,
            playerStatus: currentStatus,
            payloadError: payload?.error,
          });
        }
        
        // Handle error state
        if (hasError) {
          const err = new Error(payload.error?.message || 'Video playback error');
          runOnJS(setError)(err);
          runOnJS(transitionToState)('error');
          if (onError) {
            runOnJS(onError)(err);
          }
          return;
        }
        
        if (!currentStatus) {
          // Player disposed, ignore this event
          if (__DEV__) {
            console.log('[useVideoSkeletonState] Player has no status, ignoring');
          }
          return;
        }
        
        // Determine state based on status
        if (currentStatus === 'readyToPlay') {
          // Video is loaded and ready to play (first frame available)
          if (__DEV__) {
            console.log('[useVideoSkeletonState] ✅ Video ready to play');
          }
          runOnJS(transitionToState)('ready');
          
          // Hide buffering overlay if it was showing
          runOnJS(hideBufferingOverlay)();
          
          // Extract aspect ratio from video size if available
          try {
            const videoWidth = (player as any).naturalSize?.width || (player as any).size?.width;
            const videoHeight = (player as any).naturalSize?.height || (player as any).size?.height;
            
            if (videoWidth > 0 && videoHeight > 0) {
              const ratio = videoWidth / videoHeight;
              if (!isNaN(ratio) && ratio > 0) {
                runOnJS(setAspectRatio)(ratio);
              }
            }
          } catch (err) {
            // Ignore aspect ratio errors
          }
        } else if (currentStatus === 'loading') {
          // Still loading
          runOnJS(transitionToState)('loading');
        }
      } catch (error) {
        // Player disposed during status check, ignore
        if (__DEV__) {
          console.log('Player status check error, player may be disposed');
        }
      }
    });

    statusListenerRef.current = statusListener;

    // Cleanup
    return () => {
      clearTimeout(initialCheckTimeout);
      
      try {
        if (statusListenerRef.current) {
          statusListenerRef.current.remove();
          statusListenerRef.current = null;
        }
      } catch (error) {
        // Ignore cleanup errors for disposed players
      }
      
      // Clear any buffering timeouts
      if (bufferingTimeoutRef.current) {
        clearTimeout(bufferingTimeoutRef.current);
        bufferingTimeoutRef.current = null;
      }
    };
  }, [player, transitionToState, onError, hideBufferingOverlay]);

  // Cleanup animations on unmount
  useEffect(() => {
    return () => {
      cancelAnimation(skeletonOpacity);
      cancelAnimation(videoOpacity);
      cancelAnimation(bufferingOverlayOpacity);
    };
  }, [skeletonOpacity, videoOpacity, bufferingOverlayOpacity]);

  return {
    videoState,
    skeletonOpacity,
    videoOpacity,
    bufferingOverlayOpacity,
    aspectRatio,
    error,
    retry,
  };
};
