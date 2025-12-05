import { RecPostItem } from "@/app/(main)/components/RecPostItem";
import ArrowDown from "@/assets/svg/arrow-down";
import { FlexRow } from "@/components/flex";
import Gutter from '@/components/Gutter';
import Input from "@/components/Input";
import { SearchSkeleton } from "@/components/skeleton/search-skeleton";
import { TabScreenWrapper } from "@/components/TabScreenWrapper";
import { Colors } from "@/constants/Colors";
import { useAppDispatch } from "@/hooks/redux/useRedux";
import { useColorScheme } from "@/hooks/useColorScheme";
// Removed complex iOS navigation hook - using simple React Native lifecycle
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { getMixedFeed, searchUser } from "@/redux/slices/SearchSlice/asyncThunk";
import { selectLoading, selectRecPosts, selectSearchResult } from "@/redux/slices/SearchSlice/SearchSlice";
import { SmartImageUtil } from '@/utils/imageUtils/smartImageUtil';
import { FlashList } from "@shopify/flash-list";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, TouchableOpacity, View } from 'react-native';
import { useSelector } from "react-redux";

export default function SearchScreen() {
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const colors = Colors[colorScheme];
  const [searchQuery, setSearchQuery] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [cachedResults, setCachedResults] = useState<any[]>([]);
  const [displayResults, setDisplayResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMoreRecPosts, setHasMoreRecPosts] = useState(true);
  const [requestCompleted, setRequestCompleted] = useState(0);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const searchResult = useSelector(selectSearchResult);
  const recPosts = useSelector(selectRecPosts);
  const isLoading = useSelector(selectLoading);
  const user = useSelector(selectUser);
  const flatListRef = useRef<any>(null);
  const lastSearchedQuery = useRef<string | null>(null);
  // Video context no longer needed for viewability - VisibilitySensor handles it
  
  const handleNavigateToProfile = (userId: number) => {
    // Check if it's the current user's ID
    if (user?.id && user.id === userId) {
      // Navigate to own profile
      router.push("/(main)/(profile)/userProfile/UserProfile");
    } else {
      // Navigate to other user's profile
      const timestamp = Date.now();
      router.push({
        pathname: "/(main)/anotherUserProfile/AnotherUserProfile",
        params: { 
          id: userId.toString(),
          key: `${userId}-${timestamp}` // Force new instance
        },
      });
    }
  };

  // Request sequencing logic - send current query when previous request completes
  useEffect(() => {
    if (searchQuery && searchQuery.trim().length > 0) {
      // Only send request if query is different from the last searched query
      if (!isSearching && searchQuery !== lastSearchedQuery.current) {
        setIsSearching(true);
        const queryToSearch = searchQuery;
        dispatch(searchUser(queryToSearch))
          .finally(() => {
            setIsSearching(false);
            lastSearchedQuery.current = queryToSearch;
            // Increment counter to trigger useEffect re-evaluation
            setRequestCompleted(prev => prev + 1);
          });
      }
    } else {
      setIsSearching(false);
      lastSearchedQuery.current = null;
    }
  }, [searchQuery, dispatch, requestCompleted]);

  // Handle search result display logic
  useEffect(() => {
    // Only clear results if query is explicitly null or empty string
    if (searchQuery === null || searchQuery === '') {
      setDisplayResults([]);
    } else if (searchResult !== undefined && searchQuery && searchQuery.trim().length > 0) {
      // Update results when we have new search results and a valid active query
      setDisplayResults(searchResult || []);
    }
    // If searchQuery exists but searchResult is undefined, keep showing previous results
  }, [searchResult, searchQuery]);

  // Separate effect to handle cached results update
  useEffect(() => {
    if (searchResult && searchResult.length > 0 && searchQuery && searchQuery.trim().length > 0) {
      // Only cache results if we have a meaningful search query (more than 2 characters)
      // This prevents caching results from very short queries
      if (searchQuery.trim().length >= 2) {
        setCachedResults(searchResult);
      }
    }
  }, [searchResult, searchQuery]);

  useEffect(() => {
    // Bootstrap recommended feed and update "hasMoreRecPosts" based on response
    const bootstrap = async () => {
      setHasMoreRecPosts(true);
      try {
        const res: any = await dispatch(getMixedFeed());
        // Normalize different possible payload shapes
        const items = res?.payload?.results ?? (Array.isArray(res?.payload) ? res.payload : []);
        if (!items || (Array.isArray(items) && items.length === 0)) {
          setHasMoreRecPosts(false);
        }
      } catch (err) {
        // On error, disable further pagination to avoid repeat attempts. Caller can retry manually.
        console.error('Error bootstrapping mixed feed:', err);
        setHasMoreRecPosts(false);
      }
    };

    bootstrap();
  }, [dispatch]);

  // Pagination function - loads more recommended posts
  const loadMoreRecommendedPosts = useCallback(async () => {
    // Prevent multiple simultaneous requests and stop if there are no more posts
    if (!hasMoreRecPosts || isLoadingMore || isLoading) {
      return;
    }
    setIsLoadingMore(true);
    
    try {
      // Make the same request - no pagination params needed
      const result: any = await dispatch(getMixedFeed());
      const items = result?.payload?.results ?? (Array.isArray(result?.payload) ? result.payload : []);
      if (!items || (Array.isArray(items) && items.length === 0)) {
        // No more items — disable further pagination
        setHasMoreRecPosts(false);
      }
    } catch (error) {
      console.error('Error loading more posts:', error);
      // On repeated errors, disable further attempts so the app doesn't loop.
      setHasMoreRecPosts(false);
    } finally {
      setIsLoadingMore(false);
    }
  }, [dispatch, isLoadingMore, isLoading, hasMoreRecPosts]);

  // Simple cleanup on blur
  useFocusEffect(
    useCallback(() => {
      return () => {
        // Simple cleanup on blur - only run when screen loses focus
        setSearchQuery(null);
        setShowAll(false);
        setDisplayResults([]);
      };
    }, []) // Remove searchQuery dependency to prevent cleanup on every query change
  );
  // Video visibility is now handled by VisibilitySensor in FeedVideoPlayer
  // No need for FlashList viewability callbacks

  const displayedResults = showAll ? displayResults : displayResults.slice(0, 5);
  
  // Only show search results if there's an active search query
  const shouldShowSearchResults = searchQuery && searchQuery.trim().length > 0;

  // Combine search results and recommended posts into a single flat list
  // This ensures proper scroll tracking for videos in recommended posts
  const flatListData = useMemo(() => {
    const items: any[] = [];
    
    if (shouldShowSearchResults) {
      // Add search results with type marker
      displayedResults.forEach((item: any) => {
        items.push({ type: 'search', data: item });
      });
      
      // Add "show more" button if needed
      if (displayResults.length > 5 && !showAll) {
        items.push({ type: 'showMore' });
      }
    }
    
    // Add loading skeleton or recommended posts
    if (isLoading && recPosts.length === 0) {
      items.push({ type: 'skeleton' });
    } else if (!isLoading && recPosts.length === 0 && !shouldShowSearchResults) {
      items.push({ type: 'noPosts' });
    } else {
      // Add each recommended post as a separate item
      recPosts.forEach((post: any, index: number) => {
        items.push({ type: 'recPost', data: post, index });
      });
      
      // Add loading indicator for pagination
      if (isLoadingMore) {
        items.push({ type: 'loadingMore' });
      }
    }
    
    return items;
  }, [shouldShowSearchResults, displayedResults, displayResults.length, showAll, isLoading, recPosts, isLoadingMore]);

  return (
    <TabScreenWrapper>
      <View style={{ flex: 1, backgroundColor: colors.backgroundColor, paddingTop: 60}}>
      <View style={{padding:16}}>
        <Input
          placeholder={t('search')}
          onChange={(text) => {
            setSearchQuery(text);
            // Reset showAll when starting a new search or clearing
            if (!text || text.trim() === '') {
              setShowAll(false);
            } else {
              // Scroll to top when user starts typing
              flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
            }
          }}
          // leftIcon={<SearchIcon color={colors.textColor} />}
        />
      </View>

      <FlashList
        ref={flatListRef}
        showsVerticalScrollIndicator={false}
        data={flatListData}
        keyExtractor={(item: any, index: number) => {
          if (item.type === 'search') return `search-${item.data.id}`;
          if (item.type === 'recPost') return `rec-post-${item.data.id}-${item.index}`;
          return `${item.type}-${index}`;
        }}
        contentContainerStyle={{ paddingVertical: 10 }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        onEndReached={shouldShowSearchResults ? undefined : (hasMoreRecPosts ? loadMoreRecommendedPosts : undefined)}
        onEndReachedThreshold={0.3}
        renderItem={({ item }: any) => {
          // Render search result
          if (item.type === 'search') {
            return (
              <TouchableOpacity onPress={() => handleNavigateToProfile(item.data.id)}>
                <FlexRow style={{ width: "100%", gap: 10, paddingHorizontal:16 }} alignItems="center">
                  <SmartImageUtil 
                    imgKey={item.data.avatar} 
                    width={44} 
                    height={44} 
                    borderRadius={22}
                    onLoad={() => {}}
                    onError={() => {}}
                    style={{}}
                  />
                  <Text style={{ color: colors.textColor, fontSize: 18 }}>
                    {item.data.first_name + " " + item.data.last_name}
                  </Text>
                </FlexRow>
              </TouchableOpacity>
            );
          }
          
          // Render "show more" button
          if (item.type === 'showMore') {
            return (
              <TouchableOpacity
                onPress={() => setShowAll(true)}
                style={{ width: "100%", alignItems: "center", paddingVertical: 8 }}
              >
                <ArrowDown color={colors.textColor} />
              </TouchableOpacity>
            );
          }
          
          // Render skeleton loader
          if (item.type === 'skeleton') {
            return <SearchSkeleton />;
          }
          
          // Render "no posts found" message
          if (item.type === 'noPosts') {
            return (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <Text style={{ color: colors.textColor, opacity: 0.6 }}>
                  {t('no_posts_found')}
                </Text>
              </View>
            );
          }
          
          // Render loading more indicator
          if (item.type === 'loadingMore') {
            return (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <Text style={{ color: colors.textColor, opacity: 0.6 }}>
                  {t('loading')}...
                </Text>
              </View>
            );
          }
          
          // Render recommended post
          if (item.type === 'recPost') {
            return <RecPostItem item={item.data} />;
          }
          
          return null;
        }}
        ListHeaderComponent={
          // Show loading indicator when searching but no results yet
          isSearching && shouldShowSearchResults && displayedResults.length === 0 ? (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <Text style={{ color: colors.textColor, opacity: 0.6 }}>
                {t('searching')}...
              </Text>
            </View>
          ) : null
        }
      />
      <Gutter size={8}/>
    </View>
    </TabScreenWrapper>
  );
}
