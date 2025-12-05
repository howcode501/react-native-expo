
export default {
  expo: {
    scheme: "huddle",
    name: "Huddle",
    slug: "huddle",
    icon: "./assets/icon_android.png",
    version: "8.0.17",
    orientation: "portrait",
    assetBundlePatterns: ["**/*"],
    userInterfaceStyle: "automatic",
    newArchEnabled: true,
    "extra": {
      "eas": {
        "projectId": "383dd893-1ab5-4082-a99e-8321ad795abf"
      }
    },
    plugins: [
      "expo-router",
      "./plugins/withAndroidLargeHeap.js", // Add largeHeap for video compression
      [
        "expo-splash-screen",
        {
          "image": "./assets/images/preview_frame.png",
          "backgroundColor": "#ffffff",
          "resizeMode": "cover",
          "dark": {
            "image": "./assets/images/preview_frame.png",
            "backgroundColor": "#000000",
            "resizeMode": "cover"
          }
        }
      ],
      "expo-localization",
      [
        "expo-image-picker",
        {
          photosPermission: "Allow Huddle to access your photos in order to set a profile picture or to make Publications."
        }
      ],
      "expo-secure-store",
      "expo-web-browser",
      [
        "expo-notifications",
        {
          "icon": "./assets/images/notification_icon.png",
          "color": "#ffffff",
          "defaultChannel": "default",
          "enableBackgroundRemoteNotifications": true
        }
      ],
      [
        "expo-video",
        {
          "supportsBackgroundPlayback": false,
          "supportsPictureInPicture": false
        }
      ]
    ],
    web: {
      "bundler": "metro",
      "output": "static",
      "favicon": "./assets/images/favicon.png"
    },
    android: {
      package: "com.goro12.HuddleForStudents",
      intentFilters: [
        {
          action: "VIEW",
          autoVerify: true,
          data: [
            {
              scheme: "https",
              host: "share.huddle.am",
            },
          ],
          category: ["BROWSABLE", "DEFAULT"],
        }
      ],
      usesCleartextTraffic: true,
      icon: "./assets/icon_android.png",
      versionCode: "184",
      googleServicesFile: "./google-services.json",
    },
    ios: {
      buildNumber: "184",
      associatedDomains: ["applinks:share.huddle.am"],
      bundleIdentifier: "com.goro12.HuddleForStudents",
      icon: "./assets/icon_android.png",
      supportsTablet: false,
      infoPlist: {
        NSAppTransportSecurity: {
          NSAllowsArbitraryLoads: true,
        },
      },
    },
    owner: "goro12",
  
  }
}