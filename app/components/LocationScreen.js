/*************************************************
 * SukraasLIS
 * @exports
 * @class LocationScreen.js
 * @extends Component
 * Created by Shiva Shankar on 15/06/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, {Component} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  Platform,
  Alert,
  Linking,
  PanResponder,
  Animated,
} from 'react-native';
import Constants from '../util/Constants';
import Utility from '../util/Utility';
import MapView, { Marker, Circle, PROVIDER_DEFAULT, PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
// import {Actions} from 'react-native-router-flux';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import Geocoder from 'react-native-geocoding';
import RNAndroidLocationEnabler, { promptForEnableLocationIfNeeded } from 'react-native-android-location-enabler';
import store from '../store';
import getDistance from 'geolib/es/getDistance';
import { nativationPop, navigationRef, navigationSetParams } from '../rootNavigation';

const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;

let address_components = [];
class LocationScreen extends Component {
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
        {text: Constants.ALERT.BTN.NO, onPress: () => {}},
      ],
      {cancelable: false},
    );
  }
  constructor(props) {
    super(props);
    // Get branch location from store, fallback to a default location if not available
    const branchLat = store.getState().configState.branchLatitude;
    const branchLng = store.getState().configState.branchLongitude;
    
    console.log('========================================');
    console.log('🏥 LAB/BRANCH LOCATION FROM STORE:');
    console.log('   Latitude:', branchLat);
    console.log('   Longitude:', branchLng);
    console.log('   Store state:', store.getState().configState);
    
    // Use branch location if valid, otherwise use a default location (India center as example)
    const defaultLat = (branchLat && branchLat !== 0) ? branchLat : 20.5937;
    const defaultLng = (branchLng && branchLng !== 0) ? branchLng : 78.9629;
    
    console.log('📍 MAP WILL SHOW LOCATION:', defaultLat, defaultLng);
    console.log('========================================');
    
    this.state = {
      isGEOAPIDisabled: false,
      doneBtnClicked: false,
      focusedLocation: {
        latitude: defaultLat,
        longitude: defaultLng,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      },
      locationChoose: true,
      mapReady: false,
      address: {
        Street: '',
        Place: '',
        City: '',
        State: '',
        PinCode: '',
        Latitude: '',
        Longitude: '',
        Address_Type_Desc: this.props?.route?.params?.addressType,
        Address_Type_Code: this.props?.route?.params?.addressTypeCode,
      },
      formatAddress: '',
      doneBtnDisabled: false,
      closeBtnDisabled: false,
      locationIconBtnClicked: false,
      pinAnimating: false,
      isDragging: false,
      pinPosition: new Animated.ValueXY({ x: 0, y: 0 }), // For Android drag
    };
    
    // Create PanResponder for Android draggable pin (iOS uses native Marker drag)
    if (Platform.OS === 'android') {
      this.panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
          console.log('🖐️ [Android] Started dragging pin');
          this.setState({ isDragging: true, doneBtnDisabled: true });
          this.state.pinPosition.setOffset({
            x: this.state.pinPosition.x._value,
            y: this.state.pinPosition.y._value,
          });
        },
        onPanResponderMove: Animated.event(
          [null, { dx: this.state.pinPosition.x, dy: this.state.pinPosition.y }],
          { useNativeDriver: false }
        ),
        onPanResponderRelease: (e, gesture) => {
          console.log('🖐️ [Android] Released pin at offset:', gesture.dx, gesture.dy);
          this.state.pinPosition.flattenOffset();
          this.setState({ isDragging: false });
          // Calculate new coordinates based on pin position
          this._handlePinDrop(gesture.dx, gesture.dy);
        },
      });
    }
  }
  //Close button click
  _closeClick = () => {
    // Actions.pop();
    nativationPop();
  };

  componentDidMount() {
    //Initialize Geo Code Api
    console.log('LocationScreen Params - lat:', this.props?.route?.params?.lat, 'lng:', this.props?.route?.params?.lng);
    console.log('Branch Location - lat:', store.getState().configState.branchLatitude, 'lng:', store.getState().configState.branchLongitude);
    console.log('Initial focusedLocation:', this.state.focusedLocation);
    
    // Force render after 1 second if onMapReady doesn't fire
    setTimeout(() => {
      console.log('Timeout: Forcing map ready state');
      if (!this.state.mapReady) {
        this.setState({ mapReady: true }, () => {
          console.log('Force set mapReady to true');
        });
      }
    }, 1000);
    
    if (store.getState().deviceState.isNetworkConnectivityAvailable) {
      Geocoder.init('AIzaSyB8y-N2RY-L2CxUEVppb2D8L8YxDi1xHUA', {
        language: 'en',
      });
      
      // Get branch location from store
      const branchLat = store.getState().configState.branchLatitude;
      const branchLng = store.getState().configState.branchLongitude;
      
      // Check if we should use params location or branch location
      const hasValidParams = this.props?.route?.params?.lat !== '' && 
          this.props?.route?.params?.lat !== null && 
          this.props?.route?.params?.lat !== undefined &&
          this.props?.route?.params?.lng !== '' && 
          this.props?.route?.params?.lng !== null && 
          this.props?.route?.params?.lng !== undefined;
      
      if (hasValidParams) {
        // If params are provided, use them
        const lat = parseFloat(this.props?.route?.params?.lat);
        const lng = parseFloat(this.props?.route?.params?.lng);
        console.log('Using params location:', lat, lng);
        this.setState(prevState => {
          return {
            focusedLocation: {
              ...prevState.focusedLocation,
              latitude: lat,
              longitude: lng,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            },
            locationChoose: true,
          };
        }, () => {
          console.log('After setState - focusedLocation:', this.state.focusedLocation);
          // Animate to the location after state is set
          setTimeout(() => {
            if (this.map !== null) {
              this.map.animateToRegion({
                latitude: lat,
                longitude: lng,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
              }, 1000);
            }
          }, 1500);
        });
        this.getAddress(lat, lng);
      } else {
        // Always animate to branch location when map opens (no params)
        console.log('🏥 Auto-moving to BRANCH location:', branchLat, branchLng);
        
        if (branchLat && branchLng && branchLat !== 0 && branchLng !== 0) {
          this.setState({
            locationChoose: true,
          }, () => {
            console.log('After setState - locationChoose:', this.state.locationChoose);
            console.log('After setState - focusedLocation:', this.state.focusedLocation);
            
            // Animate to branch location after a short delay
            setTimeout(() => {
              if (this.map !== null) {
                console.log('🎯 Animating to branch location...');
                this.map.animateToRegion({
                  latitude: branchLat,
                  longitude: branchLng,
                  latitudeDelta: 0.0922,
                  longitudeDelta: 0.0421,
                }, 1500);
              }
            }, 1000);
          });
          
          // Fetch address for branch location
          this.getAddress(branchLat, branchLng);
        } else {
          console.log('⚠️ Branch location not available');
          this.setState({
            locationChoose: true,
          });
        }
      }
    } else {
      this.internetAlert(Constants.VALIDATION_MSG.NO_INTERNET, true);
    }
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
              this._closeClick();
            }
          },
        },
      ],
      {cancelable: false},
    );
  }
  // Get Lat long drag on Map
  pickLocationHandler = event => {
    if (store.getState().deviceState.isNetworkConnectivityAvailable) {
      this.setState({
        doneBtnDisabled: true,
      });
      
      // Only call stopPropagation if it exists (for real map tap events)
      if (event.stopPropagation && typeof event.stopPropagation === 'function') {
        event.stopPropagation();
      }

      this.setState({
        formatAddress: '',
        doneBtnClicked: false,
        address: {
          Street: '',
          Place: '',
          City: '',
          State: '',
          PinCode: '',
          Latitude: '',
          Longitude: '',
          Address_Type_Desc: this.props?.route?.params?.addressType,
          Address_Type_Code: this.props?.route?.params?.addressTypeCode,
        },
      });
      const coords = event.nativeEvent.coordinate;
      console.log('--coords--->', coords);
      this.setState(prevState => {
        return {
          doneBtnClicked: true,
          focusedLocation: {
            ...prevState.focusedLocation,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
            latitude: coords.latitude,
            longitude: coords.longitude,
          },
          locationChoose: true,
        };
      }, () => {
        if (this.map !== null) {
          this.map.animateToRegion({
            latitude: coords.latitude,
            longitude: coords.longitude,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          });
        }
  
        if (!this.state.isGEOAPIDisabled) {
          this.setState({
            isGEOAPIDisabled: true,
          });
          this.getAddress(coords.latitude, coords.longitude);
        }
      });
      // console.log('animate map', {
      //   ...this.state.focusedLocation,
      //   latitude: coords.latitude,
      //   longitude: coords.longitude,
      // });
      // if (this.map !== null) {
      //   this.map.animateToRegion({
      //     ...this.state.focusedLocation,
      //     latitude: coords.latitude,
      //     longitude: coords.longitude,
      //   });
      // }

      // if (!this.state.isGEOAPIDisabled) {
      //   this.setState({
      //     isGEOAPIDisabled: true,
      //   });
      //   this.getAddress(coords.latitude, coords.longitude);
      // }
    } else {
      this.internetAlert(Constants.VALIDATION_MSG.NO_INTERNET, false);
    }
  };

  //Get Address Results
  getAddress = (lat, lng) => {
    try {
      setTimeout(() => {
        this.setState({
          isGEOAPIDisabled: false,
        });
      }, 1000);

      // fetch(
      //   'https://maps.googleapis.com/maps/api/geocode/json?address=' +
      //     lat +
      //     ',' +
      //     lng +
      //     '&key=' +
      //     'AIzaSyCR_Jh0VwkkEprAsYZb-g0FFTzpcNff_5c',
      // )
      fetch(
            `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=AIzaSyB8y-N2RY-L2CxUEVppb2D8L8YxDi1xHUA`
       )
        .then(response => response.json())
        .then(responseJson => {
          console.log(
            'ADDRESS GEOCODE is BACK!! => ' + JSON.stringify(responseJson),
          );
          address_components = responseJson.results[0].address_components;

          if (address_components.length > 3) {
            this.setState(prevState => {
              return {
                address: {
                  ...prevState.rowData,
                  Street:
                    address_components[0].long_name +
                    ',' +
                    address_components[1].long_name,
                  Place: address_components[2].long_name,
                  City:
                    address_components[address_components.length - 4].long_name,
                  State:
                    address_components[address_components.length - 3].long_name,
                  PinCode:
                    address_components[address_components.length - 1].long_name,
                  Latitude: this.state.focusedLocation.latitude,
                  Longitude: this.state.focusedLocation.longitude,
                  Address_Type_Desc: this.props?.route?.params?.addressType,
                  Address_Type_Code: this.props?.route?.params?.addressTypeCode,
                },
                formatAddress: responseJson.results[0].formatted_address,
              };
            });
            this.setState({
              doneBtnDisabled: false,
              doneBtnClicked: true,
            });
          } else {
            this.setState({
              doneBtnDisabled: false,
            });
            this.setState({
              formatAddress: '',
              doneBtnClicked: false,
            });
            Utility.showAlert(
              Constants.ALERT.TITLE.FAILED,
              Constants.VALIDATION_MSG.ADDRESS_ALERT,
            );
          }
        })
        .catch(error => console.warn(error));

      // Geocoder.from(lat, lng)
      //   .then(json => {
      //     console.log('Geocoder', json);
      //     console.log('Geocoder', Geocoder);

      //     address_components = json.results[0].address_components;
      //     if (address_components.length > 3) {
      //       this.setState(prevState => {
      //         return {
      //           address: {
      //             ...prevState.rowData,
      //             Street:
      //               address_components[0].long_name +
      //               ',' +
      //               address_components[1].long_name,
      //             Place: address_components[2].long_name,
      //             City:
      //               address_components[address_components.length - 4].long_name,
      //             State:
      //               address_components[address_components.length - 3].long_name,
      //             PinCode:
      //               address_components[address_components.length - 1].long_name,
      //             Latitude: this.state.focusedLocation.latitude,
      //             Longitude: this.state.focusedLocation.longitude,
      //             Address_Type_Desc: this.props?.route?.params?.addressType,
      //             Address_Type_Code: this.props?.route?.params?.addressTypeCode,
      //           },
      //           formatAddress: json.results[0].formatted_address,
      //         };
      //       });
      //       this.setState({
      //         doneBtnDisabled: false,
      //         doneBtnClicked: true,
      //       });
      //     } else {
      //       this.setState({
      //         doneBtnDisabled: false,
      //       });
      //       this.setState({
      //         formatAddress: '',
      //         doneBtnClicked: false,
      //       });
      //       Utility.showAlert(
      //         Constants.ALERT.TITLE.FAILED,
      //         Constants.VALIDATION_MSG.ADDRESS_ALERT,
      //       );
      //     }
      //   })
      //   .catch(error => console.warn(error));
    } catch (e) {
      console.log('Error, ', e);
      this.setState({
        doneBtnDisabled: false,
      });
      this.setState({
        formatAddress: '',
        doneBtnClicked: false,
        address: {
          Street: '',
          Place: '',
          City: '',
          State: '',
          PinCode: '',
          Latitude: '',
          Longitude: '',
          Address_Type_Desc: this.props?.route?.params?.addressType,
          Address_Type_Code: this.props?.route?.params?.addressTypeCode,
        },
      });
      Utility.showAlert(
        Constants.ALERT.TITLE.FAILED,
        Constants.VALIDATION_MSG.ADDRESS_ALERT,
      );
    }
  };

  _onPressDoneBtn = () => {
    const {latitude, longitude} = this.state.focusedLocation;
    const {address, doneBtnClicked} = this.state;
    if (doneBtnClicked === false) {
      Alert.alert(
        Constants.ALERT.TITLE.INFO,
        Constants.ALERT.MESSAGE.SELECT_LOCATION,
        [{text: Constants.ALERT.BTN.OK, onPress: () => {}}],
        {cancelable: false},
      );
    } else {
      // Actions.pop({
      //   refresh: {
      //     rowData: address,
      //   },
      //   timeout: 1,
      // });
      // navigationSetParams({
      //   rowData: address,
      // });
      if (this.props.route.params) {
        this.props.route.params.onGoBack(address);
      }
      setTimeout(() => {
        nativationPop();
      }, 500);
    }
  };
  //Tap to Locate me Button
  _onPressLocateMe = () => {
    if (store.getState().deviceState.isNetworkConnectivityAvailable) {
      //Check Location is enable or not
      if (Platform.OS === 'android') {
        {
          promptForEnableLocationIfNeeded({
            interval: 10000,
            fastInterval: 5000,
          })
            .then(data => {
              this._getCurrentLocationHandler();
            })
            .catch(err => {
              console.log(err);
            });
        }
      } else {
        Geolocation.requestAuthorization();
        this._getCurrentLocationHandler();
      }
    } else {
      this.internetAlert(Constants.VALIDATION_MSG.NO_INTERNET, false);
    }
  };

  // getCurrent Location
  _getCurrentLocationHandler = () => {
    Geolocation.getCurrentPosition(
      pos => {
        const coordsEvent = {
          nativeEvent: {
            coordinate: {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            },
          },
          location: false,
        };
        this.pickLocationHandler(coordsEvent);
      },
      err => {
        console.log(err);
        //Check enable Location on IOS
        if (Platform.OS === 'ios') {
          if (err.code === 2) {
            this.enableLocationAlert();
          }
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 200000,
        maximumAge: 10000,
      },
    );
  };

  _onRegionChange = (region) => {
    this.setState((prevState) => {
      return {
        ...prevState,
        focusedLocation: {
          ...prevState.focusedLocation,
          ...region
        }
      };
    })
  };

  _handlePinDrop = async (dx, dy) => {
    console.log('========================================');
    console.log('📍 [Android] PIN DROPPED at screen offset:', dx, dy);
    
    try {
      // Get the current map region
      const region = await this.map.getCamera();
      const currentLat = region.center.latitude;
      const currentLng = region.center.longitude;
      
      console.log('   Current map center:', currentLat, currentLng);
      
      // Get map dimensions (approximate)
      const mapHeight = 600;
      const mapWidth = 400;
      
      // Calculate how much the pin moved in latitude/longitude
      const latDelta = this.state.focusedLocation.latitudeDelta;
      const lngDelta = this.state.focusedLocation.longitudeDelta;
      
      // Convert screen pixels to lat/lng offset
      const latOffset = -(dy / mapHeight) * latDelta;
      const lngOffset = (dx / mapWidth) * lngDelta;
      
      console.log('   Lat/Lng offset:', latOffset, lngOffset);
      
      // Calculate new coordinates
      const newLat = currentLat + latOffset;
      const newLng = currentLng + lngOffset;
      
      console.log('   New coordinates:', newLat, newLng);
      
      // Update state with new location
      this.setState({
        focusedLocation: {
          latitude: newLat,
          longitude: newLng,
          latitudeDelta: latDelta,
          longitudeDelta: lngDelta,
        },
      });
      
      // Auto-select the dropped location
      console.log('   Auto-selecting dropped location...');
      
      // Create event structure for pickLocationHandler
      const coordsEvent = {
        nativeEvent: {
          coordinate: {
            latitude: newLat,
            longitude: newLng,
          },
        },
      };
      
      // Validate and fetch address
      const isValid = this._validateLocationInBounds(newLat, newLng);
      if (isValid) {
        this.pickLocationHandler(coordsEvent);
      } else {
        this.setState({ doneBtnDisabled: false });
      }
      
      console.log('========================================');
    } catch (error) {
      console.log('❌ Error handling pin drop:', error.message);
      this.setState({ doneBtnDisabled: false });
    }
  };

  _navigateToBranchLocation = () => {
    const branchLat = store.getState().configState.branchLatitude;
    const branchLng = store.getState().configState.branchLongitude;
    
    console.log('========================================');
    console.log('🎯 NAVIGATING TO BRANCH LOCATION');
    console.log('   Branch coordinates:', branchLat, branchLng);
    console.log('   Map ref exists?', !!this.map);
    
    if (!branchLat || !branchLng || branchLat === 0 || branchLng === 0) {
      console.log('❌ Invalid branch coordinates!');
      Alert.alert('Error', 'Branch location is not set.');
      return;
    }
    
    const newRegion = {
      latitude: branchLat,
      longitude: branchLng,
      latitudeDelta: 0.5, // Zoomed out to see ~50km area
      longitudeDelta: 0.5,
    };
    
    console.log('   Target region:', newRegion);
    
    // Update state to track the new location
    this.setState({
      focusedLocation: newRegion,
    }, () => {
      console.log('   State updated');
    });
    
    // Animate the map to the new region
    if (this.map) {
      try {
        console.log('   Calling animateToRegion...');
        this.map.animateToRegion(newRegion, 1500);
        console.log('✅ Navigation command sent successfully');
        
        // Automatically select the branch location after navigation completes
        setTimeout(() => {
          console.log('   Navigation completed - Auto-selecting branch location...');
          this._onSelectLocation();
        }, 1700); // Wait for animation to complete (1500ms + 200ms buffer)
      } catch (error) {
        console.log('❌ Error during navigation:', error.message);
        Alert.alert('Error', 'Could not navigate to branch location.');
      }
    } else {
      console.log('❌ Map reference is null!');
      Alert.alert('Error', 'Map is not ready.');
    }
    console.log('========================================');
  };

  _validateLocationInBounds = (latitude, longitude) => {
    // Get branch location from store
    const branchLat = store.getState().configState.branchLatitude;
    const branchLng = store.getState().configState.branchLongitude;
    
    console.log('========================================');
    console.log('🔍 VALIDATING LOCATION...');
    console.log('   Branch center:', branchLat, branchLng);
    console.log('   Selected location:', latitude, longitude);
    
    // Check if branch location is valid
    if (!branchLat || !branchLng || branchLat === 0 || branchLng === 0) {
      console.log('⚠️ Branch location is invalid! Skipping validation.');
      console.log('========================================');
      return true; // Allow selection if branch location is not set
    }
    
    // Calculate distance from branch location
    const distance = getDistance(
      { latitude: branchLat, longitude: branchLng },
      { latitude, longitude }
    );
    
    // Maximum allowed distance (in meters) - 50km = 50000 meters
    const MAX_DISTANCE = 50000; // Change this value as needed
    const distanceKm = (distance / 1000).toFixed(2);
    
    console.log('   Distance from branch:', distance, 'meters (', distanceKm, 'km )');
    console.log('   Max allowed:', MAX_DISTANCE, 'meters ( 50 km )');
    
    if (distance > MAX_DISTANCE) {
      console.log('❌ Location is OUTSIDE allowed area!');
      console.log('   You are', distanceKm, 'km from branch (max: 50 km)');
      console.log('========================================');
      Alert.alert(
        'Location Too Far',
        `This location is ${distanceKm} km from the branch. Please select a location within 50 km.`,
        [{ text: 'OK' }]
      );
      return false;
    }
    
    console.log('✅ Location is INSIDE allowed area (' + distanceKm + ' km from branch)');
    console.log('========================================');
    return true;
  };

  _onSelectLocation = async () => {
    console.log('========================================');
    console.log('🔴 RED PIN TAPPED!');
    console.log('📍 State focusedLocation:', this.state.focusedLocation);
    
    // Animate the pin to show selection
    this.setState({ 
      pinAnimating: true,
    });
    
    setTimeout(() => {
      this.setState({ 
        pinAnimating: false,
      });
    }, 600);
    
    let centerCoord = {
      latitude: this.state.focusedLocation.latitude,
      longitude: this.state.focusedLocation.longitude,
    };
    
    // Try to get the actual camera position from the map ref
    if (this.map) {
      try {
        const camera = await this.map.getCamera();
        console.log('📷 Got camera from map:', camera);
        if (camera && camera.center) {
          centerCoord = {
            latitude: camera.center.latitude,
            longitude: camera.center.longitude,
          };
          console.log('✅ Using CAMERA coordinates:', centerCoord);
        }
      } catch (error) {
        console.log('⚠️ Could not get camera, using state:', error.message);
      }
    }
    
    console.log('✅ Final coordinates to fetch address:');
    console.log('   Latitude:', centerCoord.latitude);
    console.log('   Longitude:', centerCoord.longitude);
    
    // VALIDATE: Check if location is within allowed bounds
    const isValid = this._validateLocationInBounds(centerCoord.latitude, centerCoord.longitude);
    
    if (!isValid) {
      return; // Validation function already shows alert
    }
    
    // Create event structure that pickLocationHandler expects
    const coordsEvent = {
      nativeEvent: {
        coordinate: {
          latitude: centerCoord.latitude,
          longitude: centerCoord.longitude,
        },
      },
    };
    
    this.pickLocationHandler(coordsEvent);
  };

  _renderMapView = () => {
    const { latitude, longitude, latitudeDelta, longitudeDelta } = this.state.focusedLocation;
    
    // Get branch location for boundary circle
    const branchLat = store.getState().configState.branchLatitude;
    const branchLng = store.getState().configState.branchLongitude;
    const MAX_DISTANCE = 50000; // 50km in meters
    
    return (
      <View style={{ flex: 1 }}>
        <View style={styles.map}>
          <MapView
            provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
            initialRegion={{
              latitude: latitude,
              longitude: longitude,
              latitudeDelta: latitudeDelta,
              longitudeDelta: longitudeDelta,
            }}
            onPress={this._onSelectLocation}
            onPoiClick={this._onSelectLocation}
            onRegionChange={(region) => {
              console.log('🗺️ Map panning... New center:', region.latitude.toFixed(4), region.longitude.toFixed(4));
              // Update state immediately as user pans
              this.setState({
                focusedLocation: {
                  latitude: region.latitude,
                  longitude: region.longitude,
                  latitudeDelta: region.latitudeDelta,
                  longitudeDelta: region.longitudeDelta,
                },
              }, () => {
                console.log('✅ State updated to:', this.state.focusedLocation.latitude.toFixed(4), this.state.focusedLocation.longitude.toFixed(4));
              });
            }}
            onRegionChangeComplete={(region) => {
              console.log('🎯 Map pan COMPLETE - Final center:', region.latitude, region.longitude);
              // Ensure state is updated with final position
              this.setState({
                focusedLocation: {
                  latitude: region.latitude,
                  longitude: region.longitude,
                  latitudeDelta: region.latitudeDelta,
                  longitudeDelta: region.longitudeDelta,
                },
              }, () => {
                console.log('💾 Final state saved:', this.state.focusedLocation);
              });
            }}
            style={{ width: '100%', height: '100%' }}
            ref={ref => (this.map = ref)}
            showsUserLocation={false}
            showsMyLocationButton={false}
            zoomEnabled={true}
            scrollEnabled={true}
            pitchEnabled={true}
            rotateEnabled={true}
            toolbarEnabled={false}
            >
            {/* Boundary circle showing allowed area */}
            {branchLat && branchLng && (
              <Circle
                center={{
                  latitude: branchLat,
                  longitude: branchLng,
                }}
                radius={MAX_DISTANCE}
                strokeWidth={3}
                strokeColor="rgba(0, 150, 255, 0.8)"
                fillColor="rgba(0, 150, 255, 0.15)"
              />
            )}
            
            {/* iOS: Native draggable Marker */}
            {Platform.OS === 'ios' && this.state.locationChoose && (
              <Marker
                coordinate={{
                  latitude: latitude,
                  longitude: longitude,
                }}
                draggable={true}
                onDragStart={() => {
                  console.log('🖐️ [iOS] Started dragging marker');
                  this.setState({ 
                    isDragging: true,
                    doneBtnDisabled: true 
                  });
                }}
                onDrag={(e) => {
                  const { latitude, longitude } = e.nativeEvent.coordinate;
                  console.log('🖐️ [iOS] Dragging to:', latitude.toFixed(4), longitude.toFixed(4));
                }}
                onDragEnd={(e) => {
                  console.log('🖐️ [iOS] Drag ended');
                  this.setState({ isDragging: false });
                  this.pickLocationHandler(e);
                }}
                onPress={this._onSelectLocation}
                title="📍 Drag me to your location"
                description="Or tap the map to move"
                pinColor={this.state.isDragging ? '#007AFF' : (this.state.pinAnimating ? '#4CAF50' : '#FF0000')}
                tracksViewChanges={false}
                anchor={{ x: 0.5, y: 1 }}
              />
            )}
          </MapView>
          
          {/* Android: Draggable Overlay Pin (since native Marker is invisible) */}
          {Platform.OS === 'android' && (
            <Animated.View
              {...this.panResponder.panHandlers}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                marginLeft: -25,
                marginTop: -50,
                width: 50,
                height: 50,
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
                transform: [
                  ...(this.state.pinAnimating ? [{ scale: 1.3 }] : [{ scale: 1 }]),
                  { translateX: this.state.pinPosition.x },
                  { translateY: this.state.pinPosition.y },
                ],
              }}>
              {this.state.pinAnimating && (
                <View pointerEvents="none" style={{
                  position: 'absolute',
                  width: 40,
                  height: 40,
                  borderRadius: 35,
                  backgroundColor: 'rgba(255, 0, 0, 0.3)',
                  borderWidth: 3,
                  borderColor: 'red',
                }} />
              )}
              {/* Dragging indicator */}
              {this.state.isDragging && (
                <View pointerEvents="none" style={{
                  position: 'absolute',
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: 'rgba(0, 122, 255, 0.2)',
                  borderWidth: 2,
                  borderColor: '#007AFF',
                }} />
              )}
              <Image
                source={require('../images/marker.png')}
                style={{ 
                  width: 30, 
                  height: 30, 
                  // tintColor: this.state.isDragging ? '#007AFF' : ""
                }}
                resizeMode="contain"
              />
              {/* Drag instruction */}
              {/* {!this.state.isDragging && !this.state.pinAnimating && (
                <View pointerEvents="none" style={{
                  position: 'absolute',
                  bottom: -25,
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 4,
                }}>
                  <Text style={{ color: 'white', fontSize: 9, fontWeight: 'bold' }}>DRAG ME</Text>
                </View>
              )} */}
            </Animated.View>
          )}
        </View>
        <TouchableOpacity
          disabled={this.state.locationIconBtnClicked}
          onPress={() => {
            this.setState({
              locationIconBtnClicked: true,
            });
            this._onPressLocateMe();
            setTimeout(() => {
              this.setState({
                locationIconBtnClicked: false,
              });
            }, 1000);
          }}
          style={{
            position: 'absolute', 
            top: 14, 
            right: 10, 
            zIndex: 9999,
            elevation: 10,
            backgroundColor: 'white',
            borderRadius: 10,
            padding: 5,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 3,
          }}>
          <Image
            style={{width: 40, height: 40}}
            source={require('../images/locateImage.png')}
          />
        </TouchableOpacity>
        
        {/* Navigate to Branch Button */}
        {/* {branchLat && branchLng && branchLat !== 0 && branchLng !== 0 && (
          <TouchableOpacity
            onPress={this._navigateToBranchLocation}
            style={{
              position: 'absolute',
              top: 70,
              right: 10,
              zIndex: 9999,
              elevation: 10,
              backgroundColor: '#007AFF',
              borderRadius: 8,
              paddingVertical: 8,
              paddingHorizontal: 12,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.3,
              shadowRadius: 3,
            }}>
            <Text style={{ color: 'white', fontSize: 13, fontWeight: 'bold' }}>Branch</Text>
          </TouchableOpacity>
        )} */}
        
        {this._renderAddress()}
        <TouchableOpacity
          disabled={this.state.doneBtnDisabled}
          style={styles.button}
          onPress={() => {
            this.setState({
              doneBtnDisabled: true,
            });
            this._onPressDoneBtn();
            setTimeout(() => {
              this.setState({
                doneBtnDisabled: false,
              });
            }, 1000);
          }}>
          <Text style={styles.buttonText}>Done</Text>
        </TouchableOpacity>
      </View>
    );
  };
  _renderAddress = () => {
    if (this.state.doneBtnClicked && this.state.formatAddress && this.state.formatAddress.length > 0) {
      return (
        <View style={{
          backgroundColor: '#E8F5E9',
          margin: 10,
          padding: 15,
          borderRadius: 10,
          borderWidth: 2,
          borderColor: '#4CAF50',
        }}>
          <Text style={{
            fontSize: 14,
            fontWeight: 'bold',
            color: '#2E7D32',
            marginBottom: 5,
          }}>
            ✅ Selected Address:
          </Text>
          <Text style={{
            fontSize: 16,
            color: Constants.COLOR.BLACK_COLOR,
            lineHeight: 22,
          }}>
            {this.state.formatAddress}
          </Text>
        </View>
      );
    } else if (this.state.doneBtnDisabled) {
      return (
        <View style={{
          backgroundColor: '#FFF3E0',
          margin: 10,
          padding: 15,
          borderRadius: 10,
          alignItems: 'center',
        }}>
          <Text style={{
            fontSize: 16,
            color: '#F57C00',
            fontWeight: 'bold',
          }}>
            🔍 Fetching address...
          </Text>
        </View>
      );
    } else {
      return (
        <View style={{
          backgroundColor: '#E3F2FD',
          margin: 8,
          padding: 15,
          borderRadius: 10,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <Text style={{
            fontSize: 14,
            color: '#1976D2',
            textAlign: 'center',
          }}>
            {Platform.OS === 'android' 
              ? '🖐️ Drag the RED PIN to your location (release to select)' 
              : '📍 Drag the pin to your location or tap the map to move it'}
          </Text>
        </View>
      );
    }
  };
  render() {
    console.log('>>> LocationScreen RENDER called <<<');
    console.log('Render - locationChoose:', this.state.locationChoose);
    console.log('Render - focusedLocation:', this.state.focusedLocation);
    console.log('Render - formatAddress:', this.state.formatAddress);
    console.log('Render - doneBtnClicked:', this.state.doneBtnClicked);
    
    return (
      <View style={styles.container}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{flexGrow: 1}}
          keyboardShouldPersistTaps={'handled'}
        >
          <View
            style={{
              flexDirection: 'row',
              marginTop: 5,
              justifyContent: 'space-between',
            }}>
            <Text
              style={{
                fontSize: Constants.FONT_SIZE.L,
                marginHorizontal: 8,
                marginVertical: 20,
                color: Constants.COLOR.BLACK_COLOR,
                fontWeight: '600',
              }}>
              Pick Your Location
            </Text>
            <TouchableOpacity
              disabled={this.state.closeBtnDisabled}
              onPress={() => {
                this.setState({
                  closeBtnDisabled: true,
                });
                this._closeClick();
                setTimeout(() => {
                  this.setState({
                    closeBtnDisabled: false,
                  });
                }, 1000);
              }}>
              <Image
                style={[styles.closeImageStyle]}
                source={require('../images/black_cross.png')}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          {this._renderMapView()}
        </KeyboardAwareScrollView>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Constants.COLOR.WHITE_COLOR,
  },
  map: {
    width: '100%',
    height: deviceHeight / 2,
    alignSelf: 'center',
  },
  button: {
    backgroundColor: Constants.COLOR.BUTTON_BG,
    alignSelf: 'center',
    paddingVertical: 15,
    paddingHorizontal: 45,
    marginVertical: 20,
    borderRadius: 16,
  },
  buttonText: {
    color: Constants.COLOR.WHITE_COLOR,
    fontSize: Constants.FONT_SIZE.M,
    textAlign: 'center',
  },
  closeImageStyle: {
    alignSelf: 'flex-end',
    marginHorizontal: 8,
    marginVertical: 20,
    width: deviceHeight / 35,
    height: deviceHeight / 35,
  },
  latlng: {
    textAlign: 'center',
    padding: 20,
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.BLACK_COLOR,
  },
});

export default LocationScreen;
