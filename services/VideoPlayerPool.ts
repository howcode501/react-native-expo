/**
 * VideoPlayerPool - Simple One Player Per Video
 * 
 * Each video gets its own dedicated player that persists
 * Players are created on-demand and cached
 * Simple, predictable, no recycling complexity
 */

import { createVideoPlayer } from 'expo-video';

class VideoPlayerPoolManager {
  private static instance: VideoPlayerPoolManager;
  
  // One player per video - simple and predictable
  private videoPlayers: Map<string, any> = new Map(); // videoId -> VideoPlayer
  
  private isInitialized = false;

  private constructor() {
    // Simple initialization
    this.isInitialized = true;
  }

  public static getInstance(): VideoPlayerPoolManager {
    if (!VideoPlayerPoolManager.instance) {
      VideoPlayerPoolManager.instance = new VideoPlayerPoolManager();
    }
    return VideoPlayerPoolManager.instance;
  }

  /**
   * Normalize video URL for comparison
   */
  private normalizeVideoUrl(url: string): string {
    return url.trim().toLowerCase();
  }

  /**
   * Validate player is still usable
   */
  private validatePlayer(player: any): boolean {
    try {
      return player && typeof player.muted !== 'undefined';
    } catch {
      return false;
    }
  }

  /**
   * Get or create a player for a specific video
   */
  public getPlayer(videoId: string, videoUrl: string): any {
    // Check if player already exists for this video
    let player = this.videoPlayers.get(videoId);
    
    if (player && this.validatePlayer(player)) {
      if (__DEV__) {
        console.log(`[VideoPlayerPool] ♻️ Reusing player for ${videoId}`);
      }
      return player;
    }

    // Create new player for this video
    try {
      const normalizedUrl = this.normalizeVideoUrl(videoUrl);
      const contentType = normalizedUrl.includes('.m3u8') ? 'hls' : 'auto';
      
      const videoSource: any = {
        uri: videoUrl,
      };

      if (contentType === 'hls') {
        videoSource.contentType = 'hls';
      }

      if (__DEV__) {
        console.log(`[VideoPlayerPool] 📼 Creating player for ${videoId} (${contentType})`);
      }

      player = createVideoPlayer(videoSource);
      
      if (!player) {
        console.error(`[VideoPlayerPool] ❌ Failed to create player for ${videoId}`);
        return null;
      }

      if (__DEV__) {
        console.log(`[VideoPlayerPool] ✅ Player created with source:`, {
          videoId,
          hasPlayer: !!player,
          status: player.status,
          playing: player.playing,
        });
      }

      // Configure player
      player.loop = true;
      player.muted = true;
      
      // Add creation timestamp for React key uniqueness
      (player as any)._createdAt = Date.now();

      // Cache player
      this.videoPlayers.set(videoId, player);

      if (__DEV__) {
        console.log(`[VideoPlayerPool] ✅ Player created for ${videoId}, total: ${this.videoPlayers.size}`);
      }

      return player;
    } catch (error) {
      console.error(`[VideoPlayerPool] ❌ Error creating player for ${videoId}:`, error);
      return null;
    }
  }

  /**
   * Release player for a video (called on unmount)
   */
  public releasePlayer(videoId: string): void {
    const player = this.videoPlayers.get(videoId);
    
    if (player) {
      try {
        // Pause player
        if (player.playing) {
          player.pause();
        }
        
        if (__DEV__) {
          console.log(`[VideoPlayerPool] 🔓 Released player for ${videoId}`);
        }
        
        // Keep player in cache for quick reuse
        // Only actually release if memory is a concern
      } catch (error) {
        if (__DEV__) {
          console.log(`[VideoPlayerPool] Error releasing player for ${videoId}:`, error);
        }
      }
    }
  }

  /**
   * Detach player (alias for compatibility)
   */
  public detachPlayerFromVideo(videoId: string): void {
    this.releasePlayer(videoId);
  }

  /**
   * Preload video (create player in advance)
   */
  public preloadVideo(videoId: string, videoUrl: string): void {
    // Check if already exists
    if (this.videoPlayers.has(videoId)) {
      return;
    }

    // Defer creation to avoid blocking
    requestAnimationFrame(() => {
      if (this.videoPlayers.has(videoId)) {
        return;
      }

      const player = this.getPlayer(videoId, videoUrl);
      
      if (player) {
        try {
          // Pause preloaded player
          if (player.playing) {
            player.pause();
          }
          
          if (__DEV__) {
            console.log(`[VideoPlayerPool] ⏭️ Preloaded ${videoId}`);
          }
        } catch (error) {
          // Ignore
        }
      }
    });
  }

  /**
   * Activate player (mark as visible/playing)
   */
  public activatePlayer(videoId: string): void {
    // Simple approach - no-op, player is already ready
    if (__DEV__) {
      const player = this.videoPlayers.get(videoId);
      if (player) {
        console.log(`[VideoPlayerPool] 👁️ Activated player for ${videoId}`);
      }
    }
  }

  /**
   * Deactivate player (mark as not visible)
   */
  public deactivatePlayer(videoId: string): void {
    const player = this.videoPlayers.get(videoId);
    
    if (player) {
      try {
        if (player.playing) {
          player.pause();
        }
      } catch (error) {
        // Ignore
      }
    }
  }

  /**
   * Get player ID (just return videoId for key)
   */
  public getPlayerId(videoId: string): string {
    return videoId;
  }

  /**
   * Get player creation timestamp for unique key
   */
  public getPlayerTimestamp(videoId: string): number {
    const player = this.videoPlayers.get(videoId);
    return (player as any)?._createdAt ?? 0;
  }

  /**
   * Get pool statistics
   */
  public getPoolStats() {
    return {
      totalPlayers: this.videoPlayers.size,
      videoIds: Array.from(this.videoPlayers.keys()),
    };
  }

  /**
   * Clean up old players (call periodically to manage memory)
   */
  public cleanupOldPlayers(activeVideoIds: string[]): void {
    const activeSet = new Set(activeVideoIds);
    const toDelete: string[] = [];

    this.videoPlayers.forEach((player, videoId) => {
      // Keep active videos and recently used ones
      if (!activeSet.has(videoId)) {
        toDelete.push(videoId);
      }
    });

    // Only cleanup if we have too many players
    if (this.videoPlayers.size > 20) {
      toDelete.forEach(videoId => {
        const player = this.videoPlayers.get(videoId);
        if (player) {
          try {
            player.release();
          } catch (error) {
            // Ignore
          }
          this.videoPlayers.delete(videoId);
        }
      });

      if (__DEV__ && toDelete.length > 0) {
        console.log(`[VideoPlayerPool] 🗑️ Cleaned up ${toDelete.length} old players, remaining: ${this.videoPlayers.size}`);
      }
    }
  }

  /**
   * Release all players (cleanup on app shutdown)
   */
  public releaseAll(): void {
    if (__DEV__) {
      console.log(`[VideoPlayerPool] 🗑️ Releasing all ${this.videoPlayers.size} players`);
    }

    this.videoPlayers.forEach((player) => {
      try {
        player.release();
      } catch (error) {
        // Ignore
      }
    });

    this.videoPlayers.clear();
  }
}

// Export singleton instance
export const VideoPlayerPool = VideoPlayerPoolManager.getInstance();
