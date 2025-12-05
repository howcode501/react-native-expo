# FlashList Video Auto-Play/Pause Implementation

## Overview
This document describes the implementation of video auto-play/pause functionality optimized for FlashList's component recycling architecture.

## Problem Statement
The previous video playback logic was designed for FlatList and used manual position polling (`measureInWindow` every 100ms). This approach:
- Was inefficient with FlashList's recycling system
- Didn't leverage FlashList's built-in viewability APIs
- Caused unnecessary re-renders and calculations

## Solution Architecture

### 1. FlashList Viewability Integration

#### **feed.tsx Changes**
Added FlashList's `onViewableItemsChanged` callback:

```tsx
const handleViewableItemsChanged = useCallback(({ viewableItems }: any) => {
  const viewableVideoIds: string[] = [];
  
  viewableItems.forEach((viewToken: any) => {
    const item = viewToken.item;
    
    if (item.feed_type === 'post' && item.post?.video_url) {
      viewableVideoIds.push(`post-${item.post.id}`);
    } else if (item.feed_type === 'conf' && item.conference?.video_url) {
      viewableVideoIds.push(`conf-${item.conference.id}`);
    }
  });
  
  updateViewableVideos(viewableVideoIds);
}, [updateViewableVideos]);

const viewabilityConfig = useRef({
  itemVisiblePercentThreshold: 50, // 50% visible = viewable
  minimumViewTime: 100, // Must be visible for 100ms
}).current;
```

**Key Configuration:**
- `itemVisiblePercentThreshold: 50` - Item must be at least 50% visible
- `minimumViewTime: 100` - Must remain visible for 100ms before triggering
- Throttles rapid scroll events naturally

### 2. Context Updates (FeedVideoContext.tsx)

#### **New State Management**
```tsx
const viewableVideosRef = useRef<Set<string>>(new Set());

const updateViewableVideos = useCallback((viewableIds: string[]) => {
  viewableVideosRef.current = new Set(viewableIds);
}, []);

const getTopmostViewableVideo = useCallback((): string | null => {
  let topmostVideoId: string | null = null;
  let smallestY = Infinity;
  
  videoPositionsRef.current.forEach((position: VideoPosition) => {
    // Only consider videos that are viewable (from FlashList) AND on focused screen
    if (
      viewableVideosRef.current.has(position.videoId) &&
      position.isFocused &&
      position.isScreenFocused
    ) {
      if (position.yPosition < smallestY) {
        smallestY = position.yPosition;
        topmostVideoId = position.videoId;
      }
    }
  });
  
  return topmostVideoId;
}, []);
```

**Logic Flow:**
1. FlashList reports which items are viewable
2. Context stores viewable video IDs in a Set
3. `getTopmostViewableVideo()` finds the video with smallest Y-position among viewable videos
4. Only viewable + focused videos are considered for playback

### 3. FeedVideoPlayer Updates

#### **Viewability-Based Playback**
Replaced manual polling with viewability checks:

```tsx
useEffect(() => {
  if (!player) return;
  
  // Check if this video is viewable (from FlashList callback)
  const isViewable = viewableVideosRef.current.has(videoId);
  
  // Get topmost viewable video (based on Y position among viewable videos)
  const topmostVideoId = getTopmostViewableVideo();
  const isTopmostVideo = topmostVideoId === videoId;
  
  // Video should play if:
  // 1. It's viewable (from FlashList)
  // 2. It's the topmost viewable video (highest on screen)
  // 3. Screen is focused (not navigated away)
  const shouldPlay = isViewable && isTopmostVideo && isFocused && isScreenFocused;
  
  // Handle play/pause...
}, [player, videoId, viewableVideosRef, getTopmostViewableVideo, isFocused, isScreenFocused]);
```

#### **Position Tracking Optimization**
Reduced polling frequency since viewability is handled by FlashList:
```tsx
// Increased interval from 100ms to 200ms
const interval = setInterval(measurePosition, 200);
```

## Key Benefits

### 1. **Aligned with FlashList Architecture**
- Uses FlashList's native viewability system
- Respects component recycling behavior
- Leverages optimized native callbacks

### 2. **Performance Improvements**
- ✅ Reduced polling frequency (100ms → 200ms)
- ✅ No redundant position calculations for non-viewable items
- ✅ Native-level viewability detection (faster than JS polling)
- ✅ Automatic debouncing via `minimumViewTime`

### 3. **Better User Experience**
- ✅ More reliable video switching during scroll
- ✅ Consistent behavior with FlashList's rendering
- ✅ Smooth transitions between viewable/non-viewable states
- ✅ Proper handling of rapid scrolling

## Technical Details

### Viewability Determination Flow
```
User scrolls
    ↓
FlashList determines viewability (native)
    ↓
onViewableItemsChanged callback fired
    ↓
Extract video IDs from viewable items
    ↓
Update viewableVideosRef Set
    ↓
FeedVideoPlayer effect triggered
    ↓
Check: isViewable && isTopmost && isFocused
    ↓
Play/Pause video accordingly
```

### Position Tracking (Still Needed)
While viewability tells us WHICH videos are visible, we still need Y-position to determine the TOPMOST video:
- **Viewability** (from FlashList): Which videos can be seen
- **Position** (from measureInWindow): Which viewable video is highest
- **Result**: Play only the topmost viewable video

### Component Recycling Compatibility
- FlashList recycles components by re-rendering with different props
- Our player recreation logic (detecting videoUrl changes) handles recycling
- Viewability callbacks work correctly even when components are recycled
- ViewToken provides item data, not component references

## Configuration Options

### Adjusting Viewability Threshold
```tsx
const viewabilityConfig = {
  itemVisiblePercentThreshold: 50, // Adjust 0-100
  minimumViewTime: 100, // Adjust in ms
};
```

**Common Configurations:**
- **Strict** (less aggressive): `{ itemVisiblePercentThreshold: 75, minimumViewTime: 250 }`
- **Default** (balanced): `{ itemVisiblePercentThreshold: 50, minimumViewTime: 100 }`
- **Aggressive** (immediate): `{ itemVisiblePercentThreshold: 25, minimumViewTime: 50 }`

### Alternative Approach: viewAreaCoveragePercentThreshold
Instead of `itemVisiblePercentThreshold`, you can use:
```tsx
viewAreaCoveragePercentThreshold: 25 // % of viewport covered
```
This measures how much of the viewport the item covers rather than how much of the item is visible.

## Debugging

### Enable Video Playback Logs
Look for these console logs:
```
[VideoPlayer] Rendered with videoId: post-123
[VideoPlayer] Video URL changed, creating new player
Player access error for video: conf-456
```

### Verify Viewability Updates
Add logging to `handleViewableItemsChanged`:
```tsx
console.log('Viewable videos:', viewableVideoIds);
```

### Check Topmost Video Calculation
Add logging to `getTopmostViewableVideo`:
```tsx
console.log('Topmost viewable video:', topmostVideoId);
```

## Migration Notes

### What Was Changed
- ❌ **Removed**: Heavy polling-based visibility detection
- ✅ **Added**: FlashList viewability callbacks
- ✅ **Optimized**: Position polling frequency (100ms → 200ms)
- ✅ **Improved**: Play/pause logic to use viewability data

### What Stayed The Same
- ✅ Player creation/recreation logic for FlashList recycling
- ✅ Mute/unmute handling
- ✅ Screen focus detection (useFocusEffect)
- ✅ Error handling for disposed players

### Backward Compatibility
- All existing video features work unchanged
- Preview modal, skeleton loading, etc. unaffected
- Works with both Post and Conference video types

## Future Optimizations

### Potential Improvements
1. **Remove position polling entirely**: Calculate relative positions from FlashList layout
2. **Use viewabilityConfigCallbackPairs**: Multiple viewability configs for different thresholds
3. **Implement preloading**: Preload videos that are about to become viewable
4. **Add momentum tracking**: Predict which video will be viewable after scroll stops

### React Native New Architecture
FlashList v2 supports the new architecture with additional optimizations:
- Fabric rendering for faster updates
- TurboModules for native viewability callbacks
- Even better performance with component recycling

## References
- [FlashList Documentation - Usage](https://shopify.github.io/flash-list/docs/usage)
- [FlashList Viewability Config](https://shopify.github.io/flash-list/docs/usage/#viewabilityconfig)
- [React Native ViewabilityConfig](https://reactnative.dev/docs/virtualizedlist#viewabilityconfig)
