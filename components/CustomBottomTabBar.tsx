import HomeIcon from '@/assets/svg/home';
import HomeActiveIcon from '@/assets/svg/home-active';
import NetworkIcon from '@/assets/svg/network';
import NetworkFilledIcon from '@/assets/svg/network-filled';
import NotificationIcon from '@/assets/svg/notification';
import NotificationFilled from '@/assets/svg/notification-filled';
import SearchIcon from '@/assets/svg/search';
import SearchActiveIcon from '@/assets/svg/search-filled';
import { Colors } from '@/constants/Colors';
 
import { useAppSelector } from '@/hooks/redux/useRedux';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { SmartImageSmall } from '@/utils/imageUtils/smartImageSmall';
// Removed TabSwitchManager - using React Native's built-in navigation handling
 
import { selectMyInfo } from '@/redux/slices/ProfileSlice/ProfileSlice';
 
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { CommonActions } from '@react-navigation/native';
import { FC, useCallback } from 'react';
import { Platform, TouchableOpacity, useColorScheme, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

interface CustomBottomTabBarProps extends BottomTabBarProps {
  animatedStyle?: any;
  onHomePress?: () => void;
}

// Define a type for all icon components
interface IconProps {
  color: string;
  width: number;
  height: number;
  borderColor?: string;
  borderWidth?: number;
}

type IconComponentType = FC<IconProps>;

const ProfileAvatar: IconComponentType = (props) => {
  const user = useAppSelector(selectUser);
  const avatar = user?.avatar;

  return (
    <View
      style={{
        width: 25,
        height: 25,
        borderRadius: 100,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <SmartImageSmall imgKey={avatar} width={25} height={25} />
    </View>
  );
};

const getTabKey = (routeName: string) => {
  // Map possible route names to icon keys
  if (routeName === '(home)') return 'home';
  if (routeName === '(profile)') return 'profile';
  return routeName;
};

const icons: Record<
  string,
  { active: IconComponentType; inactive: IconComponentType }
> = {
  home: {
    active: HomeActiveIcon as IconComponentType,
    inactive: HomeIcon as IconComponentType,
  },
  search: {
    active: SearchActiveIcon as IconComponentType,
    inactive: SearchIcon as IconComponentType,
  },
  network: {
    active: NetworkFilledIcon as IconComponentType,
    inactive: NetworkIcon as IconComponentType,
  },
  notifications: {
    active: NotificationFilled as IconComponentType,
    inactive: NotificationIcon as IconComponentType,
  },
  profile: {
    active: ProfileAvatar,
    inactive: ProfileAvatar,
  },
};

export const CustomBottomTabBar = ({
  state,
  descriptors,
  navigation,
  animatedStyle,
  onHomePress,
}: CustomBottomTabBarProps) => {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme() ?? 'dark';
  const myInfo = useSelector(selectMyInfo);
  
  // Aggressive navigation reset for profile tab to ensure clean stack
  const debouncedNavigate = useCallback((routeName: string, tabKey: string, isFocused: boolean) => {
    if (isFocused) return; // Don't navigate to already focused tab
    
    try {
      // Aggressive handling for profile tab - completely reset the navigation stack
      if (tabKey === 'profile') {
        // First, dispatch a reset action to clear the entire profile stack
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: routeName }],
          })
        );
        // Then navigate to the specific profile page after a brief delay
        // setTimeout(() => {
        //   router.replace('/(main)/(profile)/userProfile/UserProfile');
        // }, 100);
      } else {
        navigation.navigate(routeName);
      }
    } catch (error) {
      console.error('[CustomBottomTabBar] Navigation error:', error);
    }
  }, [navigation])

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          bottom: 0,
          left: 0,
          paddingBottom: Platform.OS === 'ios' ? insets.bottom : insets.bottom + 10,
          paddingTop: 12,
          right: 0,
          backgroundColor: Colors[colorScheme].boxBackgroundColor,
          flexDirection: 'row',
          justifyContent: 'space-around',
          alignItems: 'center',
          // Subtle shadow for visual separation
          shadowColor: Colors[colorScheme].textColor,
          shadowOffset: {
            width: 0,
            height: -1,
          },
          shadowOpacity: 0.05,
          shadowRadius: 4,
          elevation: 4, // For Android
        },
        // Only apply animatedStyle if it exists
        animatedStyle,
      ]}
    >
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          const tabKey = getTabKey(route.name);
          
          // Prevent navigation if event was prevented
          if (event.defaultPrevented) {
            return;
          }
          
          // If this is the home tab and it's already focused, trigger scroll to top and refresh
          if (tabKey === 'home' && isFocused && onHomePress) {
            onHomePress();
            return;
          }
          
          // Use debounced navigation for all other cases
          debouncedNavigate(route.name, tabKey, isFocused);
        };

        const tabKey = getTabKey(route.name);
        const iconSet = icons[tabKey as keyof typeof icons];
        
        // Skip rendering if no icon set found for this route
        if (!iconSet) {
          return null;
        }
        
        const IconComponent = isFocused ? iconSet.active : iconSet.inactive;
        const isProfile = tabKey === 'profile';

        const showBadge =
          (tabKey === 'network' && myInfo?.has_friend_request) ||
          (tabKey === 'notifications' && myInfo?.unread_notifs);

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            style={{ alignItems: 'center', gap: 2, flexGrow: 1 }}
          >
            <View>
              <IconComponent
                color={Colors[colorScheme].textColor}
                width={24}
                height={24}
                borderColor={
                  isProfile && isFocused
                    ? Colors[colorScheme].textColor
                    : undefined
                }
                borderWidth={isProfile && isFocused ? 1 : 0}
              />
              {showBadge && (
                <View
                  style={{
                    position: 'absolute',
                    top: 30,
                    right: 8,
                    width: 6,
                    height: 6,
                    borderRadius: 4,
                    backgroundColor: 'red',
                  }}
                />
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </Animated.View>
  );
};
