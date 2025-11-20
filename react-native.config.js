module.exports = {
  project: {
    android: {
      sourceDir: 'android',
      packageName: 'com.diagnofirm.patient',
    },
    ios: {
      sourceDir: 'ios',
    },
  },
  dependencies: {
    'react-native-flipper': {
      platforms: {
        ios: null,
      },
    },
    '@react-native-firebase/app': {
      platforms: {
        android: null, // disable Android platform, other platforms will still autolink if available
      },
    },
    '@react-native-firebase/analytics': {
      platforms: {
        android: null, // disable Android platform, other platforms will still autolink if available
      },
    },
    '@react-native-firebase/crashlytics': {
      platforms: {
        android: null, // disable Android platform, other platforms will still autolink if available
      },
    },
    'react-native-onesignal': {
      platforms: {
        android: null, // disable Android platform due to Firebase dependency SSL issues
      },
    },
  },
}