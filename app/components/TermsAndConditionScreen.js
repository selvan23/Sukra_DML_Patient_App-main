/*************************************************
 * SukraasLIS
 * @exports
 * @class TermsAndConditionScreen.js
 * @extends Component
 * Created by Shankar on 17/12/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, {Component} from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  Linking,
  ScrollView,
  Platform,
} from 'react-native';
import Constants from '../util/Constants';
import Utility from '../util/Utility';
import ButtonBack from './common/ButtonBack';
// import {Actions} from 'react-native-router-flux';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import {callTermsAndConditionInfo} from '../actions/TermsAndConditionAction';
import HTML from 'react-native-render-html';
import PropTypes from 'prop-types';
import LoadingScreen from './common/LoadingScreen';
import { nativationPop } from '../rootNavigation';
import WebView from 'react-native-webview';

const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;

class TermsAndConditionScreen extends Component {
  static propTypes = {
    isTermsScreenLoading: PropTypes.bool,
    arrTermsInfo: PropTypes.object,
    callTermsAndConditionInfo: PropTypes.func,
  };
  constructor() {
    super();
    this.state = {
      id: '',
      btnBackDisabled: false,
      termsAndConditions: this.props?.arrTermsInfo?.Terms_And_Conditions || '',
    };
  }

  _renderContentView() {
    return (
      <View style={{marginHorizontal: 10}}>
        <HTML
          source={{
            html: this.props.arrTermsInfo.Terms_And_Conditions,
          }}
        />
        {/* <Text>
          {this.props.arrTermsInfo.Terms_And_Conditions?.replace('/(<([^>]+)>)/ig', '')}
        </Text> */}
        {/* <Text style={[styles.textView, { marginTop: 5 }]}>
          {this.props.arrTermsInfo.Client_Location}
        </Text>
        <Text style={styles.textView}>
          {this.props.arrTermsInfo.Client_Email_Id}
        </Text>
        <TouchableOpacity onPress={() => this.__callWebUrl()}>
          <Text style={[styles.textViewLink]}>
            {this.props.arrTermsInfo.Client_Web_Address}
          </Text>
        </TouchableOpacity> */}
      </View>
    );
  }

  __callWebUrl = () => {
    var url = this.props.arrTermsInfo.Client_Web_Address.includes('http')
      ? this.props.arrTermsInfo.Client_Web_Address
      : 'http://' + this.props.arrTermsInfo.Client_Web_Address;
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Utility.showAlert(Constants.VALIDATION_MSG.NO_DATA_FOUND);
      }
    });
  };

  _renderButton = () => {
    return (
      <TouchableOpacity
        disabled={this.state.btnBackDisabled}
        onPress={() => {
          this.setState({
            btnBackDisabled: true,
          });
          // Actions.pop();
          nativationPop();
          setTimeout(() => {
            this.setState({
              btnBackDisabled: false,
            });
          }, 1000);
        }}>
        <ButtonBack />
      </TouchableOpacity>
    );
  };

  _renderScreens = () => {
    return (
      <View style={styles.container}>
        <KeyboardAwareScrollView
            keyboardShouldPersistTaps={'handled'}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{flexGrow: 1}}
        >
          {/* {this._renderMainLogo()} */}
          {/* <Text
            style={{ fontSize: Constants.FONT_SIZE.XXXL, textAlign: 'center' }}>
            {this.props.arrTermsInfo.Client_Name}
          </Text> */}
          {this._renderContentView()}
        </KeyboardAwareScrollView>
        <View style={styles.backButtonView}>{this._renderButton()}</View>
      </View>
    );
  };

  _renderMainLogo = () => {
    if (this.props.arrTermsInfo.Client_Logo !== '') {
      console.log('');
      return (
        <Image
          source={{uri: this.props.arrTermsInfo.Client_Logo}}
          resizeMode={'contain'}
          style={styles.imageLogo}
        />
      );
    } else {
      return <View />;
    }
  };
  componentDidMount() {
    this.props.callTermsAndConditionInfo();

    console.log('terms and conditions did mount');
    const regex = '/(<([^>]+)>)/ig';
    if (
      typeof this.props.arrTermsInfo.Terms_And_Conditions === 'string'
      && this.props.arrTermsInfo.Terms_And_Conditions !== ''
    ) {
      const htmlStrippedString = this.props.arrTermsInfo?.Terms_And_Conditions?.replace(regex, '');
      console.log('stripped string', htmlStrippedString);
      this.setState({
        termsAndConditions: htmlStrippedString,
      });
    }
  }
  render() {
    if (this.props.isTermsScreenLoading) {
      return <LoadingScreen />;
    } else {
      if (this.props.arrTermsInfo.hasOwnProperty('Terms_And_Conditions')) {
        return this._renderScreens();
      } else {
        return (
          <View style={{flex: 1}}>
            <View
              style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
              <Text style={{padding: 20}}>No Data found!</Text>
            </View>
            <View style={[styles.backButtonView, {justifyContent: 'flex-end'}]}>
              <TouchableOpacity
                disabled={this.state.btnBackDisabled}
                onPress={() => {
                  this.setState({
                    btnBackDisabled: true,
                  });
                  // Actions.pop();
                  nativationPop();
                  setTimeout(() => {
                    this.setState({
                      btnBackDisabled: false,
                    });
                  }, 1000);
                }}>
                <ButtonBack />
              </TouchableOpacity>
            </View>
          </View>
        );
      }
    }
  }
}
const mapStateToProps = (state, props) => {
  const {
    termsScreenState: {isTermsScreenLoading, arrTermsInfo},
  } = state;

  return {
    isTermsScreenLoading,
    arrTermsInfo,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      callTermsAndConditionInfo,
    },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(TermsAndConditionScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tableViewContainer: {
    flex: 1,
    padding: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonView: {
    alignSelf: 'flex-start',
    marginVertical: 20,
    marginLeft: 10,
  },
  textView: {
    paddingTop: 5,
    fontSize: Constants.FONT_SIZE.SM,
  },
  textViewLink: {
    flex: 1,
    width: '100%',
    textAlign: 'center',
    // backgroundColor: '#FFA500',
    backgroundColor: Constants.COLOR.THEME_COLOR,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 10,
    marginVertical: 20,
    fontSize: Constants.FONT_SIZE.L,
    padding: 20,
    color: 'white',
  },
  imageLogo: {
    alignSelf: 'center',
    width: deviceHeight * (5 / 15),
    height: deviceHeight * (3 / 20),
  },
});
