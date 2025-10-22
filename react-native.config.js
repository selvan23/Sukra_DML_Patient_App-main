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
  },
}