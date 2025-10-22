import React from 'react';
import { View, TouchableOpacity, Text, Alert } from 'react-native';
import { navigationRef } from '../../rootNavigation';

const BackTestButton = () => {
  const showNavigationState = () => {
    if (!navigationRef.isReady()) {
      Alert.alert('Navigation', 'Navigation not ready');
      return;
    }

    const state = navigationRef.getState();
    const currentRoute = navigationRef.getCurrentRoute();
    
    Alert.alert(
      'Navigation State',
      `Current: ${currentRoute?.name}\n` +
      `Can Go Back: ${navigationRef.canGoBack()}\n` +
      `Index: ${state?.index}\n` +
      `Routes: ${state?.routes?.length}`,
      [
        { text: 'Manual Back', onPress: () => navigationRef.goBack() },
        { text: 'OK' }
      ]
    );
  };

  return (
    <TouchableOpacity
      onPress={showNavigationState}
      style={{
        position: 'absolute',
        top: 50,
        right: 20,
        backgroundColor: 'red',
        padding: 10,
        borderRadius: 5,
        zIndex: 1000
      }}
    >
      <Text style={{ color: 'white', fontSize: 12 }}>
        TEST BACK
      </Text>
    </TouchableOpacity>
  );
};

export default BackTestButton;