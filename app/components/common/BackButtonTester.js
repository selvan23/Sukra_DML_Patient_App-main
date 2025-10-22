// Simple test component to verify back button behavior
import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { navigationRef } from '../../rootNavigation';

const BackButtonTester = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const showNavigationInfo = () => {
    const state = navigationRef.getState();
    const currentRoute = navigationRef.getCurrentRoute();
    
    Alert.alert(
      'Navigation Info',
      `Current Screen: ${route.name}\n` +
      `Global Current: ${currentRoute?.name}\n` +
      `Can Go Back: ${navigationRef.canGoBack()}\n` +
      `Stack Index: ${state?.index}\n` +
      `Routes: ${state?.routes?.length || 0}\n` +
      `Route Names: ${state?.routeNames?.join(', ') || 'None'}`,
      [{ text: 'OK' }]
    );
  };

  const testGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      Alert.alert('Info', 'Cannot go back from this screen');
    }
  };

  return (
    <View style={{
      position: 'absolute',
      bottom: 20,
      right: 20,
      backgroundColor: 'rgba(0,0,0,0.8)',
      padding: 10,
      borderRadius: 8,
      minWidth: 120
    }}>
      <Text style={{ color: 'white', fontSize: 12, marginBottom: 5, textAlign: 'center' }}>
        Back Test
      </Text>
      <TouchableOpacity 
        onPress={showNavigationInfo}
        style={{ 
          backgroundColor: '#007AFF', 
          padding: 8, 
          borderRadius: 4,
          marginBottom: 5
        }}
      >
        <Text style={{ color: 'white', fontSize: 10, textAlign: 'center' }}>
          📊 Info
        </Text>
      </TouchableOpacity>
      <TouchableOpacity 
        onPress={testGoBack}
        style={{ 
          backgroundColor: '#34C759', 
          padding: 8, 
          borderRadius: 4
        }}
      >
        <Text style={{ color: 'white', fontSize: 10, textAlign: 'center' }}>
          ⬅️ Test Back
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default BackButtonTester;