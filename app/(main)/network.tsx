import { NetworkSkeleton } from '@/components/skeleton/network-skeleton';
import { TabScreenWrapper } from '@/components/TabScreenWrapper';
import { Colors } from "@/constants/Colors";
import { useAppDispatch } from "@/hooks/redux/useRedux";
// Removed complex iOS navigation hook - using simple React Native lifecycle
import { getReceivedFriendRequests, getSuggestedPeople } from "@/redux/slices/NetworkSlice/asyncthunk";
import { clearFriendRequestBadge } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { useFocusEffect } from 'expo-router';
import { useCallback, useLayoutEffect, useState } from 'react';
import { useTranslation } from "react-i18next";
import { RefreshControl, ScrollView, useColorScheme } from 'react-native';
import { FriendRequests } from './components/FriendRequests';
import { SuggestedPeople } from './components/SuggestedPeople';

export default function NetworkScreen() {
  const [showAll, setShowAll] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const dispatch = useAppDispatch();
  const colorScheme = useColorScheme() ?? 'dark';
  const { t } = useTranslation();
  const colors = Colors[colorScheme];
  
  useLayoutEffect(() => {
    setLoading(true);
    Promise.all([
      dispatch(getReceivedFriendRequests()),
      dispatch(getSuggestedPeople()),
    ]).finally(() => {
      setLoading(false);
    });
  }, [dispatch]);

  const showAllGlobal = {
    value: showAll,
    toggle: () => setShowAll(prev => !prev)
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      dispatch(getReceivedFriendRequests()),
      dispatch(getSuggestedPeople()),
    ]);
    setRefreshing(false);
  };

  // Clear friend request badge when screen is focused and cleanup on blur
  useFocusEffect(
    useCallback(() => {
      // Clear friend request badge immediately when screen comes into focus
      dispatch(clearFriendRequestBadge());
      
      return () => {
        // Simple cleanup on blur
        if (refreshing) {
          setRefreshing(false);
        }
        setShowAll(false);
      };
    }, [refreshing, dispatch])
  );

  // Show skeleton during initial loading
  if (loading) {
    return <NetworkSkeleton />;
  }

  return (
    <TabScreenWrapper>
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 80,
          gap: 30,
        }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={
            colorScheme === "light" ? "#C30010" : Colors[colorScheme].redColor
          }
          colors={
            colorScheme === "light"
              ? ["#C30010", "#8B0000"]
              : [Colors[colorScheme].redColor, Colors[colorScheme].textColor]
          }
          progressBackgroundColor={
            colorScheme === "dark" ? "#333333" : "#F8F8F8"
          }
          titleColor={Colors[colorScheme].textColor}
        />
      }
    >
      <FriendRequests showAllGlobal={showAllGlobal} />
      <SuggestedPeople />
    </ScrollView>
    </TabScreenWrapper>
  );
}
