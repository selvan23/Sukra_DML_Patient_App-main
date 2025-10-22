import React, {Component} from 'react';
import {
  Dimensions,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  Alert,
  TouchableOpacity,
  View,
  ImageBackground,
  Platform,
  FlatList,
} from 'react-native';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import Constants from '../util/Constants';
import Utility from '../util/Utility';
import PropTypes from 'prop-types';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import LoadingScreen from './common/LoadingScreen';
import {submitPassword} from '../actions/SetPasswordAction';
// import {Actions} from 'react-native-router-flux';
import {
  setFirmName,
  setFirmNo,
  setProfileImage,
  setMobileNo,
} from '../actions/ConfigAction';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/FontAwesome';
import HTML from 'react-native-render-html';
import { decode } from 'html-entities';
import { setPasswordScreenStyles as styles } from '../styles';
import { navigate } from '../rootNavigation';

const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;

class SetPasswordScreen extends Component {
  constructor(props) {
    super(props);
    this.state = {
      password: '',
      confirmPassword: '',
      otp: '',
      phoneNumber: '',
      passwordToggle: false,
      confirmPasswordToggle: false,
      passwordPolicyToggle: false,
    };
  }

  async componentWillMount() {
    const value1 = await AsyncStorage.getItem(Constants.ASYNC.ASYNC_OTP);
    if (value1) {
      this.setState({otp: value1});
    }
    const value2 = await AsyncStorage.getItem(
      Constants.ASYNC.ASYNC_PHONE_NUMBER,
    );
    if (value2) {
      this.setState({phoneNumber: value2});
    }
  }

  _getData = async () => {
    try {
      const value1 = await AsyncStorage.getItem(Constants.ASYNC.ASYNC_OTP);
      const value2 = await AsyncStorage.getItem(
        Constants.ASYNC.ASYNC_PHONE_NUMBER,
      );
      if (value1 !== null) {
        this.setState({otp: value1});
      }
      if (value2 !== null) {
        this.setState({phoneNumber: value2});
      }
    } catch (e) {
      // error reading value
    }
  };

  static propTypes = {
    isSetPasswordLoading: PropTypes.bool,
    submitPassword: PropTypes.func,
    deviceInfoData: PropTypes.object,
    oneSignalId: PropTypes.string,
    configPasswordPolicy: PropTypes.array,
  };

  render() {
    return this._renderScreens();
  }

  _renderScreens = () => {
    if (this.props.isSetPasswordLoading) {
      return this._screenLoading();
    } else {
      return this._renderSetPasswordMainView();
    }
  };

  _renderSetPasswordMainView = () => {
    return (
      <SafeAreaView style={styles.mainContainer}>
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps={'handled'}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{flexGrow: 1}}
        >
          <View style={styles.bodyContainerTop}>
            <View style={styles.titleView}>
              <Text style={styles.title}>Set Password </Text>
            </View>
          </View>
          <View style={styles.bodyContainerBottom} />
          {this._renderSetPasswordView()}
        </KeyboardAwareScrollView>
      </SafeAreaView>
    );
  };

  _renderSetPasswordView = () => {
    return (
      <View style={styles.registerContainer}>
        <View style={styles.registerInnerView}>
          <View style={{marginHorizontal: 10}}>
            <Image
              resizeMode="contain"
              source={require('../images/Diagnofirm_Logo.png')}
              style={internalStyles.image}
            />
            <Text style={styles.placeholder}>Enter Password</Text>
            <View style={{
              display: 'flex',
              flexDirection: 'row',
              backgroundColor: styles.inputs.backgroundColor,
              alignItems: 'center',
              borderRadius: styles.inputs.borderRadius,
              paddingHorizontal: 8,
            }}>
              <TextInput
                style={[
                  styles.inputs,
                  {
                    // backgroundColor: 'green',
                    flex: 1,
                    marginBottom: 0,
                    padding: 0
                  }]}
                placeholder="Enter the password"
                placeholderTextColor={Constants.COLOR.FONT_HINT}
                value={this.state.password}
                editable={true}
                keyboardType="default"
                underlineColorAndroid="transparent"
                secureTextEntry={!this.state.passwordToggle}
                returnKeyType={'next'}
                onSubmitEditing={() => this.re_enter_password.focus()}
                onChangeText={password => this.setState({password})}
              />
              <Icon
                size={25}
                type={'font-awesome'}
                name={this.state.passwordToggle ? 'eye' : 'eye-slash'}
                color={ this.state.passwordToggle ? '#000' : '#00000055'}
                onPress={() => {
                  this.setState({ passwordToggle: !this.state.passwordToggle })
                }}
                style={{
                  margin: 0,
                  padding: 0,
                  height: 30,
                }}
              />
            </View>
            <Text style={styles.placeholder}>Confirm Password</Text>
            <View style={{
              display: 'flex',
              flexDirection: 'row',
              backgroundColor: styles.inputs.backgroundColor,
              alignItems: 'center',
              borderRadius: styles.inputs.borderRadius,
              paddingHorizontal: 8,
            }}>
              <TextInput
                ref={input => (this.re_enter_password = input)}
                style={[
                  styles.inputs,
                  {
                    flex: 1,
                    marginBottom: 0,
                    padding: 0
                  }]}
                placeholder="Re-enter the password"
                placeholderTextColor={Constants.COLOR.FONT_HINT}
                keyboardType="default"
                secureTextEntry={!this.state.confirmPasswordToggle}
                underlineColorAndroid="transparent"
                value={this.state.confirmPassword}
                autoCapitalize={'none'}
                returnKeyType={'done'}
                onChangeText={confirmPassword => this.setState({confirmPassword})}
                onSubmitEditing={() => {
                  this._validateInputs();
                }}
              />
              <Icon
                size={25}
                type={'font-awesome'}
                name={this.state.confirmPasswordToggle ? 'eye' : 'eye-slash'}
                color={ this.state.confirmPasswordToggle ? '#000' : '#00000055'}
                onPress={() => {
                  this.setState({ confirmPasswordToggle: !this.state.confirmPasswordToggle })
                }}
                style={{
                  margin: 0,
                  padding: 0,
                  height: 30,
                }}
              />
            </View>
            {/* <Text style={styles.link}> */}
              {/* Password must be 10 or more characters and contain at least 1 uppercase, 1 lowercase, 1 number and 1 special character. */}
              {/* {this.props.configPasswordPolicy || ''} */}
            {/* </Text> */}
            {/* <HTML
              baseStyle={styles.link}              
              source={{
                html: this.props.configPasswordPolicy ? decode(this.props.configPasswordPolicy) : ''
              }}
            /> */}
              {console.log('conf pwd pl:', this.props.configPasswordPolicy)}
            {
              // this.props.configPasswordPolicy?.map((policy) => <>
              // </>)
              typeof this.props.configPasswordPolicy === 'object'
              && this.props.configPasswordPolicy?.length > 0
              && <>
              <TouchableOpacity
                onPress={() => {
                  this.setState({ passwordPolicyToggle: !this.state.passwordPolicyToggle })
                }}
              >
                <View style={{
                  display: 'flex',
                  flexDirection: 'row',
                  // alignItems:  Platform.OS === 'android' ? 'baseline' : 'flex-end',
                  alignItems: 'baseline',
                  gap: 6,
                  paddingVertical: 18,
                  paddingBottom: 0,
                }}>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: 'bold',
                      color: this.state.passwordPolicyToggle ? '#000' : '#00000055',
                    }}
                  >Password Policy</Text>
                  <Icon
                    size={16}
                    type={'font-awesome'}
                    name={'info-circle'}
                    color={ this.state.passwordPolicyToggle ? '#000' : '#00000055'}
                    // onPress={() => {
                    //   this.setState({ passwordPolicyToggle: !this.state.passwordPolicyToggle })
                    // }}
                    style={{
                      margin: 0,
                      padding: 0,
                      // height: 30,
                    }}
                  />
                </View>
              </TouchableOpacity>
                {
                  this.state.passwordPolicyToggle
                  && <>
                  <View
                    style={{
                      height: 100,
                      overflow: 'scroll'
                    }}
                  >
                    <FlatList
                      data={this.props.configPasswordPolicy}
                      keyExtractor={(_, idx) => idx}
                      renderItem={(item) => <>
                        <Text style={{ padding: 4, color: 'red', fontWeight: 'bold' }}>{`\u2022 ${item.item}`}</Text>
                      </>}
                    />
                  </View>
                  </>
                }
              </>
            }
            <TouchableOpacity
              onPress={() => {
                this._validateInputs();
              }}>
              <Text style={styles.button}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  _screenLoading = () => {
    return <LoadingScreen />;
  };

  _validateInputs() {
    // if (!this._isValidPassword(this.state.password)) {
    //   Utility.showAlert(
    //     Constants.ALERT.TITLE.ERROR,
    //     Constants.VALIDATION_MSG.VALID_PASSWORD,
    //   );
    // } else if (
    //   this.state.password.trim() !== this.state.confirmPassword.trim()
    // ) {
    //   Utility.showAlert(
    //     Constants.ALERT.TITLE.ERROR,
    //     Constants.VALIDATION_MSG.MATCH_PASSWORD,
    //   );
    // } else {
    //   this._submitClick();
    // }
    if (
      this.state.password.trim() !== this.state.confirmPassword.trim()
    ) {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.MATCH_PASSWORD,
      );
    } else {
      this._submitClick();
    }
  }

  _submitClick() {
    this.props.submitPassword(
      this.state.phoneNumber,
      this.state.otp,
      this.state.password,
      this.props.deviceInfoData.device_id,
      this.props.oneSignalId,
      this.props.deviceInfoData.os_version,
      this.props.deviceInfoData.device_type,
      this.props.deviceInfoData.device_info,
      this.props.deviceInfoData.app_version,
      (isSuccess, response) => {
        if (isSuccess) {
          AsyncStorage.setItem(Constants.ASYNC.ASYNC_LOGIN_SUCCESS, 'true');
          AsyncStorage.setItem(
            Constants.ASYNC.ASYNC_PHONE_NUMBER,
            this.state.phoneNumber,
          );
          AsyncStorage.setItem(
            Constants.ASYNC.ASYNC_PASSWORD,
            this.state.password,
          );
          this.props.setMobileNo(this.state.phoneNumber);
          this.props.setProfileImage(response.User_Image_URL);
          AsyncStorage.setItem(
            Constants.ASYNC.ASYNC_USER_IMAGE_URL,
            response.User_Image_URL,
          );

          if (
            response.Default_Firm_No != null &&
            response.Default_Firm_No.trim().length > 0
          ) {
            this.props.setFirmName(response.Branch_Name);
            this.props.setFirmNo(response.Default_Firm_No);

            AsyncStorage.setItem(
              Constants.ASYNC.ASYNC_DEFAULT_BRANCH_NAME,
              response.Branch_Name,
            );
            AsyncStorage.setItem(
              Constants.ASYNC.ASYNC_DEFAULT_FIRM_NO,
              response.Default_Firm_No,
            );

            // Actions.homeTabBar();
            navigate('homeTabBar');
          } else {
            // Actions.manageBranchScreenLogin({isFromSettings: false});
            navigate('manageBranchScreenLogin', {
              isFromSettings: false,
            });
          }
        }
      },
    );
  }

  /**
   * Password validation function
   * @returns {Boolean} returns true if the param meets below conditions, otherwise false
   * Password must atleast have minimum 10 characterss, 1 Number, 1 Uppercase, 1 Lowercase, 1 special character
   */
  _isValidPassword = password => {
    // return /^.*(?=.{8,})(?=.*\d)((?=.*[a-z]){1}).*$/.test(password);
    return /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*\W).{10,}$/.test(password);
  };
}

const mapStateToProps = (state, props) => {
  const {
    setPasswordState: {isSetPasswordLoading},
    configState: {deviceInfoData, configPasswordPolicy},
    splashState: {oneSignalId},
  } = state;

  return {
    deviceInfoData,
    oneSignalId,
    isSetPasswordLoading,
    configPasswordPolicy,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      submitPassword,
      setFirmName,
      setFirmNo,
      setProfileImage,
      setMobileNo,
    },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(SetPasswordScreen);

const internalStyles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  bodyContainerTop: {
    height: deviceHeight / 3,
    backgroundColor: Constants.COLOR.THEME_COLOR,
    borderBottomEndRadius: 15,
    borderBottomStartRadius: 15,
  },
  bodyContainerBottom: {
    backgroundColor: '#fefefe',
    height: 400,
  },
  registerContainer: {
    position: 'absolute',
    backgroundColor: Constants.COLOR.WHITE_COLOR,
    top: 80,
    left: 20,
    right: 20,
    bottom: 20,
    borderRadius: 10,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 1.0,
    elevation: 6,
  },
  registerInnerView: {
    paddingLeft: 25,
    paddingRight: 25,
    marginTop: 40,
  },
  titleView: {
    flexDirection: 'row',
    margin: 20,
  },
  title: {
    fontSize: Constants.FONT_SIZE.XXL,
    fontWeight: 'bold',
    color: 'black',
    textAlign: 'center',
    flex: 1,
  },
  backImage: {
    width: deviceHeight / 35,
    height: deviceHeight / 35,
  },
  placeholder: {
    marginTop: 10,
    marginLeft: 0,
    marginRight: 0,
    marginBottom: 10,
    fontSize: Constants.FONT_SIZE.SM,
    color: '#404040',
    textAlign: 'left',
    fontWeight: 'bold',
  },
  inputs: {
    height: 50,
    marginLeft: 0,
    marginRight: 0,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#e0e0e0',
    borderRadius: 16,
    overflow: 'hidden',
    borderBottomWidth: 1,
    marginBottom: 20,
    paddingLeft: 10,
    color: 'black',
    fontSize: Constants.FONT_SIZE.SM,
    flexDirection: 'row',
    alignItems: 'center',
  },
  link: {
    fontSize: Constants.FONT_SIZE.S,
    color: Constants.COLOR.BLACK_COLOR,
    textAlign: 'center',
    marginVertical: 15,
  },
  button: {
    marginTop: 10,
    marginBottom: 10,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: Constants.FONT_SIZE.L,
    color: 'black',
    fontWeight: 'bold',
    backgroundColor: Constants.COLOR.THEME_COLOR,
    borderColor: Constants.COLOR.THEME_COLOR,
    width: '100%',
    paddingLeft: 5,
    paddingRight: 5,
    paddingTop: 13,
    paddingBottom: 13,
    borderRadius: 15,
    borderBottomWidth: 0,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  image: {
    marginTop: 0,
    marginBottom: 20,
    alignSelf: 'center',
    width: deviceHeight * (7 / 10),
    height: deviceHeight * (4 / 28),
    objectFit: 'contain'
  },
});
