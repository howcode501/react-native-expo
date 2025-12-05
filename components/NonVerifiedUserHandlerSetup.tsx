import { useNonVerifiedUserHandler } from '@/hooks/useNonVerifiedUserHandler';

/**
 * Component that sets up the global non-verified user error handler
 * This component should be used inside the WarningBottomSheetContext.Provider
 */
export const NonVerifiedUserHandlerSetup = () => {
  useNonVerifiedUserHandler();
  return null; // This component doesn't render anything
};