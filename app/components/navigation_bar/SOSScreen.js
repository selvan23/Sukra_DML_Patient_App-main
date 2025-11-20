/* eslint-disable no-undef */
/*************************************************
 * SukraasLIS
 * @exports
 * @class SOSScreen.js
 * @extends Component
 * Created by Sankar on 25/05/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, { Component } from 'react';
import {
  Text,
  View,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import LoadingScreen from '../common/LoadingScreen';
import Constants from '../../util/Constants';
import Utility from '../../util/Utility';
// import { Actions } from 'react-native-router-flux';
import store from '../../store';
import Geolocation from '@react-native-community/geolocation';
import Geocoder from 'react-native-geocoding';
import RNAndroidLocationEnabler, { promptForEnableLocationIfNeeded } from 'react-native-android-location-enabler';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { bindActionCreators } from 'redux';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import {
  updateSOSAlert,
  showSosLoading,
  hideSosLoading,
} from '../../actions/SosAction';
import { nativationPop } from '../../rootNavigation';

const deviceWidth = Dimensions.get('window').width;
const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;

class SOSScreen extends Component {
  static propTypes = {
    isSosLoading: PropTypes.bool,
    mobileNo: PropTypes.string,
    updateSOSAlert: PropTypes.func,
    showSosLoading: PropTypes.func,
    hideSosLoading: PropTypes.func,
  };

  constructor(props) {
    super(props);
    this.state = {
      formatAddress: '',
      latitude: '',
      longitude: '',
      isYesButtonClicked: false,
      isNoButtonClicked: false,
      locationRetryCount: 0,
    };
    this.watchId = null;
  }

  enableLocationAlert() {
    Alert.alert(
      Constants.ALERT.TITLE.INFO,
      Constants.ALERT.MESSAGE.ENABLE_LOCATION,
      [
        {
          text: Constants.ALERT.BTN.YES,
          onPress: () => {
            Linking.openURL('app-settings:');
          },
        },
        { text: Constants.ALERT.BTN.NO, onPress: () => { } },
      ],
      { cancelable: false },
    );
  }
  enablePermissionAlert() {
    Alert.alert(
      Constants.ALERT.TITLE.INFO,
      Constants.ALERT.MESSAGE.ENABLE_LOCATION_PERMISSION,
      [
        {
          text: Constants.ALERT.BTN.OK,
          onPress: () => { },
        },
      ],
      { cancelable: false },
    );
  }

  internetAlert(Message, isClose) {
    Alert.alert(
      Constants.ALERT.TITLE.FAILED,
      Message,
      [
        {
          text: Constants.ALERT.BTN.OK,
          onPress: () => {
            if (isClose) {
              // Actions.pop();
              nativationPop();
            }
          },
        },
      ],
      { cancelable: false },
    );
  }

  componentDidMount() {
    //Init Geocoder with Api key...
    Geocoder.init('AIzaSyB8y-N2RY-L2CxUEVppb2D8L8YxDi1xHUA', {
      language: 'en',
    });
  }

  componentWillUnmount() {
    // Clean up watch position if active
    if (this.watchId !== null) {
      Geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  render() {
    if (this.props.isSosLoading) {
      return this._screenLoading();
    } else {
      return this._renderBodyView();
    }
  }

  _screenLoading = () => {
    return <LoadingScreen />;
  };

  _renderBodyView = () => {
    return (
      <View style={styles.mainContainer}>
        <TouchableOpacity
          onPress={() => {
            // Actions.pop();
            nativationPop();
          }}>
          <Image
            style={styles.headerRightImage}
            resizeMode="contain"
            source={require('../../images/black_cross.png')}
          />
        </TouchableOpacity>

        <View style={styles.innerContainer}>
          <Text style={styles.startText}> SOS ALERT </Text>

          <Text style={styles.centerText}>
            Are you sure you want to send an emergency alert message to our
            Customer Service?
          </Text>

          <TouchableOpacity
            disabled={this.state.isYesButtonClicked}
            style={styles.yesButton}
            onPress={() => this._onPressLocateMe()}>
            <Text style={styles.buttonText}> Yes</Text>
          </TouchableOpacity>

          <TouchableOpacity
            disabled={this.state.isNoButtonClicked}
            style={styles.noButton}
            onPress={() => {
              this.setState({
                isNoButtonClicked: true,
              });
              // Actions.pop();
              nativationPop();
              setTimeout(() => {
                this.setState({
                  isNoButtonClicked: false,
                });
              }, 2000);
            }}>
            <Text style={styles.buttonText}> No </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  //Tap to Locate me Button
  _onPressLocateMe = () => {
    if (store.getState().deviceState.isNetworkConnectivityAvailable) {
      this.setState({
        isYesButtonClicked: true,
      });

      // Show loading immediately when user clicks Yes
      this.props.showSosLoading();

      //Check Location is enable or not
      if (Platform.OS === 'android') {
          promptForEnableLocationIfNeeded({
            interval: 10000,
            fastInterval: 5000,
          })
            .then(data => {
            console.log('Location enabled successfully', data);
            // Add delay before getting location to ensure GPS is ready
            // Motorola devices need more time to initialize GPS
            setTimeout(() => {
              this._getCurrentLocationHandler();
            }, 2000);
            })
            .catch(err => {
            console.log('Location enabler error:', err);
            // Still try to get location even if prompt fails
            // This helps on devices where location is already enabled
            // Add same delay to allow GPS initialization
            setTimeout(() => {
              this._getCurrentLocationHandler();
            }, 1500);
          });
      } else {
        this._onPressUseCurrentLocation();
      }
      setTimeout(() => {
        this.setState({
          isYesButtonClicked: false,
        });
      }, 2000);
    } else {
      this.internetAlert(Constants.VALIDATION_MSG.NO_INTERNET, false);
    }
  };

  _onPressUseCurrentLocation = async () => {
    await Geolocation.requestAuthorization();
    this._getCurrentLocationHandler();
  };

  // getCurrent Location with retry mechanism for Motorola devices
  _getCurrentLocationHandler = () => {
    // First, try to get last known location immediately (works on Motorola)
    console.log('Trying to get last known location first...');
    
    Geolocation.getCurrentPosition(
      pos => {
        console.log('Got cached/last known location:', pos);
        // Reset retry count
        this.setState({ locationRetryCount: 0 });
        
        // Loading is already shown, just get address
        this.getAddress(pos.coords.latitude, pos.coords.longitude);
      },
      err => {
        console.log('Last known location failed, trying fresh location...', err);
        // If last known fails, try getting fresh location
        this._getCurrentLocationWithRetry();
      },
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 300000, // Accept location up to 5 minutes old
      },
    );
  };

  _getCurrentLocationWithRetry = () => {
    const maxRetries = 2;
    const currentRetry = this.state.locationRetryCount;
    
    console.log(`Attempting to get fresh location - Retry: ${currentRetry}/${maxRetries}`);
    
    // Always use low accuracy on Motorola (network-based, much faster)
    const useHighAccuracy = false;
    // Shorter timeouts for network-based location
    const timeout = 10000;
    
    Geolocation.getCurrentPosition(
      pos => {
        console.log('_getCurrentLocationWithRetry success:', pos);
        // Clear any watch position
        if (this.watchId !== null) {
          Geolocation.clearWatch(this.watchId);
          this.watchId = null;
        }
        
        // Reset retry count
        this.setState({ locationRetryCount: 0 });
        
        // Loading is already shown, just get address
        this.getAddress(pos.coords.latitude, pos.coords.longitude);
      },
      err => {
        console.log('_getCurrentLocationWithRetry err', err);
        console.log('Error code:', err.code, 'Message:', err.message);
        
        if (err.code === 1) {
          // Permission denied
          this.props.hideSosLoading();
          this.setState({ locationRetryCount: 0 });
          this.enablePermissionAlert();
          return;
        }
        
        //Check enable Location on IOS
        if (Platform.OS === 'ios' && err.code === 2) {
          this.props.hideSosLoading();
          this.setState({ locationRetryCount: 0 });
            this.enableLocationAlert();
          return;
        }
        
        // Handle timeout or unavailable (common on Motorola devices)
        if (Platform.OS === 'android' && (err.code === 3 || err.code === 2)) {
          console.log(`Location ${err.code === 3 ? 'timeout' : 'unavailable'} on retry ${currentRetry}`);
          
          // Try retry
          if (currentRetry < maxRetries) {
            this.setState({ locationRetryCount: currentRetry + 1 }, () => {
              console.log(`Retrying with different settings...`);
              setTimeout(() => {
                this._getCurrentLocationWithRetry();
              }, 1000);
            });
          } else {
            // All retries failed, try watchPosition as last resort
            console.log('All getCurrentPosition retries failed, trying watchPosition...');
            this._tryWatchPosition();
          }
          return;
        }
        
        // Unknown error
        this.props.hideSosLoading();
        this.setState({ locationRetryCount: 0 });
        Alert.alert(
          Constants.ALERT.TITLE.ERROR,
          'Unable to get location. Please ensure location services are enabled and try again.',
          [{ text: Constants.ALERT.BTN.OK }],
          { cancelable: false },
        );
      },
      {
        enableHighAccuracy: useHighAccuracy,
        timeout: timeout,
        maximumAge: 1000,
        forceRequestLocation: true,
        showLocationDialog: true,
      },
    );
  };

  // Fallback method using watchPosition for Motorola devices  
  _tryWatchPosition = () => {
    console.log('Trying watchPosition with network-based location (no GPS required)...');
    let watchTimeout;
    let locationReceived = false;
    
    this.watchId = Geolocation.watchPosition(
      pos => {
        console.log('watchPosition success:', pos);
        
        // Prevent multiple callbacks
        if (locationReceived) {
          return;
        }
        locationReceived = true;
        
        // Clear the timeout
        if (watchTimeout) {
          clearTimeout(watchTimeout);
        }
        
        // Clear the watch
        if (this.watchId !== null) {
          Geolocation.clearWatch(this.watchId);
          this.watchId = null;
        }
        
        // Reset retry count
        this.setState({ locationRetryCount: 0 });
        
        // Loading is already shown, just get address
        this.getAddress(pos.coords.latitude, pos.coords.longitude);
      },
      err => {
        console.log('watchPosition error:', err);
        // Don't handle errors here, let the timeout handle it
      },
      {
        enableHighAccuracy: false, // Use network/WiFi location (works indoors)
        timeout: 60000, // Extended timeout
        maximumAge: 10000, // Accept cached locations
        distanceFilter: 0,
        interval: 1000, // Check every second
        fastestInterval: 500,
      },
    );
    
    // Extended timeout for watchPosition (45 seconds for network location)
    watchTimeout = setTimeout(() => {
      console.log('watchPosition timeout - trying one more fallback...');
      if (this.watchId !== null) {
        Geolocation.clearWatch(this.watchId);
        this.watchId = null;
      }
      
      // Last resort: try to get ANY location with very old cache
      this._tryLastResortLocation();
    }, 45000);
  };

  // Absolute last resort - accept very old cached location
  _tryLastResortLocation = () => {
    console.log('Last resort: trying to get any cached location (even old)...');
    
    Geolocation.getCurrentPosition(
      pos => {
        console.log('Last resort location found:', pos);
        this.setState({ locationRetryCount: 0 });
        
        // Loading is already shown, just get address
        this.getAddress(pos.coords.latitude, pos.coords.longitude);
      },
      err => {
        console.log('Last resort also failed:', err);
        this.props.hideSosLoading();
        this.setState({ locationRetryCount: 0 });
        
        // Final failure - show detailed error
        Alert.alert(
          Constants.ALERT.TITLE.ERROR,
          'Cannot get your location. Please:\n\n' +
          '1. Enable "High Accuracy" mode in Location Settings\n' +
          '2. Ensure WiFi is ON (helps with location)\n' +
          '3. Go outdoors or near a window\n' +
          '4. Make sure Google Play Services is updated\n\n' +
          'For Motorola devices, you may need to restart location services in Settings.',
          [
            {
              text: 'Open Settings',
              onPress: () => {
                if (Platform.OS === 'ios') {
                  Linking.openURL('app-settings:');
                } else {
                  Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS');
                }
              },
            },
            { text: 'Cancel' },
          ],
          { cancelable: true },
        );
      },
      {
        enableHighAccuracy: false,
        timeout: 5000,
        maximumAge: 600000, // Accept location up to 10 minutes old
      },
    );
  };

  parseQuery(queryString) {
    var query = {};
    var pairs = (queryString[0] === '?' ? queryString.substr(1) : queryString).split('&');
    for (var i = 0; i < pairs.length; i++) {
      var pair = pairs[i].split('=');
      query[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1] || '');
    }
    return query;
  }

  //Get Address Results
  getAddress = (lat, lng) => {
    try {
      console.log('getAddress ', lat, lng);
      Geocoder.from(lat, lng)
        .then(json => {
          console.log("json");
          console.log(json)
          let address_components = json.results[0].address_components;
          console.log("address_components", address_components);
          if (address_components.length > 0) {
            this.setState(prevState => {
              return {
                formatAddress: json.results[0].formatted_address,
                latitude: lat.toString(),
                longitude: lng.toString(),
              };
            });

            if (
              this.state.formatAddress !== '' &&
              this.state.latitude !== '' &&
              this.state.longitude !== ''
            ) {
              let postData = {
                UserName: this.props.mobileNo,
                Latitude: this.state.latitude,
                Longitude: this.state.longitude,
                Full_Address: this.state.formatAddress,
              };
              console.log("update sos alert");
              console.log(postData);
              this.props.updateSOSAlert(postData, (isSuccess, responseData) => {
                console.log('update soso alert resp ', isSuccess, responseData);
                console.log('update soso alert resp json dec', isSuccess, JSON.stringify(responseData));
                // let smsLink = AsyncStorage.configUri.sm_gw_li
                //   .replace(
                //     'XXXMOBILE_NOXXX',
                //     responseData.Alert_Receive_Numbers,
                //   )
                //   .replace('XXXMESSAGEXXX', responseData.Alert_Content);



                // fetch(smsLink, {
                //   method: 'GET',
                // })
                //   .then(response => response.json())
                //   .then(responseJson => {
                //     console.log(smsLink);
                //     console.log(responseJson);
                //   })
                //   .catch(error => {
                //     console.error(error);
                //   });

                let smsLink = AsyncStorage.configUri.sm_gw_li;
                console.log('sms link ::: ', smsLink);
                // let smsUrlQuesryString = smsLink.split("?");
                // let questStringObject = null;
                // let smsPostUrl = null;
                // if (smsUrlQuesryString.length === 2) {
                //   smsPostUrl = smsUrlQuesryString[0];
                //   questStringObject = this.parseQuery(smsUrlQuesryString[1]);
                //   let to = null;
                //   if (questStringObject['to'].split('$').length > 0) {
                //     to = questStringObject['to'].split('$')[0]
                //   }
                //   let data = {
                //     "sender_id": questStringObject['from'],
                //     "country_code": to,
                //     "phone_numbers": responseData.Alert_Receive_Numbers.split(","),
                //     "message": responseData.Alert_Content,
                //     "api_key": questStringObject['api_key']
                //   };
                //   const requestOptions = {
                //     method: 'POST',
                //     headers: { 'Content-Type': 'application/json' },
                //     body: JSON.stringify(data)
                //   };
                //   fetch(smsPostUrl, requestOptions)
                //     .then(response => response.json())
                //     .then(data => {
                //       console.log("Sms post url");
                //       console.log(data);
                //     })
                //     .catch(error => {
                //       console.error('There was an error!', error);
                //     });
                // }
              });
            }
          } else {
            this.props.hideSosLoading();
            this.setState({
              formatAddress: '',
              latitude: lat.toString(),
              longitude: lng.toString(),
            });
          }
        })
        .catch(error => {
          console.log('geocoder error');
          console.log('geocoder err ::', JSON.stringify(error));
          console.warn(error);
          this.props.hideSosLoading();
          
          // Show user-friendly error message
          Alert.alert(
            Constants.ALERT.TITLE.ERROR,
            'Unable to get your address. Please check your internet connection and location services.',
            [{ text: Constants.ALERT.BTN.OK }],
            { cancelable: false },
          );
        });
    } catch (e) {
      console.log('Error, ', e);
      this.props.hideSosLoading();
    }
  };
}
const mapStateToProps = (state, props) => {
  const {
    sosState: { isSosLoading },
    configState: { mobileNo },
  } = state;

  return {
    isSosLoading,
    mobileNo,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    { updateSOSAlert, showSosLoading, hideSosLoading },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(SOSScreen);

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#eef3fd',
    padding: 10,
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },

  innerContainer: {
    backgroundColor: '#e1ebf9',
    alignItems: 'center',
    justifyContent: 'flex-start',
    flex: 1,
    margin: 5,
    padding: 10,
    marginHorizontal: 15,
    borderRadius: 5,
    marginVertical: 40,
  },

  startText: {
    color: 'black',
    fontSize: Constants.FONT_SIZE.XXXL,
    paddingTop: 25,
  },

  centerText: {
    color: 'black',
    fontSize: Constants.FONT_SIZE.M,
    paddingTop: 50,
    marginHorizontal: 10,
  },

  yesButton: {
    // backgroundColor: '#58afff',
    backgroundColor: Constants.COLOR.THEME_COLOR,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
    width: deviceWidth / 1.3,
    marginTop: 50,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOpacity: 1.0,
    elevation: 6,
    shadowRadius: 15,
  },

  noButton: {
    backgroundColor: '#fc464f',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
    width: deviceWidth / 1.3,
    marginTop: 20,
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOpacity: 1.0,
    elevation: 6,
    shadowRadius: 15,
  },

  buttonText: {
    fontSize: Constants.FONT_SIZE.L,
    paddingVertical: 10,
    color: '#FFFFFF',
  },

  headerRightImage: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    width: deviceHeight / 40,
    height: deviceHeight / 40,
    marginTop: 10,
    marginRight: 15,
  },
});
