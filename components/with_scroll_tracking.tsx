import { useScrollContext } from '@/app/(main)/_layout';
import { useAppDispatch, useAppSelector } from '@/hooks/redux/useRedux';
import { getConfsThunk, getMixedFeedsThunk } from '@/redux/slices/feedSlice/asyncthunk';
import { selectConfLoading, selectConfRefreshing, selectConfs, selectFeedLoading, selectMixedFeeds, selectRefreshing } from '@/redux/slices/feedSlice/FeedSlice';
import { useRoute } from '@react-navigation/native';
import { useCallback, useRef } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { runOnJS, useAnimatedReaction } from 'react-native-reanimated';

const WithScrollTracking = (Component: React.ComponentType<any>) => {
  return (props: any) => {
    const route = useRoute();
    const scrollContext = useScrollContext();
    const lastScrollY = useRef(0);
    const lastContentHeight = useRef(0);
    const wasLoading = useRef(false);
    // Track feed length changes for proper animation recalibration
    const lastFeedLength = useRef(0);
    const lastConfLength = useRef(0);
    const confs = useAppSelector(selectConfs);
    const mixedFeeds = useAppSelector(selectMixedFeeds);
    const confLoading = useAppSelector(selectConfLoading);
    const feedLoading = useAppSelector(selectFeedLoading);
    const refreshing = useAppSelector(selectRefreshing);
    const confRefreshing = useAppSelector(selectConfRefreshing);
    const hasReachedEnd = useRef(false);
    const dispatch = useAppDispatch();
    
    // JS-side callbacks for pagination (can't run on UI thread)
    const handlePagination = useCallback(() => {
      if (route.name === 'Conf' && confs?.next) {
        dispatch(getConfsThunk(confs.next));
      } else if (route.name !== 'Conf' && mixedFeeds?.next) {
        dispatch(getMixedFeedsThunk(mixedFeeds.next));
      }
      hasReachedEnd.current = true;
    }, [route.name, confs?.next, mixedFeeds?.next, dispatch]);
    
    // CRITICAL OPTIMIZATION: Scroll direction updates with worklet reaction
    useAnimatedReaction(
      () => scrollContext.scrollPosition.value,
      (currentValue, previousValue) => {
        'worklet';
        if (previousValue !== null) {
          if (currentValue > previousValue && currentValue > 10) {
            runOnJS(scrollContext.setScrollDirection)('down');
          } else if (currentValue < previousValue && currentValue < 40) {
            runOnJS(scrollContext.setScrollDirection)('up');
          }
        }
      },
      [scrollContext]
    );
    
    const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
      const currentY = contentOffset.y;
      const prevY = lastScrollY.current;
      const currentContentHeight = contentSize.height;
      const prevContentHeight = lastContentHeight.current;
      
      // Feed length tracking
      const currentFeedLength = route.name === 'Conf' ? (confs?.results?.length || 0) : (mixedFeeds?.results?.length || 0);
      const prevFeedLength = route.name === 'Conf' ? lastConfLength.current : lastFeedLength.current;
      
      // Loading states
      const isCurrentTabLoading = route.name === 'Conf' ? confLoading : feedLoading;
      const isCurrentTabRefreshing = route.name === 'Conf' ? confRefreshing : refreshing;
      const loadingJustCompleted = wasLoading.current && !isCurrentTabLoading && !isCurrentTabRefreshing;
      
      // Detect changes
      const feedLengthChanged = currentFeedLength !== prevFeedLength;
      const contentSizeChanged = Math.abs(currentContentHeight - prevContentHeight) > 100;
      const wasRefresh = feedLengthChanged && prevFeedLength > 0 && currentFeedLength < prevFeedLength;
      const wasPagination = feedLengthChanged && currentFeedLength > prevFeedLength;
      
      // OPTIMIZATION: Direct shared value updates (runs on UI thread via Reanimated)
      if (scrollContext?.scrollPosition) {
        // Recalibrate on data changes
        if (feedLengthChanged) {
          if (wasRefresh || loadingJustCompleted) {
            scrollContext.scrollPosition.value = 0;
          } else if (wasPagination && prevContentHeight > 0) {
            const scrollPercentage = prevY / Math.max(prevContentHeight - layoutMeasurement.height, 1);
            
            if (scrollPercentage <= 0.1) {
              scrollContext.scrollPosition.value = Math.max(0, scrollContext.scrollPosition.value * 0.5);
            } else if (scrollPercentage >= 0.9) {
              scrollContext.scrollPosition.value = Math.min(50, scrollContext.scrollPosition.value);
            }
          }
          lastContentHeight.current = currentContentHeight;
        }
        
        // Handle loading completion
        if (loadingJustCompleted) {
          const scrollPercentage = currentY / Math.max(currentContentHeight - layoutMeasurement.height, 1);
          
          if (currentY <= 10) {
            scrollContext.scrollPosition.value = 0;
          } else if (scrollPercentage > 0.3) {
            scrollContext.scrollPosition.value = Math.min(50, scrollContext.scrollPosition.value + 10);
          }
        }
        
        // Main scroll animation logic - OPTIMIZED for UI thread
        const shouldSkipAnimation = isCurrentTabLoading || isCurrentTabRefreshing || currentY <= 0 || contentSizeChanged;
        
        if (!shouldSkipAnimation) {
          const scrollDelta = currentY - prevY;
          const currentPosition = scrollContext.scrollPosition.value;
          const ANIMATION_STEP = 1;
          
          if (scrollDelta > 0) {
            // Scrolling down - hide input (directly update shared value)
            scrollContext.scrollPosition.value = Math.min(50, currentPosition + Math.abs(scrollDelta) * ANIMATION_STEP);
          } else if (scrollDelta < 0) {
            // Scrolling up - show input (directly update shared value)
            scrollContext.scrollPosition.value = Math.max(0, currentPosition - Math.abs(scrollDelta) * ANIMATION_STEP);
          }
        }
        
        // Ensure input is visible at top
        if (currentY <= 0) {
          scrollContext.scrollPosition.value = 0;
        }
      }
      
      // Track loading state
      wasLoading.current = isCurrentTabLoading || isCurrentTabRefreshing;

      // Pagination check (runs on JS thread)
      const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 20;

      if (isCloseToBottom && !hasReachedEnd.current) {
        handlePagination();
      } else if (!isCloseToBottom) {
        hasReachedEnd.current = false;
      }

      // Update tracking values
      lastScrollY.current = currentY;
      lastContentHeight.current = currentContentHeight;
      
      // Update feed length tracking
      if (route.name === 'Conf') {
        lastConfLength.current = currentFeedLength;
      } else {
        lastFeedLength.current = currentFeedLength;
      }

      // Call the original onScroll if it exists
      if (props.onScroll) {
        props.onScroll(event);
      }
    }, [
      route.name,
      confs,
      mixedFeeds,
      confLoading,
      feedLoading,
      refreshing,
      confRefreshing,
      scrollContext,
      handlePagination,
      props
    ]);

    // Pass the scroll handler and all other props to the component
    return (
      <Component {...props} onScroll={handleScroll} />
    );
  };
};

export default WithScrollTracking;
