import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

const BackHandlerStatus = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [backPressCount, setBackPressCount] = useState(0);

  useEffect(() => {
    setIsLoaded(true);
    console.log('🟢 BackHandlerStatus component loaded - NEW CODE IS WORKING!');
  }, []);

  const testPress = () => {
    setBackPressCount(count => count + 1);
    console.log('🔵 Test button pressed:', backPressCount + 1);
  };

  return (
    <View style={{
      position: 'absolute',
      top: 40,
      left: 20,
      backgroundColor: isLoaded ? 'green' : 'red',
      padding: 8,
      borderRadius: 5,
      zIndex: 1000,
      minWidth: 120
    }}>
      <Text style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}>
        NEW CODE: {isLoaded ? 'LOADED ✅' : 'NOT LOADED ❌'}
      </Text>
      <TouchableOpacity onPress={testPress} style={{ marginTop: 5 }}>
        <Text style={{ color: 'white', fontSize: 8, textAlign: 'center' }}>
          Test: {backPressCount}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default BackHandlerStatus;