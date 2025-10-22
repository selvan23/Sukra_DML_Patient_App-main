/*************************************************
 * SafeScrollView
 * @exports
 * @class SafeScrollView.js
 * @extends Component
 * A wrapper component to handle ScrollView tag issues safely
 *************************************************/

'use strict';

import React, { Component } from 'react';
import { ScrollView } from 'react-native';

class SafeScrollView extends Component {
  constructor(props) {
    super(props);
    this.scrollViewRef = null;
  }

  componentWillUnmount() {
    // Clear any references to avoid tag mismatch errors
    this.scrollViewRef = null;
  }

  setScrollViewRef = (ref) => {
    this.scrollViewRef = ref;
  };

  scrollTo = (options) => {
    if (this.scrollViewRef) {
      this.scrollViewRef.scrollTo(options);
    }
  };

  scrollToEnd = (options) => {
    if (this.scrollViewRef) {
      this.scrollViewRef.scrollToEnd(options);
    }
  };

  render() {
    return (
      <ScrollView
        {...this.props}
        ref={this.setScrollViewRef}
        removeClippedSubviews={false} // This helps prevent tag issues
        keyboardShouldPersistTaps="handled" // Better keyboard handling
      >
        {this.props.children}
      </ScrollView>
    );
  }
}

export default SafeScrollView;