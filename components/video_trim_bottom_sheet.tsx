import { useColorScheme } from '@/hooks/useColorScheme';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Platform } from 'react-native';
import NativeVideoTrim, { showEditor, type Spec } from 'react-native-video-trim';

export interface VideoTrimBottomSheetRef {
  open: (videoUri: string, duration: number) => void;
  close: () => void;
}

interface VideoTrimBottomSheetProps {
  onTrimComplete: (trimmedUri: string, startTime: number, endTime: number) => void;
  onCancel: () => void;
}

// Helper function to normalize video URI
const normalizeVideoUri = (uri: string): string => {
  let normalizedUri = uri.replace(/^file:\/\//, '');
  if (Platform.OS === 'ios') {
    return `file://${normalizedUri}`;
  }
  if (Platform.OS === 'android') {
    if (uri.startsWith('content://')) {
      return uri;
    }
    return `file://${normalizedUri}`;
  }
  return uri;
};

const VideoTrimBottomSheet = forwardRef<VideoTrimBottomSheetRef, VideoTrimBottomSheetProps>(
  ({ onTrimComplete, onCancel }, ref) => {
    const colorScheme = useColorScheme() ?? 'dark';
    const listenerRef = useRef<any>(null);

    useEffect(() => {
      
      // Set up event listener for New Architecture
      listenerRef.current = (NativeVideoTrim as Spec).onFinishTrimming(
        ({ outputPath, startTime, endTime, duration }) => {
          // Convert milliseconds to seconds for consistency
          onTrimComplete(
            outputPath,
            startTime / 1000,
            endTime / 1000
          );
        }
      );
      

      return () => {
        if (listenerRef.current) {
          listenerRef.current.remove();
        }
      };
    }, [onTrimComplete, onCancel]);

    useImperativeHandle(ref, () => ({
      open: (uri: string, duration: number) => {
        
        // Normalize the URI for the native module
        const normalizedUri = normalizeVideoUri(uri);
        
        // Open the native video trimmer UI
        // This shows a full-screen native interface with frame thumbnails
        try {
          // Calculate better min/max durations for smoother handle dragging
          const durationMs = duration * 1000;
          const maxDurationMs = Math.min(durationMs, 120000); // Max 2 minutes
          
          // Set minDuration to at least 1 second or 5% of video duration
          // This makes handles easier to drag
          const minDurationMs = Math.max(1000, Math.min(durationMs * 0.05, 5000));
          
          
          showEditor(normalizedUri, {
            // Duration limits (in milliseconds)
            maxDuration: maxDurationMs,
            // minDuration: minDurationMs,
            
            // UI Customization
            headerText: 'Trim Video',
            headerTextSize: 18,
            cancelButtonText: 'Cancel',
            saveButtonText: 'Done',
            trimmingText: 'Trimming video...',
            
            // Behavior settings - CRITICAL for handle dragging
            autoplay: false,
            enableHapticFeedback: false, // Try disabling haptics
            closeWhenFinish: true,
            enableCancelDialog: false,
            enableCancelTrimming: false, // Disable to avoid conflicts
            enableSaveDialog: false,
            
            // Full screen for better touch area
            fullScreenModalIOS: true,
            
            // Disable zoom - it might be interfering
            zoomOnWaitingDuration: 0,
            
            // Don't save to photo library
            saveToPhoto: false,
            removeAfterSavedToPhoto: false,
            
            // Alert on errors
            alertOnFailToLoad: true,
            alertOnFailTitle: 'Error',
            alertOnFailMessage: 'Unable to load video. Please try again.',
            alertOnFailCloseText: 'OK',
          });
        } catch (error) {
        }
      },
      
      close: () => {
        // The native editor handles its own closing
        // We can't programmatically close it from JS
      },
    }));

    // This component doesn't render anything
    // The native showEditor() function handles the UI
    return null;
  }
);

export default VideoTrimBottomSheet;
