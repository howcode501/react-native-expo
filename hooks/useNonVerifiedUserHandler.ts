import { useWarningBottomSheetContext } from "@/app/_layout";
import WarningFilled from "@/assets/svg/warning-filled"; // Adjust the import path as needed
import { useAppSelector } from "@/hooks/redux/useRedux";
import { selectUser } from "@/redux/slices/ProfileSlice/ProfileSlice";
import { setGlobalWarningHandler } from "@/utils/errorHandlers";
import { router } from "expo-router";
import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Keyboard } from 'react-native';

/**
 * Hook to set up the global warning handler for non-verified user errors
 * This should be used in a top-level component that has access to the warning context
 */
export const useNonVerifiedUserHandler = () => {
  const { openWarning } = useWarningBottomSheetContext();
  const user = useAppSelector(selectUser);
  const { t } = useTranslation();

  useEffect(() => {
    const warningHandler = (errorUser: any) => {
      // Dismiss keyboard first to ensure clean UI
      Keyboard.dismiss();
      
      // Use the current user from Redux if available, otherwise use data from error
      const currentUser = user || errorUser;
      
      openWarning({
        icon: React.createElement(WarningFilled, { width: 76, height: 76 }),
        title: t('verification.title'),
        description: currentUser.verification_status === 'pending' 
          ? t('verification.pending_description') 
          : t('verification.not_verified_description'),
        buttonText: currentUser.verification_status === 'pending' ? t('verification.got_it') : t('verification.verify_now'),
        onButtonPress: () => {
          
          // Add navigation logic here if needed
          currentUser.verification_status === 'non_verified' && router.push("/account-verification")
        }
      });
    };

    setGlobalWarningHandler(warningHandler);

    // Cleanup on unmount
    return () => {
      setGlobalWarningHandler(null);
    };
  }, [openWarning, user, t]);
};