import { useUpdateContext } from '@/contexts/UpdateContext';
import { useNavigationState } from '@/hooks/useNavigationState';
import { selectUser } from '@/redux/slices/ProfileSlice/ProfileSlice';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { useSelector } from 'react-redux';

interface UpdateManagerProps {
  updateBottomSheetRef: React.RefObject<BottomSheetModal>;
}

export const UpdateManager: React.FC<UpdateManagerProps> = ({ 
  updateBottomSheetRef 
}) => {
  const user = useSelector(selectUser);
  const { shouldShowUpdate, strictUpdate, checkForUpdate, setShouldShowUpdate } = useUpdateContext();
  const { navigationState } = useNavigationState();
  const router = useRouter();
  const pathname = usePathname();
  const hasCheckedRef = useRef(false);

  useEffect(() => {
    // Only check for updates after navigation is ready and user is logged in
    if (user && navigationState.isReady && !hasCheckedRef.current) {
      const currentVersion = Platform.OS === 'android' ? user.current_version_android : user.current_version;
      
      if (currentVersion && user.strict_update) {
        hasCheckedRef.current = true;
        checkForUpdate(currentVersion, user.strict_update);
      }
    }
  }, [user, checkForUpdate, navigationState.isReady]);

  useEffect(() => {
    // Only show update UI when user is on main app screens (not on index or registration or already on update screen)
    if (shouldShowUpdate && navigationState.isReady && pathname !== '/' && !pathname.includes('registration') && pathname !== '/strict-update') {
      if (strictUpdate) {
        // Navigate to strict update screen
        router.replace('/strict-update');
      } else {
        // Show bottom sheet after a small delay to ensure UI is stable
        setTimeout(() => {
          updateBottomSheetRef.current?.present();
        }, 1000);
      }
    }
  }, [shouldShowUpdate, strictUpdate, router, navigationState.isReady, pathname]);

  return null;
};