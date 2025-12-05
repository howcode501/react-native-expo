import { VideoPlayerPool } from '@/services/VideoPlayerPool';
import React, { createContext, useContext, useRef, useState } from 'react';

interface VideoPosition {
  videoId: string;
  yPosition: number;
  isVisible90Plus: boolean; // 90%+ visible
}

interface FeedVideoContextType {
  activeVideoId: string | null;
  setActiveVideoId: (id: string | null) => void;
  isGloballyMuted: boolean;
  toggleGlobalMute: () => void;
  setGlobalMute: (isMuted: boolean) => void;
  loadedVideosRef: React.MutableRefObject<Set<string>>;
  videoPositionsRef: React.MutableRefObject<Map<string, VideoPosition>>;
  markVideoAsLoaded: (videoId: string) => void;
  isVideoLoaded: (videoId: string) => boolean;
  updateVideoPosition: (videoId: string, yPosition: number, isVisible90Plus: boolean) => void;
  getTopmostVisibleVideo: () => string | null;
  // New pool-based methods
  preloadVideos: (videoIds: Array<{videoId: string, videoUrl: string}>) => void;
  activateVideo: (videoId: string) => void;
  deactivateVideo: (videoId: string) => void;
}

const FeedVideoContext = createContext<FeedVideoContextType | undefined>(undefined);

export const FeedVideoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [isGloballyMuted, setIsGloballyMuted] = useState(true);
  const loadedVideosRef = useRef<Set<string>>(new Set());
  const videoPositionsRef = useRef<Map<string, VideoPosition>>(new Map());

  const toggleGlobalMute = () => {
    setIsGloballyMuted(prev => !prev);
  };

  const setGlobalMute = (isMuted: boolean) => {
    setIsGloballyMuted(isMuted);
  };

  const markVideoAsLoaded = (videoId: string) => {
    loadedVideosRef.current.add(videoId);
  };

  const isVideoLoaded = (videoId: string): boolean => {
    return loadedVideosRef.current.has(videoId);
  };

  const updateVideoPosition = (videoId: string, yPosition: number, isVisible90Plus: boolean) => {
    videoPositionsRef.current.set(videoId, { videoId, yPosition, isVisible90Plus });
  };

  const getTopmostVisibleVideo = (): string | null => {
    let topmostVideoId: string | null = null;
    let smallestY = Infinity;
    
    videoPositionsRef.current.forEach((position) => {
      if (position.isVisible90Plus && position.yPosition < smallestY) {
        smallestY = position.yPosition;
        topmostVideoId = position.videoId;
      }
    });
    
    return topmostVideoId;
  };

  // New: Preload multiple videos ahead of time
  const preloadVideos = (videoIds: Array<{videoId: string, videoUrl: string}>) => {
    videoIds.forEach(({ videoId, videoUrl }) => {
      VideoPlayerPool.preloadVideo(videoId, videoUrl);
    });
  };

  // New: Mark video as active (visible in viewport)
  const activateVideo = (videoId: string) => {
    VideoPlayerPool.activatePlayer(videoId);
  };

  // New: Mark video as inactive (off viewport)
  const deactivateVideo = (videoId: string) => {
    VideoPlayerPool.deactivatePlayer(videoId);
  };

  return (
    <FeedVideoContext.Provider
      value={{
        activeVideoId,
        setActiveVideoId,
        isGloballyMuted,
        toggleGlobalMute,
        setGlobalMute,
        loadedVideosRef,
        videoPositionsRef,
        markVideoAsLoaded,
        isVideoLoaded,
        updateVideoPosition,
        getTopmostVisibleVideo,
        preloadVideos,
        activateVideo,
        deactivateVideo,
      }}
    >
      {children}
    </FeedVideoContext.Provider>
  );
};

export const useFeedVideo = () => {
  const context = useContext(FeedVideoContext);
  if (!context) {
    throw new Error('useFeedVideo must be used within FeedVideoProvider');
  }
  return context;
};
