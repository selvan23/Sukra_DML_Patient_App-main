/*************************************************
 * SukraasLIS
 * @exports
 * @class ProfileScreen.js
 * @extends Component
 * Created by Sankar on 25/05/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/
'use strict';
import React, { Component } from 'react';

import {
  Dimensions,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  Alert,
  TouchableOpacity,
  Keyboard,
  View,
  Modal,
  ImageBackground,
  Platform,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import moment from 'moment';
import { bindActionCreators } from 'redux';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import LoadingScreen from '../common/LoadingScreen';
import Constants from '../../util/Constants';
import Utility from '../../util/Utility';
// import { Actions } from 'react-native-router-flux';
import {
  getProfileDetails,
  updateProfileDetails,
} from '../../actions/ProfileAction';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import DatePicker from 'react-native-datepicker';
// import DatePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import DatePicker from 'react-native-date-picker';
// import ImagePicker from 'react-native-image-picker';
import * as ImagePicker from 'react-native-image-picker';
import DeviceInfo from 'react-native-device-info';
import {check, request, openSettings, PERMISSIONS, RESULTS} from 'react-native-permissions';
import ButtonBack from '../common/ButtonBack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { nativationPop, navigate } from '../../rootNavigation';

const deviceWidth = Dimensions.get('window').width;
const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;

let ProfileName = '';
const options = {
  title: 'Select Avatar',
  storageOptions: {
    skipBackup: true,
    path: 'images',
    mediaType: 'photo',
  },
};
class ProfileScreen extends Component {
  static propTypes = {
    isProfileLoading: PropTypes.bool,
    getProfileDetails: PropTypes.func,
    updateProfileDetails: PropTypes.func,
    profileDetails: PropTypes.string,
    isEditable: PropTypes.bool,
    visible: PropTypes.bool,
  };

  constructor(props) {
    super(props);
    this.state = {
      // name: '',
      firstName: '',
      middleName: '',
      surName: '',
      email: '',
      phoneNumber: '',
      referralCode: '',
      password: '',
      dob: '',
      gender: '',
      userImageUrl: '',
      isEditable: false,
      filePath: '',
      fileData: '',
      fileUri: '',
      fileType: '',
      isRemoveProfilePic: 'false',
      fileName: '',
      imageLoading: false,
      isDatePickerOpen: false,
    };
  }

  async componentWillMount() {
    //Mobile Number
    const value1 = await AsyncStorage.getItem(
      Constants.ASYNC.ASYNC_PHONE_NUMBER,
    );
    if (value1) {
      this.setState({ phoneNumber: value1 });
    }
    //Password
    const value2 = await AsyncStorage.getItem(Constants.ASYNC.ASYNC_PASSWORD);
    if (value2) {
      this.setState({ password: value2 });
      this.props.getProfileDetails(
        this.state.phoneNumber,
        this.state.password,
        callback => {
          if (callback === true) {
          }
        },
      );
    }
  }
  componentDidUpdate(prevProps) {
    if (prevProps.profileDetails !== this.props.profileDetails) {
      this.setState({
        // name: this.props.profileDetails.Name,
        firstName: this.props.profileDetails?.First_Name || '',
        middleName: this.props.profileDetails?.Middle_Name || '',
        surName: this.props.profileDetails?.Sur_Name || '',
        dob: moment(this.props.profileDetails?.User_DOB, 'YYYY/MM/DD').format(
          'DD/MM/YYYY',
        ),
        email: this.props.profileDetails?.User_Email_Id || '',
        phoneNumber: this.props.profileDetails?.User_Mobile_No || '',
        gender: this.props.profileDetails?.User_Gender || '',
        userImageUrl: this.props.profileDetails.User_Image_URL || '',
      });
      ProfileName = this.props.profileDetails.Name;
      AsyncStorage.setItem(
        Constants.ASYNC.ASYNC_USER_IMAGE_URL,
        this.props.profileDetails.User_Image_URL,
      );
    }
  }
  _navigateVerificationScreen = () => {
    // Actions.verificationScreen({
    //   isResetPassword: true,
    // });
    navigate('verificationScreen', {
      isResetPassword: true,
    });
  };

  _navigateDashboardScreen = () => {
    // Actions.homeTabBar();
    navigate('homeTabBar');
  };

  render() {
    return this._renderScreens();
  }

  _renderScreens = () => {
    if (this.props.isProfileLoading) {
      return this._screenLoading();
    } else {
      return this._renderBodyView();
    }
  };

  _screenLoading = () => {
    return <LoadingScreen />;
  };

  handlePassword = text => {
    Alert.alert(
      'Password Change',
      'Do You Want To Change Password',
      [
        {
          text: 'Cancel',
          onPress: () => { },
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: () => {
            this._navigateVerificationScreen;
          },
        },
      ],
      { cancelable: false },
    );
  };

  _closeAlert = () => {
    Alert.alert(
      'Info',
      'Do You Want To Discard Changes?',
      [
        {
          text: 'Cancel',
          onPress: () => { },
          style: 'cancel',
        },
        {
          text: 'OK',
          onPress: () => {
            // Actions.pop();
            nativationPop();
          },
        },
      ],
      { cancelable: false },
    );
  };
  _chooseImageAlert = () => {
    Alert.alert(
      'Upload Profile Picture',
      'Upload your profile picture Using?',
      [
        {
          text: 'Cancel',
          onPress: () => { },
          style: 'cancel',
        },
        {
          text: 'Gallery',
          onPress: () => {
            this._openGallery();
          },
        },
        {
          text: 'Camera',
          onPress: () => {
            this._clickPicture();
          },
        },
      ],
      { cancelable: false },
    );
  };

  _clickPicture = async () => {
    console.log('_clickPicture called, Platform:', Platform.OS);
    
    try {
      const permission = Platform.OS === 'ios' 
        ? PERMISSIONS.IOS.CAMERA 
        : PERMISSIONS.ANDROID.CAMERA;

      console.log('Checking camera permission:', permission);
      const result = await check(permission);
      console.log('Camera permission check result:', result, 'Platform:', Platform.OS);

      if (result === RESULTS.GRANTED) {
        this._launchCamera();
      } else if (result === RESULTS.DENIED || result === RESULTS.LIMITED) {
        const requestResult = await request(permission);
        console.log('Camera permission request result:', requestResult);
        
        if (requestResult === RESULTS.GRANTED || requestResult === RESULTS.LIMITED) {
          this._launchCamera();
        } else if (requestResult === RESULTS.BLOCKED) {
          // Permission denied and now blocked, go to settings
          Alert.alert(
            'Camera Permission Required',
            'Camera access is required to take pictures. Please enable it in Settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => openSettings() }
            ]
          );
        } else {
          // Permission denied but not blocked yet
          Alert.alert(
            'Camera Permission Denied',
            'Camera access is required to take pictures.',
            [{ text: 'OK' }]
          );
        }
      } else if (result === RESULTS.BLOCKED) {
        // Permission was previously blocked, go directly to settings
        Alert.alert(
          'Camera Permission Blocked',
          'Camera access is blocked. Please enable it in Settings to take pictures.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => openSettings() }
          ]
        );
      } else {
        this._launchCamera();
      }
    } catch (error) {
      console.error('Camera permission error:', error);
      Alert.alert('Error', 'Failed to check camera permission');
    }
  };
  _launchCamera = () => {
    console.log("Launch Camera1");
    ImagePicker.launchCamera(options, response => {
      console.log('Launch Camera2');
      console.log(response);
      console.log("resonse ends");
      if (response.didCancel) {
        console.log('User cancelled image picker');
      } else if (response.error) {
        console.log('ImagePicker Error: ', response.error);
        // Check if it's a permission error
        if (response.errorCode === 'camera_unavailable' || response.errorCode === 'permission') {
          Alert.alert(
            'Camera Permission Required',
            'Camera access is required. Please enable it in Settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => openSettings() }
            ]
          );
        } else {
          Alert.alert('Camera Error', response.error || 'Failed to open camera');
        }
      } else if (response.customButton) {
        console.log('User tapped custom button: ', response.customButton);
        Alert.alert(response.customButton);
      } else {
        console.log("profileUploadSize", this.props.profileUploadSize);
        console.log("response Size", response.assets[0].fileSize);
        if (this.props.profileUploadSize !== '') {
          if (this.props.profileUploadSize >= response.assets[0].fileSize) {
            this.setState(
              {
                filePath: response.assets[0],
                fileData: response.assets[0].data,
                fileUri: response.assets[0].uri,
                userImageUrl: response.assets[0].uri,
                fileType: response.assets[0].type,
                fileName: response.assets[0].fileName,
                isRemoveProfilePic: 'false',
              },
              () => {
                console.log('Profile updated');
              },
            );
          } else {
            Utility.showAlert(
              Constants.ALERT.TITLE.ERROR,
              'File size should be less than ' + this._convertByteToMB(),
            );
          }
        } else {
          this.setState(
            {
              filePath: response.assets[0],
              fileData: response.assets[0].data,
              fileUri: response.assets[0].uri,
              userImageUrl: response.assets[0].uri,
              fileType: response.assets[0].type,
              fileName: response.assets[0].fileName,
              isRemoveProfilePic: 'false',
            },
            () => {
              console.log('Profile updated');
            },
          );
        }
      }
    });
  };

  _openGallery = async () => {
    console.log('_openGallery called, Platform:', Platform.OS);
    
    try {
      let permission;
      if (Platform.OS === 'ios') {
        permission = PERMISSIONS.IOS.PHOTO_LIBRARY;
        console.log('iOS: Checking PHOTO_LIBRARY permission');
      } else {
        // Android 13+ (API 33+) requires READ_MEDIA_IMAGES
        const systemVersion = DeviceInfo.getSystemVersion();
        permission = parseFloat(systemVersion) >= 13 
          ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
          : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;
        console.log('Android version:', systemVersion, 'Using permission:', permission);
      }

      const result = await check(permission);
      console.log('Photo library permission check result:', result, 'Platform:', Platform.OS);

      if (result === RESULTS.GRANTED) {
        this._chooseGallery();
      } else if (result === RESULTS.DENIED || result === RESULTS.LIMITED) {
        const requestResult = await request(permission);
        console.log('Photo library permission request result:', requestResult);
        
        if (requestResult === RESULTS.GRANTED || requestResult === RESULTS.LIMITED) {
          this._chooseGallery();
        } else if (requestResult === RESULTS.BLOCKED) {
          // Permission denied and now blocked, go to settings
          Alert.alert(
            'Photo Library Permission Required',
            'Photo library access is required to select images. Please enable it in Settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => openSettings() }
            ]
          );
        } else {
          // Permission denied but not blocked yet
          Alert.alert(
            'Photo Library Permission Denied',
            'Photo library access is required to select images.',
            [{ text: 'OK' }]
          );
        }
      } else if (result === RESULTS.BLOCKED) {
        // Permission was previously blocked, go directly to settings
        Alert.alert(
          'Photo Library Permission Blocked',
          'Photo library access is blocked. Please enable it in Settings to select images.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => openSettings() }
          ]
        );
      } else {
        this._chooseGallery();
      }
    } catch (error) {
      console.error('Photo library permission error:', error);
      Alert.alert('Error', 'Failed to check photo library permission');
    }
  };

  _chooseGallery = () => {
    ImagePicker.launchImageLibrary(options, response => {
      console.log("Launch Image", response);
      if (response.didCancel) {
        console.log('User cancelled image library');
      } else if (response.error) {
        console.log('ImagePicker Error: ', response.error);
        // Check if it's a permission error
        if (response.errorCode === 'camera_unavailable' || response.errorCode === 'permission') {
          Alert.alert(
            'Photo Library Permission Required',
            'Photo library access is required. Please enable it in Settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => openSettings() }
            ]
          );
        } else {
          Alert.alert('Photo Library Error', response.error || 'Failed to open photo library');
        }
      } else if (response.customButton) {
        console.log('User tapped custom button: ', response.customButton);
        Alert.alert(response.customButton);
      } else {
        if (this.props.profileUploadSize !== '') {
          if (this.props.profileUploadSize >= response.assets[0].fileSize) {
            this.setState(
              {
                filePath: response.assets[0],
                fileData: response.assets[0].data,
                fileUri: response.assets[0].uri,
                userImageUrl: response.assets[0].uri,
                fileType: response.assets[0].type,
                fileName: response.assets[0].fileName,
                isRemoveProfilePic: 'false',
              },
              () => {
                console.log('Profile updated', response.assets[0]);
              },
            );
          } else {
            Utility.showAlert(
              Constants.ALERT.TITLE.ERROR,
              'File size should be less than ' + this._convertByteToMB(),
            );
          }
        } else {
          this.setState(
            {
              filePath: response.assets[0],
              fileData: response.assets[0].data,
              fileUri: response.assets[0].uri,
              userImageUrl: response.assets[0].uri,
              fileType: response.assets[0].type,
              fileName: response.assets[0].fileName,
              isRemoveProfilePic: 'false',
            },
            () => {
              console.log('Profile updated', response.assets[0]);
            },
          );
        }
      }
    });
  };

  _validateInputs = () => {
    // if (this.state.name.trim().length < 1) {
    //   Utility.showAlert(
    //     Constants.ALERT.TITLE.ERROR,
    //     Constants.VALIDATION_MSG.NO_NAME,
    //   );
    // } else 
    if (this.state.dob.trim().length < 1) {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_DOB,
      );
    } else if (this.state.phoneNumber.trim().length < 5) {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_MOBILE_NO,
      );
    } else if (
      this.state.email.trim().length < 1 ||
      this._validateEmail(this.state.email) === false
    ) {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.INVALID_EMAIL,
      );
    } else {
      this._updateButtonClick();
    }
  };

  _validateEmail = text => {
    if (text.trim().length > 0) {
      let reg = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
      if (reg.test(text) === false) {
        return false;
      } else {
        return true;
      }
    } else {
      return true;
    }
  };

  _updateButtonClick = () => {
    let pictureExtension = '';
    if (this.state.fileType !== '') {
      pictureExtension = this.state.fileType.split('/')[1];
    } else {
      pictureExtension = '';
    }
    const Dob_Format = moment(this.state.dob, 'DD/MM/YYYY').format(
      'YYYY/MM/DD',
    );
    let postData = {
      User_Profile_Picture: this.state.fileUri,
      Picture_Extension: pictureExtension,
      UserName: this.state.phoneNumber,
      Gender: this.state.gender,
      // Name: this.state.name,
      First_Name: this.state.firstName,
      Middle_Name: this.state.middleName,
      Sur_Name: this.state.surName,
      Email_Id: this.state.email,
      Dob: Dob_Format,
      isRemoveProfilePic: this.state.isRemoveProfilePic,
      profileImageName: this.state.fileName,
    };

    let body = new FormData();
    body.append('UserName', postData.UserName);
    body.append('Gender', postData.Gender);
    // body.append('Name', postData.Name);
    body.append('First_Name', postData.First_Name);
    body.append('Middle_Name', postData.Middle_Name);
    body.append('Sur_Name', postData.Sur_Name);
    if (this.state.isRemoveProfilePic === 'true') {
      body.append('User_Profile_Picture', '');
    } else {
      if (
        postData.User_Profile_Picture !== undefined &&
        postData.User_Profile_Picture.length > 0
      ) {
        body.append('User_Profile_Picture', {
          uri: postData.User_Profile_Picture,
          name: 'User_Profile_Picture',
          filename: postData.profileImageName,
          type: 'image/' + postData.Picture_Extension,
        });
      } else {
        body.append('User_Profile_Picture', '');
      }
    }
    body.append('Picture_Extension', postData.Picture_Extension);
    body.append('Mobile_No', postData.UserName);
    body.append('Email_Id', postData.Email_Id);
    body.append('Dob', postData.Dob);
    body.append('IsRemove_Profile_Picture', postData.isRemoveProfilePic);

    console.log('Bodyhhhh ,', body);
    this.props.updateProfileDetails(body, isSuccess => {
      console.log("isSuccess", isSuccess);
      if (isSuccess) {
        this.setState({
          isEditable: false,
        });
        AsyncStorage.setItem(
          Constants.ASYNC.ASYNC_USER_IMAGE_URL,
          this.state.userImageUrl,
        );
      }
    });
  };

  _convertByteToMB = () => {
    var bytes = this.props.profileUploadSize;
    var sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Byte';
    var i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
  };

  _showProfileView = () => {
    if (this.state.userImageUrl !== '') {
      return (
        <View style={{ flexDirection: 'row' }}>
          <Image
            onLoadStart={() => {
              this.setState({ imageLoading: true });
            }}
            style={styles.headerRightImage}
            source={{ uri: this.state.userImageUrl }}
            onLoadEnd={() => {
              this.setState({ imageLoading: false });
            }}
          />
          <ActivityIndicator
            style={styles.activityIndicator}
            animating={this.state.imageLoading}
          />
          {this.state.isEditable ? (
            <TouchableOpacity onPress={() => this._onPressRemoveProfile()}>
              <Image
                style={{ width: 20, height: 20 }}
                source={require('../../images/black_cross.png')}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      );
    } else {
      return (
        <Image
          style={styles.headerRightImage}
          source={require('../../images/profileImg.png')}
        />
      );
    }
  };

  _onPressRemoveProfile = () => {
    this.setState({
      isRemoveProfilePic: 'true',
      userImageUrl: '',
      fileName: '',
      fileType: '',
      fileUri: '',
    });
  };

  _openDateTimePicker = () => {
    // if (Platform.OS === 'android') {
    //   console.log('dob --- ', this.state.dob, new Date(this.state.dob));
    //   const date = moment(this.state.dob, [
    //     'DD/MM/YYYY'
    //   ]).format('YYYY-MM-DD');
    //   DateTimePickerAndroid.open({
    //     mode: 'date',
    //     value: new Date(date),
    //     onChange: (e, d) => {
    //       const {
    //         type
    //       } = e;

    //       if (type === 'set') {
    //         const dt = moment(d).format('DD/MM/YYYY');
    //         this.setState({
    //           dob: dt,
    //         });
    //         console.log(dt);
    //       }
    //     }
    //   });
    // } else if (Platform.OS === 'ios') {
    // }
    this.setState({
      isDatePickerOpen: true,
    });
  };

  _renderBottomButtons = () => {
    return (
      <View style={styles.buttonView}>
        <TouchableOpacity
          onPress={() => {
            this.state.isEditable
              ? this._closeAlert()
              : nativationPop();
              // : Actions.pop();
          }}>
          <ButtonBack />
        </TouchableOpacity>
      </View>
    );
  };
  _renderBodyView = () => {
    const { name, firstName, middleName, surName, dob, email, phoneNumber, isEditable } = this.state;
console.log("firstName", this.state);
    const currentDate = new Date();
    const date = currentDate.getDate() >= 10 ? currentDate.getDate() : `0${currentDate.getDate()}`;
    const month = currentDate.getMonth() >= 9 ? currentDate.getMonth() + 1 : `0${currentDate.getMonth() + 1}`;
    const formattedDate = `${date}/${month}/${currentDate.getFullYear()}`;
    
    return (
      <View style={styles.mainContainer}>
        <View style={styles.profileHeader}>
          <Text style={styles.profileText}>My Profile</Text>
          <TouchableOpacity
            style={styles.headerCloseImageView}
            onPress={() => {
              isEditable
                ? this._closeAlert()
                : nativationPop();
                // : Actions.pop();
            }}>
            <Image
              style={styles.headerCloseImage}
              resizeMode="contain"
              source={require('../../images/black_cross.png')}
            />
          </TouchableOpacity>
        </View>
        <View style={styles.divider} />
        <KeyboardAwareScrollView 
          keyboardShouldPersistTaps={'handled'} 
          style={styles.ScrollContainer}
          extraScrollHeight={Platform.OS === 'android' ? 150 : 20}
          enableOnAndroid={true}
          enableAutomaticScroll={true}
        >
          <TouchableOpacity style={styles.editTextView}>
            <Text
              style={styles.editText}
              onPress={() => {
                this.setState({
                  isEditable: !isEditable,
                  // name: this.props.profileDetails.Name,
                  firstName: this.props.profileDetails?.First_Name || '',
                  middleName: this.props.profileDetails?.Middle_Name || '',
                  surName: this.props.profileDetails?.Sur_Name || '',
                  email: this.props.profileDetails?.User_Email_Id || '',
                  userImageUrl: this.props.profileDetails?.User_Image_URL || '',
                  dob: moment(
                    this.props.profileDetails?.User_DOB,
                    'YYYY/MM/DD',
                  ).format('DD/MM/YYYY'),
                });
                this.firstName.focus();
              }}>
              {this.state.isEditable === true ? (
                <Text>Cancel</Text>
              ) : (
                <Text>Edit Profile</Text>
              )}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              this.state.isEditable ? this._chooseImageAlert() : {}
            }
            style={styles.innerContainer}>
            <Text style={styles.headerText}>{ProfileName}</Text>
            {this._showProfileView()}
          </TouchableOpacity>

          <View style={styles.secondInnerContainer}>
            {/* <View style={styles.innerbody}>
              <Text style={styles.bodyheaderText}>Full Name</Text>
              <TextInput
                ref={input => (this.FirstName = input)}
                style={[
                  styles.bodyText,
                  {borderBottomWidth: isEditable === true ? 0.5 : 0},
                ]}
                value={name}
                editable={isEditable}
                autoCapitalize={'none'}
                underlineColorAndroid="transparent"
                returnKeyType={'next'}
                onSubmitEditing={() => this.email.focus()}
                onChangeText={name => this.setState({name})}
              />
            </View> */}

            <View style={styles.innerbody}>
              <Text style={styles.bodyheaderText}>First Name</Text>
              <TextInput
                ref={input => (this.firstName = input)}
                style={[
                  styles.bodyText,
                  { borderBottomWidth: isEditable === true ? 0.5 : 0 },
                ]}
                value={firstName ? String(firstName) : ''}
                editable={isEditable}
                autoCapitalize={'words'}
                autoCorrect={false}
                underlineColorAndroid="transparent"
                returnKeyType={'next'}
                onSubmitEditing={() => this.middleName.focus()}
                onChangeText={firstName => this.setState({ firstName: firstName ? String(firstName) : '' })}
              />
            </View>

            <View style={styles.innerbody}>
              <Text style={styles.bodyheaderText}>Middle Name</Text>
              <TextInput
                ref={input => (this.middleName = input)}
                style={[
                  styles.bodyText,
                  { borderBottomWidth: isEditable === true ? 0.5 : 0 },
                ]}
                value={middleName ? String(middleName) : ''}
                editable={isEditable}
                autoCapitalize={'words'}
                autoCorrect={false}
                underlineColorAndroid="transparent"
                returnKeyType={'next'}
                onSubmitEditing={() => this.surName.focus()}
                onChangeText={middleName => this.setState({ middleName: middleName ? String(middleName) : '' })}
              />
            </View>

            <View style={styles.innerbody}>
              <Text style={styles.bodyheaderText}>Sur Name</Text>
              <TextInput
                ref={input => (this.surName = input)}
                style={[
                  styles.bodyText,
                  { borderBottomWidth: isEditable === true ? 0.5 : 0 },
                ]}
                value={surName ? String(surName) : ''}
                editable={isEditable}
                autoCapitalize={'words'}
                autoCorrect={false}
                underlineColorAndroid="transparent"
                returnKeyType={'next'}
                onSubmitEditing={() => this.email.focus()}
                onChangeText={surName => this.setState({ surName: surName ? String(surName) : '' })}
              />
            </View>


            <View style={styles.innerbody}>
              <Text style={styles.bodyheaderText}>Password</Text>
              <TextInput
                value={'*******'}
                style={[styles.bodyText]}
                editable={false}
                onChange={this.handlePassword}
              />
            </View>

            <View style={styles.innerbody}>
              <Text style={styles.bodyheaderText}>Email</Text>
              <TextInput
                ref={input => (this.email = input)}
                style={[
                  styles.bodyText,
                  { borderBottomWidth: isEditable === true ? 0.5 : 0 },
                ]}
                value={email ? String(email) : ''}
                editable={isEditable}
                autoCapitalize={'none'}
                autoCorrect={false}
                keyboardType={'email-address'}
                underlineColorAndroid="transparent"
                returnKeyType={'done'}
                onChangeText={email => this.setState({ email: email ? String(email) : '' })}
              />
            </View>

            <View style={styles.innerbody}>
              <Text style={styles.bodyheaderText}>D.O.B</Text>

              {/* <DatePicker
                style={{
                  flex: 1,
                  width: deviceWidth - 60,
                  marginVertical: 8,
                  borderBottomWidth: isEditable === true ? 0.5 : 0,
                  borderBottomColor: '#A9A9A9',
                }}
                date={dob}
                mode={'date'}
                maxDate={new Date()}
                showIcon={false}
                disabled={!isEditable}
                placeholderTextColor={Constants.COLOR.FONT_HINT}
                format={'DD/MM/YYYY'}
                confirmBtnText={'Done'}
                cancelBtnText={'Cancel'}
                onDateChange={date => {
                  this.setState({ dob: date });
                }}
                customStyles={{
                  placeholderText: {
                    fontSize: Constants.FONT_SIZE.M,
                    color: Constants.COLOR.FONT_HINT,
                  },
                  dateText: {
                    fontSize: Constants.FONT_SIZE.M,
                  },
                  dateInput: {
                    paddingVertical: deviceHeight / 133.4,
                    borderWidth: 0,
                    alignItems: 'flex-start',
                  },
                  disabled: {
                    backgroundColor: Constants.COLOR.BACKGROUND_COLOR_SCREEN,
                  },
                }}
              /> */}
              <View>
                <Pressable
                  onPress={() => {
                    console.log('date text click', isEditable)
                    if (Platform.OS === 'android') {
                      if (isEditable) {
                        this._openDateTimePicker();
                      }
                    }
                  }}
                >
                  <TextInput
                    style={[
                      styles.bodyText,
                      { borderBottomWidth: isEditable === true ? 0.5 : 0 },
                    ]}
                    placeholder='Enter the Date of Birth'
                    placeholderTextColor={Constants.COLOR.FONT_HINT}
                    value={
                      (this.state.dob !== "" && this.state.dob !== 'Invalid date')
                        ? this.state.dob
                        : formattedDate
                    }
                    underlineColorAndroid={"transparent"}
                    returnKeyType={'next'}
                    editable={false}
                    onPressOut={() => {
                      if (Platform.OS === 'ios') {
                        if (isEditable) {
                          this._openDateTimePicker();
                        }
                      }
                    }}
                  />
                </Pressable>
              </View>
              {
                Boolean(this.state.isDatePickerOpen)
                && <>
                  <DatePicker
                    modal
                    theme='light'
                    open={this.state.isDatePickerOpen}
                    // date={
                    //   new Date(moment(this.state.dob, ['DD/MM/YYYY']).format('YYYY-MM-DD'))
                    //   // new Date(this.state.dob)
                    //   // new Date()
                    // }
                    date={
                      this.state.dob !== 'Invalid date' && this.state.dob !== ''
                        ? new Date(moment(this.state.dob, ['DD/MM/YYYY']).format('YYYY-MM-DD'))
                        : new Date()
                    }
                    mode={'date'}
                    onConfirm={(date) => {
                      const dt = moment(date).format('DD/MM/YYYY');
                      this.setState({
                        dob: dt,
                        isDatePickerOpen: false,
                      })
                    }}
                    onCancel={() => {
                      this.setState({
                        isDatePickerOpen: false,
                      })
                    }}
                    // textColor='black'
                  />
                </>
              }
              {/* Below is the updated datepicker for android and ios (but ios not working) */}
              {/* {
                Platform.OS === 'android'
                && <>
                  <View>
                    <Pressable
                      onPress={() => {
                        if (isEditable) {
                          this._openDateTimePicker();
                        }
                      }}
                    >
                      <TextInput
                        style={[
                          styles.bodyText,
                          { borderBottomWidth: isEditable === true ? 0.5 : 0 },
                        ]}
                        placeholder='Enter the Date of Birth'
                        placeholderTextColor={Constants.COLOR.FONT_HINT}
                        value={this.state.dob}
                        underlineColorAndroid={"transparent"}
                        returnKeyType={'next'}
                        editable={false}
                      />
                    </Pressable>
                  </View>
                </>
              }
              {
                Platform.OS === 'ios'
                && <>
                  {
                    isEditable
                      ? <>
                        <DatePicker
                          style={{
                            ...styles.bodyText,
                            height: 50
                          }}
                          // date={this.state.dob}
                          value={
                            this.state.dob !== 'Invalid date' && this.state.dob !== ''
                              ? new Date(moment(this.state.dob, ['DD/MM/YYYY']).format('YYYY-MM-DD'))
                              : new Date()
                          }
                          mode={'date'}
                          placeholderText={'Enter the Date of Birth'}
                          dateFormat={'DD/MM/YYYY'}
                          onChange={(e, date) => {
                            console.log('date change');
                            if (e.type === 'set') {
                              const ndate = moment(date).format('DD/MM/YYYY');
                              this.setState({
                                dob: ndate,
                              });
                            }
                          }}
                          // showIcon={false}
                          maximumDate={new Date()}
                          placeholder={'Enter the Date of Birth'}
                          placeholderTextColor={Constants.COLOR.FONT_HINT}
                          format={'DD/MM/YYYY'}
                          confirmBtnText={'Done'}
                          cancelBtnText={'Cancel'}
                          // onDateChange={dob => {
                          //   this.setState({ dob });
                          // }}
                          display={'spinner'}
                        />
                      </>
                      : <>
                        <TextInput
                          style={[
                            styles.bodyText,
                            { borderBottomWidth: isEditable === true ? 0.5 : 0 },
                          ]}
                          placeholder='Enter the Date of Birth'
                          placeholderTextColor={Constants.COLOR.FONT_HINT}
                          value={this.state.dob}
                          underlineColorAndroid={"transparent"}
                          returnKeyType={'next'}
                          editable={false}
                        />
                      </>
                  }

                </>
              } */}
            </View>

            <View style={styles.innerbody}>
              <Text style={styles.bodyheaderText}>Phone No/Referral code</Text>
              <TextInput
                value={phoneNumber ? String(phoneNumber) : ''}
                style={styles.bodyText}
                editable={false}
                keyboardType="number-pad"
                returnKeyType={'done'}
                onChangeText={phoneNumber => this.setState({ phoneNumber: phoneNumber ? String(phoneNumber) : '' })}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={() => {
              this.state.isEditable
                ? this._validateInputs()
                : this._navigateDashboardScreen();
            }}
            style={styles.button}>
            <Text style={styles.buttonText}>
              {' '}
              {this.state.isEditable === true ? (
                <Text>Update</Text>
              ) : (
                <Text>Home</Text>
              )}
            </Text>
          </TouchableOpacity>
        </KeyboardAwareScrollView>
      </View>
    );
  };
}

const mapStateToProps = (state, props) => {
  //props can be called as ownProps

  const {
    profileState: { isProfileLoading, profileDetails },
    configState: { profileUploadSize, menuList },
  } = state;

  return {
    isProfileLoading,
    profileDetails,
    profileUploadSize,
    menuList,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    { getProfileDetails, updateProfileDetails },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(ProfileScreen);

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: Constants.COLOR.BACKGROUND_COLOR_SCREEN,
  },
  ScrollContainer: { paddingVertical: 10, paddingHorizontal: 20 },
  innerContainer: {
    flexDirection: 'row',
    marginHorizontal: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondInnerContainer: {
    flexDirection: 'column',
    marginHorizontal: 10,
    paddingTop: 20,
  },
  innerbody: {
    marginVertical: 8,
  },
  headerText: {
    flex: 3,
    color: '#757677',
    fontSize: Constants.FONT_SIZE.XXXL,
    marginHorizontal: 5,
  },
  bodyheaderText: {
    fontSize: Constants.FONT_SIZE.M,
    color: '#fb5861',
    marginRight: 50,
  },
  bodyText: {
    fontSize: Constants.FONT_SIZE.M,
    color: 'black',
    marginVertical: 8,
    borderBottomColor: '#A9A9A9',
  },
  header: {
    flexDirection: 'row',
    flex: 1,
    paddingTop: 30,
  },
  button: {
    backgroundColor: '#040619',
    alignItems: 'center',
    borderRadius: 25,
    width: deviceWidth / 3.9,
    marginTop: 15,
    alignSelf: 'center',
    shadowColor: 'rgba(0, 0, 0, 0.1)',
    shadowOpacity: 1.0,
    elevation: 6,
    shadowRadius: 15,
    marginBottom: 35,
  },
  buttonText: {
    fontSize: Constants.FONT_SIZE.S,
    paddingVertical: 10,
    textAlign: 'center',
    color: '#FFFFFF',
  },

  headerRightImage: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    alignSelf: 'flex-end',
    alignContent: 'flex-end',
    borderRadius: deviceHeight / 8 / 2,
    width: deviceHeight / 8,
    height: deviceHeight / 8,
  },

  headerContainer: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
    //marginTop: 5,
    //  marginLeft: 5,
    // marginBottom: 2,
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    alignItems: 'center',
    height: 60,
  },
  profileText: {
    fontSize: Constants.FONT_SIZE.L,
    color: '#757677',
    fontWeight: 'bold',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#757677',
  },
  headerCloseImageView: {},
  headerCloseImage: {
    width: deviceHeight / 35,
    height: deviceHeight / 35,
    marginTop: 10,
    marginRight: 15,
  },
  editTextView: {
    textAlign: 'right',
    alignContent: 'flex-end',
    alignItems: 'flex-end',
    alignSelf: 'flex-end',
    padding: 10,
  },
  editText: {
    // color: '#1E75C0',
    color: Constants.COLOR.THEME_COLOR,
    textAlign: 'right',
    alignContent: 'flex-end',
    alignItems: 'flex-end',
    alignSelf: 'flex-end',
  },
  calenderContainer: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calenderSubContainer: {
    width: deviceWidth / 1.2,
    height: deviceWidth / 1.3,
    backgroundColor: Constants.COLOR.WHITE_COLOR,
    borderColor: Constants.COLOR.WHITE_COLOR,
    elevation: 2,
  },
  buttonView: {
    flex: 1,
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 20,
    marginHorizontal: 0,
    flexDirection: 'row',
  },
  activityIndicator: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
});
