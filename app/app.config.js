const brand = require('./config/brand.json');
const admob = require('./config/admob.json');
const adsOn = require('./config/ads-on');
const eas = require('./config/eas-project.json');

module.exports = () => ({
  name: brand.name,
  slug: brand.slug,
  owner: 'mininas1125s-team',
  version: brand.version,
  platforms: ['ios', 'android'],
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  splash: { image: './assets/splash.png', resizeMode: 'contain', backgroundColor: '#1ba893' },
  ios: {
    bundleIdentifier: brand.id,
    supportsTablet: false,
    infoPlist: { ITSAppUsesNonExemptEncryption: false },
  },
  android: {
    package: brand.id,
    adaptiveIcon: { foregroundImage: './assets/android-foreground.png', backgroundImage: './assets/android-background.png' },
    predictiveBackGestureEnabled: false,
    blockedPermissions: [
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.RECORD_AUDIO',
    ],
  },
  plugins: [
    ...(adsOn
      ? [[
          'react-native-google-mobile-ads',
          {
            androidAppId: admob.android.appId,
            iosAppId: admob.ios.appId,
            delayAppMeasurementInit: true,
            userTrackingUsageDescription: 'This lets us show you more relevant ads. You can still play everything if you say no.',
          },
        ]]
      : []),
    ['expo-build-properties', {
      ios: { deploymentTarget: '16.4' },
      android: {
        extraProguardRules:
          '-keep class * extends androidx.room.RoomDatabase { <init>(); *; }\n-keep class androidx.work.impl.** { *; }\n-keep class androidx.room.** { *; }\n-dontwarn androidx.room.paging.**',
      },
    }],
  ],
  extra: { eas: eas.projectId ? { projectId: eas.projectId } : {} },
});
