// Debug component to test back navigation
import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useNavigation, useNavigationState } from '@react-navigation/native';
import { navigationRef } from '../../rootNavigation';

const BackNavigationTest = () => {
  const navigation = useNavigation();
  const navigationState = useNavigationState(state => state);

  const testNavigation = () => {
    const currentRoute = navigationRef.getCurrentRoute();
    const globalState = navigationRef.getState();
    
    Alert.alert(
      'Navigation Debug Info',
      `Current Route: ${currentRoute?.name}\n` +
      `Can Go Back (local): ${navigation.canGoBack()}\n` +
      `Can Go Back (global): ${navigationRef.canGoBack()}\n` +
      `Stack Index: ${globalState?.index}\n` +
      `Routes Count: ${globalState?.routes?.length || 0}\n` +
      `Route Names: ${globalState?.routeNames?.join(', ') || 'None'}`,
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={{ padding: 20, backgroundColor: 'lightblue', margin: 10, borderRadius: 8 }}>
      <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 10 }}>
        🔍 Back Navigation Debug
      </Text>
      <Text style={{ fontSize: 12, marginBottom: 10, color: '#333' }}>
        Current: {navigationState?.routes?.[navigationState?.index]?.name || 'Unknown'}
      </Text>
      <TouchableOpacity 
        onPress={testNavigation}
        style={{ 
          backgroundColor: 'blue', 
          padding: 10, 
          borderRadius: 5,
          marginBottom: 10 
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center' }}>
          📊 Show Navigation Info
        </Text>
      </TouchableOpacity>
      <TouchableOpacity 
        onPress={() => navigation.goBack()}
        style={{ 
          backgroundColor: 'green', 
          padding: 10, 
          borderRadius: 5 
        }}
      >
        <Text style={{ color: 'white', textAlign: 'center' }}>
          ⬅️ Manual Go Back
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default BackNavigationTest;