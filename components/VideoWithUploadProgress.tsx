import RemoveMediaIcon from '@/assets/svg/remove-media-icon';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useVideoPlayer, VideoView } from 'expo-video';
import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { UploadProgressCircle } from './UploadProgressCircle';

interface VideoWithUploadProgressProps {
  uri: string;
  uploadProgress: number; // 0-100
  isUploading: boolean;
  isProcessing?: boolean;
  hasError?: boolean;
  onRemove?: () => void;
  onCancelUpload?: () => void;
  onRetryUpload?: () => void;
  onPress?: () => void;
  maxHeight?: number;
  fullWidth?: boolean;
  aspectRatio?: number; // width / height
  style?: any;
}

export const VideoWithUploadProgress: React.FC<VideoWithUploadProgressProps> = ({
  uri,
  uploadProgress,
  isUploading,
  isProcessing = false,
  hasError = false,
  onRemove,
  onCancelUpload,
  onRetryUpload,
  onPress,
  maxHeight = 200,
  fullWidth = false,
  aspectRatio,
  style,
}) => {
  const colorScheme = useColorScheme() ?? 'dark';
  const [isPlaying, setIsPlaying] = useState(false);
  const wasUploadingRef = useRef(isUploading);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'processing' | 'error' | 'done'>('idle');
  
  const player = useVideoPlayer(uri, (player) => {
    player.loop = true;
    player.muted = false;
  });

  // Update upload status based on props
  useEffect(() => {
    if (hasError) {
      setUploadStatus('error');
    } else if (isUploading) {
      setUploadStatus('uploading');
    } else if (isProcessing) {
      setUploadStatus('processing');
    } else if (wasUploadingRef.current && !isUploading && !isProcessing) {
      // Upload just completed
      setUploadStatus('done');
    } else {
      setUploadStatus('idle');
    }
  }, [isUploading, isProcessing, hasError]);

  // Auto-play video after upload completes
  useEffect(() => {
    if (wasUploadingRef.current && !isUploading && !isProcessing) {
      // Upload just completed, auto-play the video
      player.play();
      setIsPlaying(true);
    }
    wasUploadingRef.current = isUploading || isProcessing;
  }, [isUploading, isProcessing, player]);

  const handlePlayPause = () => {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Calculate container height based on aspect ratio
  // For full width video, calculate height to maintain aspect ratio without black bars
  let containerHeight = maxHeight;
  if (aspectRatio && fullWidth) {
    const screenWidth = Dimensions.get('window').width;
    const containerWidth = screenWidth - 32; // minus paddingHorizontal from parent
    const calculatedHeight = containerWidth / aspectRatio;
    containerHeight = Math.min(calculatedHeight, maxHeight);
  }

  return (
    <View style={[styles.container, fullWidth && styles.fullWidthContainer, style]}>
      <View style={[
        styles.videoContainer, 
        fullWidth && styles.fullWidthVideoContainer, 
        { height: containerHeight }
      ]}>
        <VideoView
          player={player}
          style={styles.video}
          nativeControls={false}
          contentFit="contain"
          surfaceType={Platform.OS === 'android' ? 'textureView' : undefined}
        />
        
        {/* Play/Pause button overlay - hide during upload/processing */}
        {!isUploading && !isProcessing && uploadStatus === 'idle' && (
          <TouchableOpacity
            style={styles.playOverlay}
            onPress={handlePlayPause}
            activeOpacity={0.8}
          >
            <View style={styles.playButton}>
              <Svg width="50" height="50" viewBox="0 0 50 50">
                <Circle
                  cx="25"
                  cy="25"
                  r="23"
                  fill="rgba(0, 0, 0, 0.6)"
                  stroke={Colors[colorScheme].textColor}
                  strokeWidth="2"
                />
                {isPlaying ? (
                  // Pause icon
                  <>
                    <Rect x="18" y="16" width="4" height="18" fill={Colors[colorScheme].textColor} />
                    <Rect x="28" y="16" width="4" height="18" fill={Colors[colorScheme].textColor} />
                  </>
                ) : (
                  // Play icon
                  <Path
                    d="M20 15 L20 35 L35 25 Z"
                    fill={Colors[colorScheme].textColor}
                  />
                )}
              </Svg>
            </View>
          </TouchableOpacity>
        )}

        {/* New Telegram-style Upload progress overlay */}
        {uploadStatus !== 'idle' && (
          <View style={styles.uploadOverlay}>
            <UploadProgressCircle
              progress={uploadProgress}
              status={uploadStatus}
              onCancel={onCancelUpload || (() => {})}
              onRetry={onRetryUpload}
              size={96}
              strokeWidth={6}
            />
          </View>
        )}
      </View>

      {/* Remove button - positioned like images */}
      {onRemove && (
        <TouchableOpacity
          style={[styles.removeButton, { backgroundColor: Colors[colorScheme].backgroundColor }]}
          onPress={onRemove}
          disabled={isUploading}
        >
          <RemoveMediaIcon color={Colors[colorScheme].textColor} width={16} height={16} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginRight: 6,
  },
  fullWidthContainer: {
    width: '100%',
    marginRight: 0,
  },
  videoContainer: {
    width: 200,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  fullWidthVideoContainer: {
    width: '100%',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButton: {
    position: 'absolute',
    top: -12,
    right: -12,
    borderRadius: 10,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
});
