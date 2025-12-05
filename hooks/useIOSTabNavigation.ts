/**
 * DEPRECATED: This hook is no longer needed
 * 
 * The iOS black screen issue in tab navigation was solved by setting:
 * detachInactiveScreens={false} 
 * 
 * See: https://github.com/react-navigation/react-navigation/issues/12755
 * This was a known bug with rapid tab switching when using animations + detachInactiveScreens: true
 */

export const useIOSTabNavigation = () => {
  return {
    handleTabFocus: () => {},
    handleTabBlur: () => {},
    addCleanupTask: () => {},
    removeCleanupTask: () => {},
    cleanup: () => {},
    isActive: true
  };
};