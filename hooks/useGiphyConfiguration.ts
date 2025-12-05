import { useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Hook to configure GIPHY service on app startup
 * Uses platform-specific API keys
 */
export const useGiphyConfiguration = () => {
  useEffect(() => {
    // Configure GIPHY service with platform-specific API keys
    const configureGiphy = () => {
      // The API keys are already configured in the giphyService
      // iOS: UA4mD5dL6KJRZedeGP5lUwE5hVyKZ9yN
      // Android: M7mBu3bb79HWbV6cQAVdpalAlswgQMRj
      console.log(`GIPHY configured for ${Platform.OS}`);
    };

    configureGiphy();
  }, []);
};

export default useGiphyConfiguration;