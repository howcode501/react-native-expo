const { withPlugins, AndroidConfig, withAndroidManifest } = require('@expo/config-plugins');

/**
 * Plugin to configure ffmpeg-kit-react-native for Expo
 */
const withFFmpegKit = (config) => {
  // Android configuration
  config = withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    
    // Add necessary permissions if needed
    // FFmpeg might need these permissions for file access
    
    return config;
  });

  // Add gradle configuration for ffmpeg-kit package selection
  config = withAndroidGradleConfig(config);

  return config;
};

/**
 * Add ffmpeg-kit package configuration to android/build.gradle
 */
const withAndroidGradleConfig = (config) => {
  return {
    ...config,
    android: {
      ...config.android,
      gradleProperties: {
        ...config.android?.gradleProperties,
        // This will be added to gradle.properties or build.gradle
      },
    },
  };
};

module.exports = withFFmpegKit;
