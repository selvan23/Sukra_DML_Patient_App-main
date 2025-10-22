/*************************************************
 * ScrollViewUtils
 * @exports
 * @class ScrollViewUtils.js
 * Utility functions for safe ScrollView handling
 *************************************************/

'use strict';

import { Platform, InteractionManager } from 'react-native';

class ScrollViewUtils {
  
  /**
   * Safely calls scrollTo on a ScrollView ref after ensuring component is mounted
   * @param {Object} scrollViewRef - Reference to the ScrollView
   * @param {Object} options - ScrollTo options
   */
  static safeScrollTo(scrollViewRef, options = {}) {
    if (!scrollViewRef || !scrollViewRef.current) {
      console.warn('ScrollView ref is null, skipping scroll');
      return;
    }

    // Use InteractionManager to ensure the operation happens after animations
    InteractionManager.runAfterInteractions(() => {
      try {
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollTo(options);
        }
      } catch (error) {
        console.warn('ScrollView scrollTo failed:', error.message);
      }
    });
  }

  /**
   * Safely calls scrollToEnd on a ScrollView ref
   * @param {Object} scrollViewRef - Reference to the ScrollView
   * @param {Object} options - ScrollToEnd options
   */
  static safeScrollToEnd(scrollViewRef, options = { animated: true }) {
    if (!scrollViewRef || !scrollViewRef.current) {
      console.warn('ScrollView ref is null, skipping scrollToEnd');
      return;
    }

    InteractionManager.runAfterInteractions(() => {
      try {
        if (scrollViewRef.current) {
          scrollViewRef.current.scrollToEnd(options);
        }
      } catch (error) {
        console.warn('ScrollView scrollToEnd failed:', error.message);
      }
    });
  }

  /**
   * Returns default props that help prevent ScrollView tag issues
   * @returns {Object} Default props for ScrollView
   */
  static getDefaultScrollViewProps() {
    return {
      removeClippedSubviews: false, // Prevents view recycling issues
      keyboardShouldPersistTaps: 'handled',
      showsVerticalScrollIndicator: Platform.OS === 'ios',
      showsHorizontalScrollIndicator: Platform.OS === 'ios',
      // Helps with iOS-specific issues
      ...(Platform.OS === 'ios' && {
        automaticallyAdjustContentInsets: false,
        bounces: true,
        bouncesZoom: false,
        scrollEventThrottle: 16,
      }),
    };
  }

  /**
   * Creates a safe ref callback for ScrollView
   * @param {Function} onRefSet - Callback when ref is set
   * @returns {Function} Ref callback
   */
  static createSafeRef(onRefSet) {
    return (ref) => {
      try {
        if (onRefSet && typeof onRefSet === 'function') {
          onRefSet(ref);
        }
      } catch (error) {
        console.warn('ScrollView ref callback failed:', error.message);
      }
    };
  }
}

export default ScrollViewUtils;