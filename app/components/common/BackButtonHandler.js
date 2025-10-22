// components/common/BackButtonHandler.js
import { useEffect, useRef } from 'react';
import { BackHandler, ToastAndroid, Platform } from 'react-native';
import { useNavigation, useNavigationState } from '@react-navigation/native';

const BackButtonHandler = () => {
  const navigation = useNavigation();
  const lastBackPress = useRef(0);
  
  // Get the current navigation state
  const navigationState = useNavigationState(state => state);

  useEffect(() => {
    const onBackPress = () => {
      // Check if we can go back in the navigation stack
      if (navigation.canGoBack()) {
        navigation.goBack();
        return true; // prevent app exit
      }

      // We're at the root screen, handle double press to exit
      const currentTime = Date.now();
      if (currentTime - lastBackPress.current < 2000) {
        // Double press detected, exit app
        BackHandler.exitApp();
        return true;
      }

      // First press, show toast message
      lastBackPress.current = currentTime;
      if (Platform.OS === 'android') {
        ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
      }
      return true; // prevent immediate exit
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () => subscription.remove();
  }, [navigation]);

  return null; // this component renders nothing
};

export default BackButtonHandler;
