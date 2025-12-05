const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function withMIUIConfig(config) {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    
    // Add MIUI-specific permissions
    const permissions = [
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.WRITE_SETTINGS',
      'android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
      'miui.permission.USE_INTERNAL_GENERAL_API',
    ];
    
    permissions.forEach(permission => {
      if (!androidManifest.manifest['uses-permission']?.some(p => p.$?.['android:name'] === permission)) {
        androidManifest.manifest['uses-permission'] = androidManifest.manifest['uses-permission'] || [];
        androidManifest.manifest['uses-permission'].push({
          $: { 'android:name': permission }
        });
      }
    });
    
    // Configure application for MIUI
    if (androidManifest.manifest.application) {
      const application = androidManifest.manifest.application[0];
      
      // Enable hardware acceleration
      application.$['android:hardwareAccelerated'] = 'true';
      
      // Disable MIUI optimization
      application.$['android:largeHeap'] = 'true';
      application.$['android:requestLegacyExternalStorage'] = 'true';
    }
    
    return config;
  });
};