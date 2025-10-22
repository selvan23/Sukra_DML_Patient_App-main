/*************************************************
 * ScrollViewDebugger
 * @exports
 * @class ScrollViewDebugger.js
 * Debugging utility for ScrollView tag issues
 *************************************************/

'use strict';

import { YellowBox, LogBox } from 'react-native';

class ScrollViewDebugger {
  static init() {
    // Suppress the specific ScrollView warning temporarily for debugging
    if (LogBox) {
      LogBox.ignoreLogs([
        'Cannot find RCTScrollView with tag',
        'Sending `onScroll` with no listeners registered'
      ]);
    } else if (YellowBox) {
      YellowBox.ignoreWarnings([
        'Cannot find RCTScrollView with tag',
        'Sending `onScroll` with no listeners registered'
      ]);
    }

    // Add a global error handler for ScrollView issues
    const originalConsoleError = console.error;
    console.error = (...args) => {
      const message = args.join(' ');
      if (message.includes('Cannot find RCTScrollView with tag')) {
        console.warn('🚨 ScrollView Debug: Tag issue detected:', ...args);
        console.warn('💡 This usually happens during hot reload or component unmounting');
        console.warn('🔧 Try restarting the app or reload the specific screen');
        
        // Extract tag number if possible
        const tagMatch = message.match(/tag #?(\d+)/);
        if (tagMatch) {
          console.warn(`📍 Problematic tag: ${tagMatch[1]}`);
        }
        
        // Don't call original console.error for this specific error
        // to prevent red screen but still log it
        return;
      }
      originalConsoleError.apply(console, args);
    };
  }

  static logScrollViewMount(componentName, tag) {
    console.log(`📱 ScrollView mounted in ${componentName}`, tag ? `with tag: ${tag}` : '');
  }

  static logScrollViewUnmount(componentName, tag) {
    console.log(`📱 ScrollView unmounted from ${componentName}`, tag ? `with tag: ${tag}` : '');
  }
}

export default ScrollViewDebugger;