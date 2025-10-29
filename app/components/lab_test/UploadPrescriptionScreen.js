/*************************************************
 * SukraasLIS
 * @exports
 * @class AddUsersScreen.js
 * @extends Component
 * Created by Monisha on 29/05/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, {Component} from 'react';
import {
  Text,
  View,
  StyleSheet,
  Dimensions,
  Image,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import Constants from '../../util/Constants';
import Utility from '../../util/Utility';
// import {Actions} from 'react-native-router-flux';
import {Dropdown} from 'react-native-material-dropdown-v2';
// import DatePicker from 'react-native-datepicker';
// import DatePicker from '@react-native-community/datetimepicker';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import DeviceInfo from 'react-native-device-info';
import {check, request, openSettings, PERMISSIONS, RESULTS} from 'react-native-permissions';
import LabTestScreen from '../lab_test/LabTestScreen';
import LoadingScreen from '../common/LoadingScreen';
import {pick, types, isErrorWithCode, errorCodes} from '@react-native-documents/picker';
// import {AsyncStorage} from 'react-native';
// import RNFetchBlob from 'rn-fetch-blob';
import RNFetchBlob from 'react-native-blob-util';
import store from '../../store';
import * as ImagePicker from 'react-native-image-picker';
import { nativationPop, navigationSetParams } from '../../rootNavigation';
var RNFS = require('react-native-fs');

const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;

const options = {
  title: 'Select Avatar',
  storageOptions: {
    skipBackup: true,
    path: 'images',
    mediaType: 'photo',
  },
};

class UploadPrescriptionScreen extends Component {
  static propTypes = {};
  constructor(props) {
    super(props);
    this.state = {
      name: '',
      dob: new Date(),
      gender: '',
      relation: '',
      selectedGender: '',
      filePath: '',
      fileData: {},
      fileUri: '',
      fileType: '',
      isUploading: false,
      fileName: '',
    };
  }

  _closeClick = () => {
    const {fileUri, fileType, fileData, fileName} = this.state;
    // Actions.pop({
    //   refresh: {
    //     fileUri: fileUri,
    //     fileData: {base64: fileData, type: fileType, fileName: fileName},
    //   },
    //   timeout: 1,
    // });
    // navigationSetParams({
    //   fileUri: fileUri,
    //   fileData: {base64: fileData, type: fileType, fileName: fileName},
    // });

    if (Boolean(fileUri) && fileUri !== '') {
      this.props.route.params.onGoBack({
        fileUri,
        fileData: {
          base64: fileData,
          type: fileType,
          fileName,
          fileUri,
        },
      });
    }
    setTimeout(() => {
      nativationPop();
    }, 300);
  };

  _chooseDocumented = async function() {
    console.log('_chooseDocumented called, setting isUploading to true');
    this.setState({isUploading: true});
    try {
      console.log('Opening document picker with types: images and pdf');
      // In v10+, use pick() function and it returns an array
      const results = await pick({
        type: [types.images, types.pdf],
        copyTo: 'cachesDirectory',
      });
      console.log('Document picker returned:', results);
      
      // pick() returns an array, get the first selected file
      const res = results[0];
      console.log('Selected file:', res);
      console.log('Document details - uri:', res.uri, 'fileCopyUri:', res.fileCopyUri, 'type:', res.type, 'name:', res.name, 'size:', res.size);
      
      // In v10+, use fileCopyUri if available (from copyTo option), otherwise use uri
      const fileUri = res.fileCopyUri || res.uri;
      console.log('Using fileUri:', fileUri);
      
      if (
        res.type === 'image/jpeg' ||
        res.type === 'image/jpg' ||
        res.type === 'image/png' ||
        res.type === 'application/tif' ||
        res.type === 'application/gif' ||
        res.type === 'application/svg' ||
        res.type === 'application/pdf'
      ) {
        if (store.getState().configState.uploadSize !== '') {
          if (store.getState().configState.uploadSize > res.size) {
            if (Platform.OS === 'ios') {
              const decodedPath = decodeURIComponent(fileUri);

              // Actions.pop({
              //   refresh: {
              //     fileUri: decodedPath,
              //     // fileType: res.type,
              //     fileData: {
              //       base64: '',
              //       type: res.type,
              //       fileUri: decodedPath,
              //       fileName: res.name,
              //     },
              //   },
              //   timeout: 1,
              // });
              // navigationSetParams({
              //   fileUri: decodedPath,
              //   // fileType: res.type,
              //   fileData: {
              //     base64: '',
              //     type: res.type,
              //     fileUri: decodedPath,
              //     fileName: res.name,
              //   },
              // });
              if (Boolean(decodedPath) && decodedPath !== '') {
                this.props.route.params.onGoBack({
                  fileUri: decodedPath,
                  fileData: {
                    base64: '',
                    fileUri: decodedPath,
                    type: res.type,
                    fileName: res.name,
                  },
                });
              }
              setTimeout(() => {
                nativationPop();
              }, 500);
            } else {
              this._covertBase64(fileUri, res.type, res.name);
            }
          } else {
            this.setState({isUploading: false});
            Utility.showAlert(
              Constants.ALERT.TITLE.ERROR,
              'File size should be less than ' + this._convertByteToMB(),
            );
          }
        } else {
          if (Platform.OS === 'ios') {
            const decodedPath = decodeURIComponent(fileUri);

            // Actions.pop({
            //   refresh: {
            //     fileUri: decodedPath,
            //     // fileType: res.type,
            //     fileData: {
            //       base64: '',
            //       type: res.type,
            //       fileUri: decodedPath,
            //       fileName: res.name,
            //     },
            //   },
            //   timeout: 1,
            // });
            // navigationSetParams({
            //   fileUri: decodedPath,
            //   // fileType: res.type,
            //   fileData: {
            //     base64: '',
            //     type: res.type,
            //     fileUri: decodedPath,
            //     fileName: res.name,
            //   },
            // });
            if (Boolean(decodedPath) &&  decodedPath !== '') {
              this.props.route.params.onGoBack({
                fileUri: decodedPath,
                fileData: {
                  base64: '',
                  type: res.type,
                  fileName: res.name,
                  fileUri: decodedPath,
                },
              });
            }
            setTimeout(() => {
              nativationPop();
            }, 500);
          } else {
            this._covertBase64(fileUri, res.type, res.name);
          }
        }
      } else {
        this.setState({isUploading: false});
        Utility.showAlert(
          Constants.ALERT.TITLE.ERROR,
          Constants.VALIDATION_MSG.UPLOAD_FORMAT,
        );
      }
    } catch (err) {
      console.log('Document picker catch block entered');
      console.log('Error type:', typeof err);
      console.log('Error object:', err);
      console.log('Error message:', err?.message);
      console.log('Error code:', err?.code);
      console.log('Error name:', err?.name);
      
      this.setState({isUploading: false});
      
      // In v10+, use isErrorWithCode and errorCodes from the library
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        console.log('✅ User cancelled document picker');
        // User cancelled, this is normal behavior, don't show alert
      } else {
        console.log('❌ Document picker error occurred');
        console.error('Full error object:', err);
        console.error('Error message:', err?.message);
        console.error('Error code:', err?.code);
        console.error('Error name:', err?.name);
        console.error('Error stack:', err?.stack);
        try {
          console.error('Error JSON:', JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
        } catch (e) {
          console.error('Could not stringify error:', e);
        }
        
        // Show detailed error to user
        const errorMsg = err?.message || err?.code || 'Unknown error occurred';
        Alert.alert(
          'Document Picker Error', 
          `Failed to pick document: ${errorMsg}\n\nPlease try again or contact support if this persists.`
        );
      }
    }
  };

  _convertByteToMB = () => {
    var bytes = store.getState().configState.uploadSize;
    var sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) {
      return '0 Byte';
    }
    var i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
  };

  _covertBase64 = (uri, type, name) => {
    var str_array = type.split('/');
    console.log('rnfetchblob', uri, type, name);
  
    RNFetchBlob.fs.readFile(uri, 'base64').then(data => {
      console.log('from camera', data);
      this.setState(
        {
          fileData: data,
          fileUri: uri,
          fileType: type,
          fileName: name,
        },
        () => {
          const {fileUri, fileType, fileData, fileName} = this.state;
          // Actions.pop({
          //   refresh: {
          //     fileUri: fileUri,
          //     fileType: fileType,
          //     fileData: {
          //       base64: fileData,
          //       type: fileType,
          //       fileUri: fileUri,
          //       fileName: fileName,
          //     },
          //   },
          //   timeout: 1,
          // });
          // navigationSetParams({
          //   fileUri: fileUri,
          //   fileType: fileType,
          //   fileData: {
          //     base64: fileData,
          //     type: fileType,
          //     fileUri: fileUri,
          //     fileName: fileName,
          //   },
          // });
          console.log('setting ongoback, ', fileUri, fileType, fileData, fileName);
          if (Boolean(fileUri) && fileUri !== '') {
            this.props.route.params.onGoBack({
              fileUri,
              fileType: fileType,
              fileData: {
                base64: fileData,
                type: fileType,
                fileName,
                fileUri,
              },
            });
          }
          setTimeout(() => {
            nativationPop();
          }, 500);
        },
      );
    });
  };

  _openGallery = async () => {
    console.log('_openGallery called, Platform:', Platform.OS);
    
    // On iOS, document picker doesn't need explicit photo library permission
    // It uses the system document picker which handles permissions internally
    if (Platform.OS === 'ios') {
      console.log('iOS: Opening document picker directly');
      this._chooseDocumented();
      return;
    }

    // Android requires explicit storage permissions
    // Start loading immediately for better UX
    console.log('Android: Starting loading state');
    this.setState({isUploading: true});
    
    try {
      console.log('Android: Checking storage permission...');
      // Android 13+ (API 33+) requires READ_MEDIA_IMAGES
      const systemVersion = DeviceInfo.getSystemVersion();
      const permission = parseFloat(systemVersion) >= 13 
        ? PERMISSIONS.ANDROID.READ_MEDIA_IMAGES
        : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;

      console.log('Android version:', systemVersion, 'Using permission:', permission);

      const result = await check(permission);
      console.log('Photo library permission check result:', result);

      if (result === RESULTS.GRANTED) {
        console.log('Permission granted, opening document picker');
        // Don't set isUploading here, _chooseDocumented will handle it
        this._chooseDocumented();
      } else if (result === RESULTS.DENIED || result === RESULTS.LIMITED) {
        console.log('Permission denied/limited, requesting...');
        // Keep loading during permission request
        const requestResult = await request(permission);
        console.log('Photo library permission request result:', requestResult);
        
        if (requestResult === RESULTS.GRANTED || requestResult === RESULTS.LIMITED) {
          console.log('Permission granted after request, opening document picker');
          this._chooseDocumented();
        } else if (requestResult === RESULTS.BLOCKED) {
          // Permission denied and now blocked, go to settings
          console.log('Permission blocked, showing settings alert');
          this.setState({isUploading: false});
          Alert.alert(
            'Photo Library Permission Required',
            'Photo library access is required to select files. Please enable it in Settings.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Open Settings', onPress: () => openSettings() }
            ]
          );
        } else {
          // Permission denied but not blocked yet
          console.log('Permission denied');
          this.setState({isUploading: false});
          Alert.alert(
            'Photo Library Permission Denied',
            'Photo library access is required to select files.',
            [{ text: 'OK' }]
          );
        }
      } else if (result === RESULTS.BLOCKED) {
        // Permission was previously blocked, go directly to settings
        console.log('Permission already blocked, showing settings alert');
        this.setState({isUploading: false});
        Alert.alert(
          'Photo Library Permission Blocked',
          'Photo library access is blocked. Please enable it in Settings to select files.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => openSettings() }
          ]
        );
      } else {
        console.log('Permission result unknown:', result, 'opening document picker anyway');
        this._chooseDocumented();
      }
    } catch (error) {
      console.error('Photo library permission error:', error);
      this.setState({isUploading: false});
      Alert.alert('Error', 'Failed to check photo library permission');
    }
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
        this._launchCameraPic();
      } else if (result === RESULTS.DENIED || result === RESULTS.LIMITED) {
        const requestResult = await request(permission);
        console.log('Camera permission request result:', requestResult);
        
        if (requestResult === RESULTS.GRANTED || requestResult === RESULTS.LIMITED) {
          this._launchCameraPic();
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
            'Camera access is required to take pictures of your prescription.',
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
        this._launchCameraPic();
      }
    } catch (error) {
      console.error('Camera permission error:', error);
      Alert.alert('Error', 'Failed to check camera permission');
    }
  };

  _localPath = (image, response) => {
    console.log('Cache directory path is ', image);
    const fileName = image.split('/').pop();
    console.log('Filename is ', fileName);
    const newPath = `${
      RNFS.TemporaryDirectoryPath
    }/${new Date().getTime()}.jpg`; // You don't really need the `'file://` prefix
    console.log(newPath);

    // COPY the file
    RNFS.copyFile(image, newPath)
      .then(success => {
        console.log('IMG COPIED!');
        console.log(newPath);
        const decodedPath = decodeURIComponent(newPath);
        console.log('decodedPath', decodedPath);
        RNFS.exists(decodedPath)
          .then(success => {
            console.log('IMG THERE!');
          })
          .catch(error => {
            console.log(error.message);
          });

        // Actions.pop({
        //   refresh: {
        //     fileUri: newPath,
        //     // fileType: res.type,
        //     fileData: {
        //       base64: response.assets[0].base64,
        //       type: response.assets[0].type,
        //       fileUri: decodedPath,
        //       fileName: fileName,
        //     },
        //   },
        //   timeout: 1,
        // });
        // navigationSetParams({
        //   fileUri: newPath,
        //   // fileType: res.type,
        //   fileData: {
        //     base64: response.assets[0].base64,
        //     type: response.assets[0].type,
        //     fileUri: decodedPath,
        //     fileName: fileName,
        //   },
        // });
        if (response?.assets?.length) {
          this.props.route.params.onGoBack({
            fileUri: newPath,
            fileData: {
              type: response.assets[0].type,
              base64: response.assets[0].base64,
              fileName,
              fileUri: decodedPath,
            },
          });
        }
        setTimeout(() => {
          nativationPop();
        }, 500);
      })
      .catch(err => {
        console.log(err.message);
      });
  };

  _launchCameraPic = async () => {
    this.setState({isUploading: true});
    ImagePicker.launchCamera(
      {
        mediaType: 'photo',
        includeBase64: true,
        maxHeight: 1600,
        maxWidth: 1600,
        saveToPhotos: true,
      },
      response => {
        console.log('Launch Camera', response);
        if (response.didCancel) {
          this.setState({isUploading: false});
        } else if (response.error) {
          this.setState({isUploading: false});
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
          this.setState({isUploading: false});
          Alert.alert(response.customButton);
        } else if (response.assets && response.assets.length > 0) {
          if (store.getState().configState.uploadSize !== '') {
            // if (store.getState().configState.uploadSize > response.fileSize) {
            if (Platform.OS === 'ios') {
              const decodedPath = decodeURIComponent(response.assets[0].uri);

              this._localPath(decodedPath, response);
            } else {
              this._covertBase64(
                response.assets[0].uri,
                response.assets[0].type,
                response.assets[0].fileName,
              );
            }
            // } else {
            //   this.setState({isUploading: false});
            //   Utility.showAlert(
            //     Constants.ALERT.TITLE.ERROR,
            //     'File size should be less than ' + this._convertByteToMB(),
            //   );
            // }
          } else {
            if (Platform.OS === 'ios') {
              const decodedPath = decodeURIComponent(response.assets[0].uri);

              this._localPath(decodedPath, response);
            } else {
              this._covertBase64(
                response.assets[0].uri,
                response.assets[0].type,
                response.assets[0].fileName,
              );
            }
          }
        } else {
          this.setState({isUploading: false});
          Alert.alert('Camera Error', 'Failed to capture image');
        }
      },
    );
  };

  _renderContentView() {
    return (
      <View
        style={{
          borderRadius: 0.5,
          flex: 1,
          height: Platform.OS == 'ios' ? deviceHeight + 20 : deviceHeight - 150,
          borderStyle: 'dashed',
          borderWidth: 1,
          top: 10,
          marginBottom: 30,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: Constants.COLOR.UPLOAD_FILES_BG,
        }}>
        <Image source={require('../../images/cloud_upload.png')} />
        <Text
          style={{
            fontSize: Constants.FONT_SIZE.XXL,
            fontWeight: '500',
            paddingVertical: 20,
          }}>
          BROWSE FILES HERE
        </Text>
        <Text
          style={{
            textAlign: 'center',
            fontSize: Constants.FONT_SIZE.M,
            paddingHorizontal: Platform.OS == 'ios' ? 60 : 40,
          }}>
          Take a picture or Browse files here of browse your device
        </Text>
        <TouchableOpacity
          onPress={() => {
            this._openGallery();
          }}
          style={{
            backgroundColor: Constants.COLOR.CUSTOMER_CALL_BG_COLOR,
            marginTop: 30,
            paddingVertical: 10,
            width: deviceHeight * 0.25,
            borderRadius: 20,
          }}>
          <Text
            style={{
              textAlign: 'center',
              fontSize: Constants.FONT_SIZE.S,
              color: Constants.COLOR.WHITE_COLOR,
            }}>
            BROWSE FILES
          </Text>
        </TouchableOpacity>
        <Text style={{paddingVertical: 10}}>or</Text>
        <TouchableOpacity
          onPress={() => {
            this._clickPicture();
          }}
          style={{
            backgroundColor: Constants.COLOR.CUSTOMER_CALL_BG_COLOR,
            paddingVertical: 10,
            width: deviceHeight * 0.25,
            borderRadius: 20,
          }}>
          <Text
            style={{
              fontSize: Constants.FONT_SIZE.S,
              color: Constants.COLOR.WHITE_COLOR,
              textAlign: 'center',
              left: Platform.OS == 'ios' ? 0 : 0,
              paddingHorizontal: 10,
            }}>
            CLICK A PICTURE
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  _renderUploadPrescriptionView = () => {
    return (
      <KeyboardAwareScrollView
        keyboardShouldPersistTaps={'handled'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{flexGrow: 1}}
        style={[styles.mainContainer, {paddingHorizontal: 25}]}>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            marginTop: 25,
            justifyContent: 'space-between',
          }}>
          <Text
            style={{
              fontSize: Constants.FONT_SIZE.XL,
              paddingVertical: 16,
              color: Constants.COLOR.BUTTON_BG,
              fontWeight: '600',
            }}>
            Upload Prescription
          </Text>
          <TouchableOpacity
            onPress={() => {
              this._closeClick();
            }}>
            <Image
              style={[styles.closeImageStyle]}
              source={require('../../images/black_cross.png')}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
        {this._renderContentView()}
      </KeyboardAwareScrollView>
    );
  };

  render() {
    if (this.state.isUploading) {
      return <LoadingScreen />;
    } else {
      return this._renderUploadPrescriptionView();
    }
  }
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: Constants.COLOR.LAB_SEARCH_SCREEN_BG,
  },
  closeImageStyle: {
    alignSelf: 'flex-end',
    marginVertical: 16,
    width: deviceHeight / 35,
    height: deviceHeight / 35,
  },
  loginText: {
    color: 'white',
    fontSize: Constants.FONT_SIZE.L,
  },
  textinput: {
    flex: 1,
    color: Constants.COLOR.THEME_COLOR_2,
    padding: 5,
    fontSize: Constants.FONT_SIZE.L,
  },
});

export default UploadPrescriptionScreen;
