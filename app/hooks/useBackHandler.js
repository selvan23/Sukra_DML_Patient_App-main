import React, { useEffect, useRef } from 'react';
import { BackHandler, ToastAndroid, Alert } from 'react-native';
import { navigationRef } from '../rootNavigation';

// Simple BackHandler Hook for React Native 0.79.0
const useBackHandler = () => {
  const exitApp = useRef(0);

  useEffect(() => {
    // Show visual confirmation that BackHandler is being registered
    ToastAndroid.show('🎯 BackHandler Registered!', ToastAndroid.SHORT);
    console.log('🎯 Registering BackHandler');

    const backAction = () => {
      console.log('🚀 BackHandler: Button pressed');
      
      // Show visual feedback that back button was pressed
      ToastAndroid.show('🔴 Back Button Pressed!', ToastAndroid.SHORT);
      
      if (!navigationRef.isReady()) {
        console.log('❌ Navigation not ready');
        Alert.alert('Debug', 'Navigation not ready');
        return false;
      }

      const canGoBack = navigationRef.canGoBack();
      const currentRoute = navigationRef.getCurrentRoute();
      
      console.log('📱 Current route:', currentRoute?.name);
      console.log('🔄 Can go back:', canGoBack);

      // Show debug info
      Alert.alert(
        'BackHandler Debug', 
        `Route: ${currentRoute?.name}\nCan go back: ${canGoBack}`,
        [
          { text: 'Go Back', onPress: () => canGoBack && navigationRef.goBack() },
          { text: 'Exit', onPress: () => BackHandler.exitApp() },
          { text: 'Cancel' }
        ]
      );

      // Try to go back in navigation
      if (canGoBack) {
        console.log('✅ Going back');
        navigationRef.goBack();
        return true;
      }

      // Handle exit with double tap
      if (exitApp.current === 0) {
        console.log('⚠️ First back press - showing exit warning');
        exitApp.current = 1;
        ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
        
        setTimeout(() => {
          exitApp.current = 0;
        }, 2000);
        
        return true;
      }
      
      console.log('🔴 Exiting app');
      BackHandler.exitApp();
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    
    return () => {
      console.log('🧹 Removing BackHandler');
      backHandler.remove();
    };
  }, []);
};

export default useBackHandler;