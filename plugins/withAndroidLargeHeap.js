const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * Expo config plugin to add android:largeHeap="true" to AndroidManifest.xml
 * This increases the app's heap size from ~256MB to ~512MB on Android
 * 
 * Required for: Video compression, large image processing
 * Side effects: Slightly longer app startup (~50-100ms), uses more device memory when needed
 * 
 * References:
 * - https://github.com/ivpusic/react-native-image-crop-picker/issues/2037
 * - https://github.com/bamlab/react-native-image-resizer/issues/97
 * - https://developer.android.com/guide/topics/manifest/application-element#largeHeap
 */
const withAndroidLargeHeap = (config) => {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;

    // Find the <application> tag
    const application = androidManifest.manifest.application[0];

    if (application) {
      // Add largeHeap attribute
      application.$['android:largeHeap'] = 'true';
      
      // Also add hardwareAccelerated for better video processing performance
      application.$['android:hardwareAccelerated'] = 'true';
      
      console.log('✅ Added android:largeHeap="true" and android:hardwareAccelerated="true" to AndroidManifest');
    } else {
      console.warn('⚠️ Could not find <application> tag in AndroidManifest');
    }

    return config;
  });
};

module.exports = withAndroidLargeHeap;
