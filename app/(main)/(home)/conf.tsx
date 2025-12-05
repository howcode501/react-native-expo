import { useScrollContext } from '@/app/(main)/_layout';
import {
  useCommentsBottomSheetContext,
  useFeedOptionsBottomSheetContext,
  useReportBottomSheetContext,
  useRepostBottomSheetContext,
} from '@/app/_layout';
import IonShareOutline from '@/assets/svg/ion_share_outline';
import ReportIcon from '@/assets/svg/report';
import Conf from '@/components/Conf';
import { DrawerScreenWrapper } from '@/components/navigation/DrawerScreenWrapper';
import WithScrollTracking from '@/components/with_scroll_tracking';
import { Colors } from '@/constants/Colors';
import { useAppDispatch, useAppSelector } from '@/hooks/redux/useRedux';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useCrypto } from '@/hooks/useCripto';
import { useSaved } from '@/hooks/useSaved';
import { getConfCommentsThunk, getConfsThunk, refreshConfsThunk } from '@/redux/slices/feedSlice/asyncthunk';
import {
  selectConfLoading,
  selectConfRefreshing,
  selectConfs,
  setCleanComments,
  setFeedTypeObj,
  setPostId
} from '@/redux/slices/feedSlice/FeedSlice';
import { shareLink } from '@/utils/share/shareLink';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Platform, RefreshControl, View } from 'react-native';


function ConfScreen(props: any) {
  const colorScheme = useColorScheme() ?? 'dark';
  const dispatch = useAppDispatch();
  const { setScrollToTopAndRefresh } = useScrollContext();
  const { openFeedOptions, closeFeedOptions } = useFeedOptionsBottomSheetContext();
  const { openReport } = useReportBottomSheetContext();
  const { openRepost } = useRepostBottomSheetContext();
  const { openComments } = useCommentsBottomSheetContext();
  const { encryptData } = useCrypto();
  const flatListRef = useRef<FlatList>(null);
  const confs = useAppSelector(selectConfs);
  const confLoading = useAppSelector(selectConfLoading);
  const confRefreshing = useAppSelector(selectConfRefreshing);
  const { saved } = useSaved();
  const { t } = useTranslation();

  const handleRefresh = useCallback(() => {
    dispatch(refreshConfsThunk());
  }, [dispatch]);

  const scrollToTopAndRefresh = useCallback(() => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
    setTimeout(() => {
      handleRefresh();
    }, 300); // Small delay to let scroll animation finish
  }, [handleRefresh]);

  useFocusEffect(
    useCallback(() => {
      // Register scroll to top function when screen is focused
      setScrollToTopAndRefresh(scrollToTopAndRefresh);
      
      // Only fetch data if no data exists, don't clear other screen's data
      if (!confLoading && (!confs || !confs.results || confs.results.length === 0)) {
        dispatch(getConfsThunk(null));
      }
      
      return () => {
      };
    }, [scrollToTopAndRefresh, setScrollToTopAndRefresh]), // Include dependencies
  );
  
  const handleShare = (item: any) => {
    if (item.feed_type && item.id) {
      const encryptedId = encryptData(item.id);
      if (encryptedId) {
        shareLink({
          type: item.feed_type,
          id: encryptedId,
        });
      }
    }
  };
  
  const handleReport = (item: any) => {
    closeFeedOptions();
    openReport({
      heading: t('reporting.confirm'),
      items: [
        { label: t('reporting.option_1'), needsDescription: false },
        { label: t('reporting.option_2'), needsDescription: false },
        { label: t('reporting.option_3'), needsDescription: false },
        { label: t('reporting.option_4'), needsDescription: false },
        { label: t('reporting.option_5'), needsDescription: false },
        { label: t('reporting.option_6'), needsDescription: false },
        { label: t('reporting.option_7'), needsDescription: true }, // Only this one requires text input
      ],
      publication: {
        id: item.id,
        feed_type: item.feed_type,
      },
    });
  };
  
  const onSave = (id:number, feedType:string, isSaved:boolean,savedId:number) => {
    saved({
      id: id,
      feedType: feedType,
      isSaved: isSaved,
      savedId: savedId,
    });
  };

  const onComment = (item: any) => {
    dispatch(setPostId(item.id));
    dispatch(setFeedTypeObj(item.feed_type));
    dispatch(setCleanComments());
    dispatch(getConfCommentsThunk({ id: item.id, url: null }));
    openComments({ post: item, comments: [] });
  };

  // Memoized callbacks for better performance
  const handleConfOptions = useCallback((item: any) => {
    openFeedOptions({
      buttonGroups: [
        [
          {
            icon: (
              <IonShareOutline
                color={Colors[colorScheme].textColor}
              />
            ),
            label: t("share"),
            onPress: () => handleShare(item),
          },
        ],
        [
          {
            icon: (
              <ReportIcon color={Colors[colorScheme].redColor} />
            ),
            label: t("answer_actions.report"),
            onPress: () => handleReport(item),
            labelColor: Colors[colorScheme].redColor,
          },
        ],
      ],
    });
  }, [openFeedOptions, Colors, colorScheme, handleShare, handleReport]);

  // Memoized render item to prevent unnecessary re-renders
  const renderConfItem = useCallback(({ item }: { item: any }) => (
    <Conf
      content={item.content}
      detailed_markdown={item.detailed_markdown}
      created_at={item.created_date}
      commentsCount={item.comments_count}
      likesCount={item.likes?.count}
      isLiked={item.likes?.is_liked}
      repostsCount={item.reposts_count}
      isConf={true}
      id={item.id}
      feedType={item.feed_type}
      isSaved={item.is_saved.saved}
      savedId={item.is_saved.id}
      openFrom="Conf"
      onSave={onSave}
      onRepostPress={() => openRepost({ post: item })}
      onCommentsPress={() => onComment(item)}
      onOptionsPress={() => handleConfOptions(item)}
    />
  ), [onSave, openRepost, onComment, handleConfOptions]);

  // Memoized key extractor
  const keyExtractor = useCallback((item: any, index: number) => `conf-${item.id}-${index}`, []);

  return (
    <DrawerScreenWrapper>
      <View
        style={{
          flex: 1,
          paddingBottom: 16,
          backgroundColor: Colors[colorScheme].backgroundColor,
        }}
      >
        <FlatList
          ref={flatListRef}
          data={confs?.results}
          renderItem={renderConfItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={{ gap: 16, paddingVertical: Platform.OS === "ios" ? 0 : 60 }}
          style={{ width: '100%' }}
          showsVerticalScrollIndicator={false}
          onScroll={props.onScroll}
          scrollEventThrottle={16}
          contentInsetAdjustmentBehavior="never"
          contentInset={{ top: Platform.OS === "ios" ? 10 : 50 }}
          contentOffset={{ x: 0, y: Platform.OS === "ios" ? -40 : -80 }}
          // Performance optimizations
          removeClippedSubviews={true}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={10}
          updateCellsBatchingPeriod={50}
          legacyImplementation={false}
          disableVirtualization={false}
          maintainVisibleContentPosition={{
            minIndexForVisible: 0,
          }}
          refreshControl={
            <RefreshControl
              refreshing={confRefreshing}
              onRefresh={handleRefresh}
              tintColor={colorScheme === 'light' ? '#C30010' : Colors[colorScheme].redColor}
              colors={colorScheme === 'light' ? ['#C30010', '#8B0000'] : [Colors[colorScheme].redColor, Colors[colorScheme].textColor]}
              progressBackgroundColor={colorScheme === 'dark' ? '#333333' : '#F8F8F8'}
              titleColor={Colors[colorScheme].textColor}
              progressViewOffset={Platform.OS === "android" ? 80 : undefined}
            />
          }
          ListFooterComponent={
            confLoading ? (
              <View style={{ padding: 20 }}>
                <ActivityIndicator />
              </View>
            ) : null
          }
        />
      </View>
    </DrawerScreenWrapper>
  );
}

export default WithScrollTracking(ConfScreen);
