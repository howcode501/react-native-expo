import { CustomBottomTabBar } from '@/components/CustomBottomTabBar';
import { useAppDispatch } from '@/hooks/redux/useRedux';
import { getMe } from '@/redux/slices/ProfileSlice/asyncthunk';
import { Tabs } from 'expo-router';
import { t } from 'i18next';
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';

interface ScrollContextType {
  scrollDirection: { current: 'up' | 'down' | null };
  setScrollDirection: (direction: 'up' | 'down' | null) => void;
  scrollPosition: { value: number };
  setScrollPosition: (position: number) => void;
  scrollToTopAndRefresh: () => void;
  setScrollToTopAndRefresh: (callback: () => void) => void;
}

const ScrollContext = createContext<ScrollContextType | null>(null);

export const useScrollContext = () => {
  const context = useContext(ScrollContext);
  if (!context) {
    throw new Error(
      'useScrollContext must be used within a ScrollContext.Provider',
    );
  }
  return context;
};

export default function MainLayout() {
  // Use useRef instead of useState to avoid re-renders on scroll direction change
  const scrollDirection = useRef<'up' | 'down' | null>(null);
  const [scrollToTopAndRefreshCallback, setScrollToTopAndRefreshCallback] = useState<(() => void) | null>(null);
  const dispatch = useAppDispatch();
  
  // Add shared value for scroll position
  const scrollPosition = useSharedValue(0);
  
  const setScrollDirection = (direction: 'up' | 'down' | null) => {
    scrollDirection.current = direction;
  };
  
  const setScrollPosition = (position: number) => {
    scrollPosition.value = position;
  };

  const scrollToTopAndRefresh = () => {
    if (scrollToTopAndRefreshCallback) {
      scrollToTopAndRefreshCallback();
    }
  };

  const setScrollToTopAndRefresh = (callback: () => void) => {
    setScrollToTopAndRefreshCallback(() => callback);
  };

  useEffect(() => {
    const fetchUser = async () => {
      // Only call getMe() - this loads your data into myInfo
      // Do NOT call getMyProfile() here as it would pollute profileInfo
      // profileInfo should be reserved for other users only
      await dispatch(getMe());
    };
    fetchUser().then()
  }, []);

  return (
    <ScrollContext.Provider
      value={{ scrollDirection, setScrollDirection, scrollPosition, setScrollPosition, scrollToTopAndRefresh, setScrollToTopAndRefresh }}
    >
      <View style={{ flex: 1 }}>
        <Tabs
          // CRITICAL FIX: This prevents iOS black screen during rapid tab switching
          // See: https://github.com/react-navigation/react-navigation/issues/12755
          detachInactiveScreens={false}
          tabBar={(props) => (
            <CustomBottomTabBar
              {...props}
              onHomePress={scrollToTopAndRefresh}
            />
          )}
          screenOptions={{
            animation: 'shift',
            tabBarActiveTintColor: 'blue',
            tabBarShowLabel: false,
            lazy: true,
            freezeOnBlur: true,
          }}
        >
          <Tabs.Screen
            name="(home)"
            options={{
              headerShown: false,
            }}
          />
          <Tabs.Screen
            name="search"
            options={{
              headerShown: false,
              // Additional iOS optimization for search screen
              lazy: true,
              freezeOnBlur: true,
            }}
          />
          <Tabs.Screen
            name="network"
            options={{
              headerShown: true,
              title: t('network.network1'),
              // Additional iOS optimization for network screen
              lazy: true,
              freezeOnBlur: true,
            }}
          />
          <Tabs.Screen
            name="notifications"
            options={{
             headerShown: true,
            title: t('notifications'),
            // Additional iOS optimization for notifications screen
            lazy: true,
            freezeOnBlur: true,
            }}
          />
          <Tabs.Screen
            name="(profile)"
            options={{
              headerShown: false
            }}
          />
        </Tabs>
      </View>
    </ScrollContext.Provider>
  );
}
