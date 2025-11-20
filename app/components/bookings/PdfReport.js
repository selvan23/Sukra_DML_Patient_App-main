/* eslint-disable no-undef */
/* eslint-disable react-native/no-inline-styles */
/*************************************************
 * SukraasLIS
 * @exports
 * @class PdfReport.js
 * @extends Component
 * Created by Kishore on 13/07/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, {Component} from 'react';
import {
  Text,
  View,
  Dimensions,
  Platform,
  // StyleSheet,
  Image,
  PermissionsAndroid,
  Alert,
} from 'react-native';
import Utility from '../../util/Utility';
import Constants from '../../util/Constants';
const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;

import WebView from 'react-native-webview';
import Pdf from 'react-native-pdf';
import {TouchableOpacity} from 'react-native';
// import {Actions} from 'react-native-router-flux';
import ButtonBack from '../common/ButtonBack';
// import RNFetchBlob from 'rn-fetch-blob';
import RNFetchBlob from 'react-native-blob-util';
import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import { pdfReportStyles as styles } from '../../styles';
import { nativationPop } from '../../rootNavigation';

export default class PdfReport extends Component {
  constructor(props) {
    super(props);
    this.WebView = null;
  }
  render() {
    console.log('Nameeee ', this.props?.route?.params.Pt_Name);
    if (Platform.OS === 'ios') {
      return (
        <View style={styles.mainContainer}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'flex-end',
            }}>
            <TouchableOpacity
              onPress={() => {
                console.log('OnPress Download Icon');
                this._onDownloadClick();
              }}>
              <Image
                style={[styles.closeImageStyle]}
                source={require('../../images/download.png')}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                console.log('OnPress Share Icon');
                this._onShareClick();
              }}>
              <Image
                style={[styles.closeImageStyle]}
                source={require('../../images/share.png')}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
          <WebView
            ref={ref => (this.WebView = ref)}
            source={{
              uri: this.props?.route?.params.pdfURL,
            }}
            onError={error => {
              console.log(error);
            }}
            style={styles.subContainer}
            scalesPageToFit
          />
          <View style={styles.buttonBackView}>
            <TouchableOpacity
              onPress={() => {
                // Actions.pop();
                nativationPop();
              }}>
              <ButtonBack />
            </TouchableOpacity>
          </View>
        </View>
      );
    } else {
      return (
        <View style={styles.mainContainer}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-end',
              justifyContent: 'flex-end',
            }}>
            <TouchableOpacity
              onPress={() => {
                console.log('OnPress Download Icon');
                this._onDownloadClick();
              }}>
              <Image
                style={[styles.closeImageStyle]}
                source={require('../../images/download.png')}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                console.log('OnPress Share Icon');
                this._onShareClick();
              }}>
              <Image
                style={[styles.closeImageStyle]}
                source={require('../../images/share.png')}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>
          <Pdf
            source={{
              uri: this.props?.route?.params.pdfURL,
            }}
            onLoadComplete={(numberOfPages, filePath) => {
              console.log(`number of pages: ${numberOfPages}`);
            }}
            onPageChanged={(page, numberOfPages) => {
              console.log(`current page: ${page}`);
            }}
            onError={error => {
              console.log(error);
            }}
            onPressLink={uri => {
              console.log(`Link presse: ${uri}`);
            }}
            style={styles.subContainer}
          />
          <View style={styles.buttonBackView}>
            <TouchableOpacity
              onPress={() => {
                // Actions.pop();
                nativationPop();
              }}>
              <ButtonBack />
            </TouchableOpacity>
          </View>
        </View>
      );
    }
  }
  // _onShareClick = async () => {
  //   try {
  //     const fileUrl = this.props?.route?.params.pdfURL;
  //     const fileName = `temp_share_${Date.now()}.pdf`;
  //     const tempFilePath = `${RNFS.CachesDirectoryPath}/${fileName}`;
      
  //     // Download file to cache directory for sharing
  //     const downloadResult = await RNFS.downloadFile({
  //       fromUrl: fileUrl,
  //       toFile: tempFilePath,
  //       background: false,
  //     }).promise;
      
  //     if (downloadResult.statusCode === 200) {
  //       // Read file as base64 for sharing
  //       const base64Data = await RNFS.readFile(tempFilePath, 'base64');
  //       const shareData = 'data:application/pdf;base64,' + base64Data;
        
  //       await Share.open({
  //         url: shareData,
  //         message: this.props?.route?.params.Pt_Name,
  //         title: 'Share Report',
  //       });
        
  //       // Clean up temporary file
  //       await RNFS.unlink(tempFilePath);
  //     } else {
  //       throw new Error(`Failed to download file for sharing: ${downloadResult.statusCode}`);
  //     }
  //   } catch (error) {
  //     console.log('Share error:', error);
  //     Alert.alert(
  //       'Share Failed',
  //       'Unable to share the file. Please try again.',
  //       [{text: 'OK'}]
  //     );
  //   }
  // };
  
  _onShareClick = async () => {
    try {
      const fileUrl = this.props?.route?.params.pdfURL;
      const fileName = `temp_share_${Date.now()}.pdf`;
      const tempFilePath = `${RNFS.CachesDirectoryPath}/${fileName}`;
  
      // Download file
      const downloadResult = await RNFS.downloadFile({
        fromUrl: fileUrl,
        toFile: tempFilePath,
      }).promise;
  
      if (downloadResult.statusCode === 200) {
        try {
          await Share.open({
            url: 'file://' + tempFilePath,   // ✅ Use file path instead of base64
            title: 'Share Report',
            message: this.props?.route?.params.Pt_Name,
            type: 'application/pdf',        // ✅ Important for Android recognition
          });
        } catch (shareError) {
          // Share.open can reject even when share is successful (e.g., after email is sent)
          // Only show error for actual failures, not user cancellations or successful shares
          const errorMessage = shareError?.message || shareError?.toString() || '';
          const isUserCancellation = 
            errorMessage.includes('User did not share') ||
            errorMessage.includes('User cancelled') ||
            errorMessage.includes('Not_Available') ||
            errorMessage.includes('User canceled') ||
            errorMessage === 'User did not share';
          
          if (!isUserCancellation) {
            // Only show alert for actual errors
            console.log('Share error:', shareError);
            Alert.alert('Share Failed', 'Unable to share the file. Please try again.');
          } else {
            // User cancelled or share completed successfully - no error needed
            console.log('Share cancelled or completed:', shareError);
          }
        }
  
        // Optional: delete file after share
        setTimeout(() => {
          RNFS.unlink(tempFilePath).catch(() => {});
        }, 2000);
      } else {
        Alert.alert('Download Failed', 'Unable to download the file for sharing');
      }
    } catch (error) {
      console.log('Download/Share error:', error);
      Alert.alert('Share Failed', 'Unable to share the file. Please try again.');
    }
  };
  
  _onDownloadClick = () => {
    Alert.alert(
      Constants.ALERT.TITLE.INFO,
      Constants.ALERT.MESSAGE.DOWNLOAD_MESSAGE,
      [
        {
          text: Constants.ALERT.BTN.YES,
          onPress: () => {
            if (Platform.OS === 'ios') {
              this._downloadFiles();
            } else {
              try {
                if (Number(Platform.Version) >= 33) { // In Android 13 no WRITE_EXTERNAL_STORAGE permission is needed 
                  this._downloadFiles();
                } else {
                  PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
                    {
                      title: 'storage title',
                      // message: 'storage_permission',
                      message: 'Please provide storage permission to download files',
                      buttonPositive: 'Yes',
                      buttonNegative: 'No'
                    },
                  ).then(granted => {
                    console.log('permission:: ', granted, PermissionsAndroid);
                    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                      //Once user grant the permission start downloading
                      console.log('Storage Permission Granted.');
                      this._downloadFiles();
                    } else {
                      //If permission denied then show alert 'Storage Permission
                      // Not Granted'
                      Alert.alert('storage_permission not granted');
                    }
                  });
                }
              } catch (err) {
                //To handle permission related issue
                console.log('error', err);
              }
            }
          },
        },
        {text: Constants.ALERT.BTN.NO, onPress: () => {}},
      ],
      {cancelable: false},
    );
  };

  _downloadFiles = async () => {
    try {
      const fileName = `${this.props?.route?.params.Pt_Name}_${Date.now()}.pdf`;
      const downloadDest = `${RNFS.DownloadDirectoryPath}/${fileName}`;
      
      console.log('Downloading to:', downloadDest);
      
      const downloadResult = await RNFS.downloadFile({
        fromUrl: this.props?.route?.params.pdfURL,
        toFile: downloadDest,
        background: false, // Don't use background download to avoid receiver issues
        discretionary: false,
        progress: (res) => {
          const progress = (res.bytesWritten / res.contentLength) * 100;
          console.log('Download progress:', progress.toFixed(2) + '%');
        }
      }).promise;
      
      if (downloadResult.statusCode === 200) {
        console.log('Download completed successfully:', downloadDest);
        Alert.alert(
          'Download Complete',
          `File saved successfully to Downloads folder:\n${fileName}`,
          [{text: 'OK'}]
        );
      } else {
        throw new Error(`Download failed with status code: ${downloadResult.statusCode}`);
      }
    } catch (error) {
      console.log('Download error:', error);
      Alert.alert(
        'Download Failed',
        'Unable to download the file. Please check your internet connection and try again.',
        [{text: 'OK'}]
      );
    }
  };
}

// const styles = StyleSheet.create({
//   mainContainer: {
//     flex: 1,
//   },
//   subContainer: {
//     flex: 1,
//   },
//   buttonBackView: {alignSelf: 'flex-start', marginLeft: 10, marginBottom: 10},
//   closeImageStyle: {
//     alignSelf: 'flex-end',
//     margin: 16,
//     width: deviceHeight / 35,
//     height: deviceHeight / 35,
//   },
// });
