/*************************************************
 * SukraasLIS
 * @exports
 * @class LabTestScreen.js
 * @extends Component
 * Created by Abdul Rahman on 18/05/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, {Component} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  Platform,
  TouchableOpacity,
  Linking,
} from 'react-native';
import PropTypes from 'prop-types';

import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';

import Constants from '../../util/Constants';
import Utility from '../../util/Utility';
import CardView from 'react-native-cardview';
import {Avatar, Card} from 'react-native-elements';
import Spinner from 'react-native-spinkit';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
// import {Actions} from 'react-native-router-flux';
import {getNotificationCount} from '../../actions/NotificationActions';

const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;

class DashboardScreen extends Component {
  static propTypes = {
    isPageLoading: PropTypes.bool,
    getNotificationCount: PropTypes.func,
  };

  constructor(props) {
    super(props);
  }

  componentDidMount() {
    this.getNotificationCountAPI();

    if (this.timer === undefined) {
      this.timer = setInterval(() => this.getNotificationCountAPI(), 1000 * 30);
    } else {
      clearInterval(this.timer);
    }
  }

  async getNotificationCountAPI() {
    this.props.getNotificationCount(this.props.mobileNo);
  }

  componentWillUnmount() {
    clearInterval(this.timer);
  }

  shouldComponentUpdate(nextProps, nextState) {
    return this.props !== nextProps || this.state !== nextState;
  }

  /**
   * Renders Splash Screen Design
   */
  render() {
    return (
      <View style={styles.container}>
        {
          //toolbar starts
        }
        <View style={styles.toolbar}>
          <TouchableOpacity onPress={this.toggle}>
            <View style={styles.backImage} />
          </TouchableOpacity>
          <Text style={styles.toolbarTitleText} numberOfLines={1}>
            Dashboard
          </Text>

          <View style={styles.toolbarRightImage}>
            <Image
              style={styles.avatar}
              resizeMode="contain"
              source={require('../../images/SignoutSideMenu.png')}
            />
          </View>
        </View>
        {
          //toolbar ends
        }

        <View
          style={{
            flex: 1,
            marginTop: 80,
            backgroundColor: 'white',
            padding: deviceHeight * (1 / 35),
          }}>
          <View style={{position: 'absolute', top: -40, left: 10, right: 10}}>
            <CardView cardElevation={4} cardMaxElevation={4} cornerRadius={10}>
              <View
                style={{
                  backgroundColor: 'white',
                  paddingHorizontal: 20,
                  paddingVertical: 10,
                  borderRadius: 10,
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                <Avatar
                  rounded
                  size="medium"
                  source={{
                    uri:
                      'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                  }}
                />

                <View style={{flex: 1, marginLeft: 20}}>
                  <Text
                    style={{
                      fontSize: Constants.FONT_SIZE.MS,
                      color: Constants.COLOR.FONT_COLOR,
                    }}>
                    Welcome,
                  </Text>
                  <Text
                    style={{
                      fontSize: Constants.FONT_SIZE.M,
                      marginTop: 5,
                      marginLeft: 5,
                      color: Constants.COLOR.FONT_COLOR,
                    }}>
                    Jagadish Sellamuthu
                  </Text>
                  <Text
                    style={{
                      fontSize: Constants.FONT_SIZE.S,
                      marginTop: 2,
                      marginLeft: 5,
                      color: Constants.COLOR.FONT_HINT,
                    }}>
                    Last login 05 Nov 2019 10.20 AM
                  </Text>
                </View>
              </View>
            </CardView>
          </View>
        </View>
      </View>
    );
  }
}

const mapStateToProps = (state, props) => {
  //props can be called as ownProps
  const {
    signInState: {isPageLoading},
  } = state;

  return {
    loginState: state.loginState,
    isPageLoading,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      // checkNetworkConnection,
      getNotificationCount,
    },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DashboardScreen);

// define your styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Constants.COLOR.THEME_COLOR,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: deviceHeight / 100,
  },
  toolbarTitleText: {
    flex: 8,
    fontSize: Constants.FONT_SIZE.XL,
    color: 'white',
    padding: 10,
  },
  backImage: {
    height: deviceHeight / 35,
    width: deviceHeight / 35,
    marginLeft: deviceHeight / 35,
  },
  toolbarRightImage: {
    height: deviceHeight / 20,
    width: deviceHeight / 20,
    marginRight: deviceHeight / 35,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: deviceHeight / 25,
    height: deviceHeight / 25,
    tintColor: Constants.COLOR.THEME_COLOR_2,
  },
});
