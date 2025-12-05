import XIcon from '@/assets/svg/x-icon';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { ContentType, GiphyGif, giphyService } from '@/services/giphyService';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetFlatList,
  BottomSheetTextInput,
} from '@gorhom/bottom-sheet';
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Keyboard,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface GiphyBottomSheetProps {
  onGifSelect: (gif: GiphyGif) => void;
}

export interface GiphyBottomSheetRef {
  open: () => void;
  close: () => void;
}

const { width: screenWidth } = Dimensions.get('window');
const numColumns = 2;
const itemPadding = 8;
const itemWidth = (screenWidth - (numColumns + 1) * itemPadding) / numColumns;

const GiphyBottomSheet = forwardRef<GiphyBottomSheetRef, GiphyBottomSheetProps>(
  ({ onGifSelect }, ref) => {
    const { t } = useTranslation();
    const sheetRef = useRef<BottomSheet>(null);
    const searchInputRef = useRef<any>(null);
    const colorScheme = useColorScheme() ?? 'dark';
    const insets = useSafeAreaInsets();

    const [searchQuery, setSearchQuery] = useState<string>('');
    const [gifs, setGifs] = useState<GiphyGif[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [loadingMore, setLoadingMore] = useState<boolean>(false);
    const [offset, setOffset] = useState<number>(0);
    const [hasMore, setHasMore] = useState<boolean>(true);
    const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
    const [activeTab, setActiveTab] = useState<ContentType>('gifs');
    const [isOpen, setIsOpen] = useState<boolean>(false);

    // Load trending content only when sheet is opened
    useEffect(() => {
      if (isOpen) {
        // Small delay to ensure sheet is fully opened and network is ready
        const timer = setTimeout(() => {
          loadTrendingContent();
        }, 100);
        
        return () => clearTimeout(timer);
      }
    }, [activeTab, isOpen]);

    const loadTrendingContent = async () => {
      try {
        setLoading(true);
        const response = await giphyService.getTrendingContent(activeTab, 20, 0);
        setGifs(response.data);
        setOffset(20);
        setHasMore(response.data.length === 20);
      } catch (error) {
        console.error(`Error loading trending ${activeTab}:`, error);
        const errorMessage = error instanceof Error ? error.message : 'Network request failed';
        if (errorMessage.includes('Network request failed') || errorMessage.includes('AbortError')) {
          console.warn('Network connectivity issue detected. Please check your internet connection.');
        }
        // Set empty array on error to show empty state
        setGifs([]);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    };

    const searchContent = async (query: string, resetList = true) => {
      if (!query.trim()) {
        loadTrendingContent();
        return;
      }

      try {
        if (resetList) {
          setLoading(true);
          setOffset(0);
        } else {
          setLoadingMore(true);
        }

        const currentOffset = resetList ? 0 : offset;
        const response = await giphyService.searchContent(query.trim(), activeTab, 20, currentOffset);
        
        if (resetList) {
          setGifs(response.data);
          setOffset(20);
        } else {
          setGifs(prev => [...prev, ...response.data]);
          setOffset(prev => prev + 20);
        }
        
        setHasMore(response.data.length === 20);
      } catch (error) {
        console.error(`Error searching ${activeTab}:`, error);
        const errorMessage = error instanceof Error ? error.message : 'Network request failed';
        if (errorMessage.includes('Network request failed') || errorMessage.includes('AbortError')) {
          console.warn('Network connectivity issue detected. Please check your internet connection.');
        }
        // On search error, don't clear existing results unless it's a reset
        if (resetList) {
          setGifs([]);
          setHasMore(false);
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    };

    const loadMoreTrendingContent = async () => {
      if (loadingMore || !hasMore) return;
      
      try {
        setLoadingMore(true);
        const response = await giphyService.getTrendingContent(activeTab, 20, offset);
        setGifs(prev => [...prev, ...response.data]);
        setOffset(prev => prev + 20);
        setHasMore(response.data.length === 20);
      } catch (error) {
        console.error(`Error loading more trending ${activeTab}:`, error);
        // Show user-friendly error message
        const errorMessage = error instanceof Error ? error.message : 'Network request failed';
        if (errorMessage.includes('Network request failed') || errorMessage.includes('AbortError')) {
          console.warn('Network connectivity issue detected. Please check your internet connection.');
        }
        // Stop trying to load more to prevent infinite error loops
        setHasMore(false);
      } finally {
        setLoadingMore(false);
      }
    };

    const handleSearchChange = (text: string) => {
      setSearchQuery(text);
      
      // Clear existing timeout
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }

      // Set new timeout for debounced search
      const timeout = setTimeout(() => {
        searchContent(text, true);
      }, 500);
      
      setSearchTimeout(timeout);
    };

    const loadMoreGifs = () => {
      if (loadingMore || !hasMore) return;
      
      if (searchQuery.trim()) {
        searchContent(searchQuery, false);
      } else {
        loadMoreTrendingContent();
      }
    };

    const handleGifPress = (gif: GiphyGif) => {
      onGifSelect(gif);
      handleClose();
    };

    const handleClose = () => {
      setIsOpen(false);
      Keyboard.dismiss();
      searchInputRef.current?.blur();
      sheetRef.current?.close();
    };

    const handleTabChange = (tab: ContentType) => {
      setActiveTab(tab);
      setSearchQuery('');
      setGifs([]); // Clear existing content
      setOffset(0); // Reset pagination
      setHasMore(true); // Reset pagination state
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
          pressBehavior="close"
          onPress={handleClose}
        />
      ),
      []
    );

    const renderGifItem = ({ item }: { item: GiphyGif }) => {
      const dimensions = giphyService.getGifDimensions(item, 'medium');
      const aspectRatio = dimensions.width / dimensions.height;
      const itemHeight = itemWidth / aspectRatio;

      return (
        <TouchableOpacity
          style={{
            width: itemWidth,
            height: itemHeight,
            margin: itemPadding / 2,
            borderRadius: 8,
            overflow: 'hidden',
            backgroundColor: Colors[colorScheme].boxBackgroundColor,
          }}
          onPress={() => handleGifPress(item)}
          activeOpacity={0.8}
        >
          <Image
            source={{ uri: giphyService.getGifUrl(item, 'medium') }}
            style={{
              width: '100%',
              height: '100%',
            }}
            resizeMode="cover"
          />
        </TouchableOpacity>
      );
    };

    const renderHeader = () => (
      <View style={{ padding: 16, paddingBottom: 8 }}>
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: 18,
              fontWeight: '600',
              color: Colors[colorScheme].textColor,
            }}
          >
            {activeTab === 'gifs' ? t('giphy.choose_gif') : t('giphy.choose_sticker')}
          </Text>
          <TouchableOpacity onPress={handleClose}>
            <XIcon color={Colors[colorScheme].textColor} width={24} height={24} />
          </TouchableOpacity>
        </View>

        {/* Tab Switcher */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: Colors[colorScheme].boxBackgroundColor,
            borderRadius: 8,
            padding: 4,
            marginBottom: 16,
          }}
        >
          <TouchableOpacity
            style={{
              flex: 1,
              paddingVertical: 8,
              paddingHorizontal: 16,
              borderRadius: 6,
              backgroundColor: activeTab === 'gifs' ? Colors[colorScheme].textColor : 'transparent',
            }}
            onPress={() => handleTabChange('gifs')}
          >
            <Text
              style={{
                textAlign: 'center',
                fontSize: 14,
                fontWeight: '600',
                color: activeTab === 'gifs' ? Colors[colorScheme].backgroundColor : Colors[colorScheme].textColor,
              }}
            >
              {t('giphy.gifs')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              flex: 1,
              paddingVertical: 8,
              paddingHorizontal: 16,
              borderRadius: 6,
              backgroundColor: activeTab === 'stickers' ? Colors[colorScheme].textColor : 'transparent',
            }}
            onPress={() => handleTabChange('stickers')}
          >
            <Text
              style={{
                textAlign: 'center',
                fontSize: 14,
                fontWeight: '600',
                color: activeTab === 'stickers' ? Colors[colorScheme].backgroundColor : Colors[colorScheme].textColor,
              }}
            >
              {t('giphy.stickers')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Search Input */}
        <BottomSheetTextInput
          ref={searchInputRef}
          value={searchQuery}
          onChangeText={handleSearchChange}
          placeholder={activeTab === 'gifs' ? t('giphy.search_gifs') : t('giphy.search_stickers')}
          placeholderTextColor={Colors[colorScheme].secondaryTextColor}
          style={{
            backgroundColor: Colors[colorScheme].boxBackgroundColor,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontSize: 16,
            color: Colors[colorScheme].textColor,
            marginBottom: 16,
          }}
          returnKeyType="search"
          onSubmitEditing={() => searchContent(searchQuery, true)}
        />

        {/* Category Text */}
        <Text
          style={{
            fontSize: 14,
            fontWeight: '500',
            color: Colors[colorScheme].secondaryTextColor,
            marginBottom: 8,
          }}
        >
          {searchQuery.trim() 
            ? `${t('giphy.results_for')} "${searchQuery}"` 
            : activeTab === 'gifs' 
              ? t('giphy.trending_gifs') 
              : t('giphy.trending_stickers')
          }
        </Text>
      </View>
    );

    const renderFooter = () => {
      if (!loadingMore) return null;

      return (
        <View style={{ padding: 20, alignItems: 'center' }}>
          <ActivityIndicator color={Colors[colorScheme].textColor} />
        </View>
      );
    };

    const renderEmptyState = () => {
      if (loading) {
        return (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 50 }}>
            <ActivityIndicator size="large" color={Colors[colorScheme].textColor} />
            <Text
              style={{
                fontSize: 16,
                color: Colors[colorScheme].secondaryTextColor,
                marginTop: 16,
              }}
            >
              {activeTab === 'gifs' ? t('giphy.loading_gifs') : t('giphy.loading_stickers')}
            </Text>
          </View>
        );
      }

      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 50 }}>
          <Text
            style={{
              fontSize: 16,
              color: Colors[colorScheme].secondaryTextColor,
              textAlign: 'center',
            }}
          >
            {searchQuery.trim() 
              ? (activeTab === 'gifs' ? t('giphy.no_gifs_found') : t('giphy.no_stickers_found'))
              : (activeTab === 'gifs' ? t('giphy.no_gifs_available') : t('giphy.no_stickers_available'))
            }
          </Text>
        </View>
      );
    };

    useImperativeHandle(ref, () => ({
      open: () => {
        setIsOpen(true);
        sheetRef.current?.snapToIndex(0);
      },
      close: handleClose,
    }));

    return (
      <BottomSheet
        ref={sheetRef}
        index={-1}
        snapPoints={['90%']}
        enablePanDownToClose
        backgroundStyle={{
          backgroundColor: Colors[colorScheme].backgroundColor,
        }}
        backdropComponent={renderBackdrop}
        containerStyle={{
          zIndex: 20000, // Higher than comments bottom sheet
        }}
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        onClose={() => {
          setIsOpen(false);
          Keyboard.dismiss();
          searchInputRef.current?.blur();
        }}
      >
        <View style={{ flex: 1 }}>
          {renderHeader()}
          
          <BottomSheetFlatList
            data={gifs}
            renderItem={renderGifItem}
            keyExtractor={(item: GiphyGif, index: number) => `${activeTab}-${item.id}-${index}`}
            numColumns={numColumns}
            contentContainerStyle={{
              padding: itemPadding,
              paddingBottom: insets.bottom + 20,
            }}
            onEndReached={loadMoreGifs}
            onEndReachedThreshold={0.3}
            ListFooterComponent={renderFooter}
            ListEmptyComponent={renderEmptyState}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          />
        </View>
      </BottomSheet>
    );
  }
);

export default GiphyBottomSheet;