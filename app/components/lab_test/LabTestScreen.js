/*************************************************
 * SukraasLIS
 * @exports
 * @class LabTestScreen.js
 * @extends Component
 * Created by Abdul Rahman on 12/05/2020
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
  FlatList,
} from 'react-native';
import { checkNetworkConnection } from '../../actions/NetworkAction';
import Loading from '../common/Loading';
import LoadingScreen from '../common/LoadingScreen';
import Constants from '../../util/Constants';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Utility from '../../util/Utility';
// import { Actions } from 'react-native-router-flux';
import LabTestTabs from './LabTestTabs';
import ButtonNext from '../common/ButtonNext';
import ButtonBack from '../common/ButtonBack';
import LabTestHeader from './LabTestHeader';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';
import OfferScreen from '../../components/dashboard/OfferScreen';
import {
  UploadPrescriptionAction,
  DeletePrescriptionAction,
  saveBase64Format,
  saveUriFormat,
  deleteUploadImage,
} from '../../actions/UploadPrescriptionAction';
import RBSheet from 'react-native-raw-bottom-sheet';
import SearchListCell from './listCells/SearchListCell';
import Events from 'react-native-simple-events';
import HTML from 'react-native-render-html';
import _ from 'lodash';
// import store from '../store';
import axios from 'axios';
import {
  searchLabTest,
  setTotalCartAmount,setLabTestCartArray
} from '../../actions/LabTestAction';

import {
  getOfferDetails,
} from '../../actions/DashboardAction';
import store from '../../store';


import {
  setCartArray,setCartAmount
} from '../../actions/LabTestSummaryAction';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { nativationPop, navigate } from '../../rootNavigation';
const deviceWidth = Dimensions.get('window').width;
const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;

class LabTestScreen extends Component {
  static propTypes = {
    cartCount: PropTypes.number,
    cartArray: PropTypes.array,
    totalCartAmount: PropTypes.number,
    uploadBase64Image: PropTypes.string,
    uploadFileUri: PropTypes.array,

    UploadPrescriptionAction: PropTypes.func,
    DeletePrescriptionAction: PropTypes.func,
    saveBase64Format: PropTypes.func,
    saveUriFormat: PropTypes.func,
    deleteUploadImage: PropTypes.func,
    checkNetworkConnection: PropTypes.func,

    isUploadPrescriptionSuccess: PropTypes.bool,
    isUploadingPrescriptionLoading: PropTypes.bool,
    isNetworkConnectivityAvailable: PropTypes.bool,

    currency: PropTypes.string,
    firmName: PropTypes.string,
    firmNo: PropTypes.string,
    searchLabTest: PropTypes.func,
    setTotalCartAmount: PropTypes.func,
    getOfferDetails: PropTypes.func,
    // setCartArray: PropTypes.func,
    setCartAmount: PropTypes.func,
    // refCode: PropTypes.string,
    // arrGuarntorRefererDetails: PropTypes.array,
    // coveragePercent: PropTypes.number,
  };

  constructor(props) {
    super(props);
    this.state = {
      id: '',
      fileUri: this.props.uploadBase64Image || [],
      imgData: this.props.uploadBase64Image || [],
      btnNextDisabled: false,
      btnBackDisabled: false,
      searchBtnClicked: false,
      uploadbtnClicked: false,
      // type: '',
      // refCode: ''
    };
  }

  componentDidMount() {
    console.log('cart array props', this.props.cartArray,arrGuarntorRefererDetails);
    let selectedCardItems = this.props.cartArray || [];
    const selectedTestPackageCartItems = selectedCardItems.filter(data => data.Service_Type === 'T');
    const selectedSpecialPackageCartItems = selectedCardItems.filter(data => data.Service_Type === 'P');
    const cartArray = [];
    const currentCoveragePercent = store.getState().patientInfoState.coveragePercent;

    const arrGuarntorRefererDetails = store.getState().patientInfoState.arrGuarntorRefererDetails || [];
    let refType, refCode;
    if (arrGuarntorRefererDetails.length > 0) {

      refType = arrGuarntorRefererDetails[0].Guaranter == 'PRIVATE' ? 'P' : 'G';
      refCode = arrGuarntorRefererDetails[0].Guaranter_Code;

      let apiList = [];
      let testApiList = [];
      let selectedSpecialPackageServiceCode = [];
      if (selectedSpecialPackageCartItems.length > 0) {
        selectedSpecialPackageCartItems.map(specialPackage => {
          selectedSpecialPackageServiceCode.push(specialPackage.Service_Code);
          let dicOfferDetails = {
            Service_Type: specialPackage.Service_Type,
            Client_Type: refType,
            Ref_Type: 'G',
            Ref_Code: refCode, // store.getState().patientInfoState.refCode,
          };
          if (refType === 'G') {
            dicOfferDetails['Coverage_Percent'] = currentCoveragePercent;
          }
          apiList.push(fetch(AsyncStorage.configUri.bu + AsyncStorage.configUri.sp_pa, {
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(dicOfferDetails)
          }));

          // apiList.push(axios({
          //   method: 'post',
          //   url: AsyncStorage.configUri.bu + AsyncStorage.configUri.sp_pa,
          //   headers: {
          //     'Accept': 'application/json',
          //     'Content-Type': 'application/json'
          //   },
          //   data: dicOfferDetails
          // }));
        });
      }

      let selectedTestPackageServiceCode = [];
      if (selectedTestPackageCartItems.length > 0) {
        selectedTestPackageCartItems.map(testPackage => {
          // console.log("Test Package", testPackage);
          selectedTestPackageServiceCode.push(testPackage.Service_Code);
          let payload = {
            Service_Type : testPackage.Service_Type,
            Search_Text: testPackage.Service_Name,
            Client_Type: refType,
            Ref_Type: 'G',
            Ref_Code: refCode,
          }
          // console.log("State Type : ",refType);
          if (refType === 'G') {
            payload['Coverage_Percent'] = currentCoveragePercent;
          }
          console.log('testapilist payload : ', {
            url: AsyncStorage.configUri.bu + AsyncStorage.configUri.te_pa,
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          });
          testApiList.push(fetch(AsyncStorage.configUri.bu + AsyncStorage.configUri.te_pa, {
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          }));          
        });
      }

      // if (apiList.length > 0) {                
      //   Promise.all(apiList).then(function (responses) {
      //     // Get a JSON object from each of the responses

      //     return Promise.all(responses.map(function (response) {
      //       return response.json();
      //     }));
      //   }).then((data) => {
      //     // Log the data to the console
      //     // You would do something with both sets of data here
      //     // console.log("You would do something with both sets of data here");
      //     // // console.log(data);
      //     // // console.log(data[0]);
      //     // console.log("All Data");
      //     // console.log(data[0].Message);
      //     // console.log("Final Special List - old");
      //     // console.log(this);
      //     // console.log("Final Special props test",this.props);
      //     // console.log("Final Special props test");
      //     // "isFromOffers": true, "isInCart": true
      //     let finalSpecialList = data[0].Message.filter(data => selectedSpecialPackageServiceCode.includes(data.Service_Code) && data.Service_Type === 'P');
      //     // let finalSpecialList = data[0].Message;
      //     // console.log('finalSpecialList here', finalSpecialList);
      //     if (finalSpecialList.length > 0) {                
      //       // finalSpecialList = finalSpecialList.map(specialListObj => ({ ...specialListObj, "isFromOffers": true, "isInCart": true}));
      //       // finalSpecialList = finalSpecialList.map((specialListObj) => {                  
              
      //       //   console.log("Service_Detail:", Service_Detail);
      //       //   console.log("specialListObj: ", specialListObj);
      //       //   // specialListObj.isFromOffers = true; 
      //       //   // specialListObj.isInCart = true;
      //       //   specialListObj.Service_Detail = Service_Detail;
      //       //   return specialListObj;
      //       // })

      //       finalSpecialList.forEach(specialListObj => {
      //         let Service_Detail = selectedSpecialPackageCartItems.find(obj => obj.Service_Code === specialListObj.Service_Code).Service_Detail || [];
      //         specialListObj.isFromOffers = true; 
      //         specialListObj.isInCart = true;
      //         specialListObj.Service_Detail = Service_Detail;
      //       });
      //     }
      //     if (testApiList.length > 0) {
      //       Promise.all(testApiList).then(function (responses) {
      //         // Get a JSON object from each of the responses
      //         return Promise.all(responses.map(function (response) {
      //           return response.json();
      //         }));
      //       }).then((data) => {
      //         // console.log(data[0].Message.filter(data => selectedTestPackageServiceCode.includes(data.Service_Code) && data.Service_Type === 'T'));
      //         // let finalTestList = data[0].Message.filter(data => selectedTestPackageServiceCode.includes(data.Service_Code) && data.Service_Type === 'T');
      //         let finalTestList = [];
      //         data.forEach((dt) => {
      //           const eleArry = dt.Message.filter((el) => selectedTestPackageServiceCode.includes(el.Service_Code) && el.Service_Type === 'T');
      //           eleArry.forEach((ele) => {
      //             find = finalTestList.filter((fin) => {
      //               return fin.Service_Code === ele.Service_Code;
      //             });
      //             if (!find.length) {
      //               finalTestList.push(ele);
      //             }
      //           })
      //         });
      //         if (finalTestList.length > 0) {
      //           finalTestList = finalTestList.map(testListObj => ({...testListObj, "isInCart": true}));
      //         }
      //         let cartArray = finalSpecialList.concat(finalTestList);
      //         this.props.setLabTestCartArray(cartArray);
            
      //         let totalAmount = 0;
      //         for (let i = 0; i < cartArray.length; i++) {
      //           totalAmount = totalAmount + cartArray[i].Amount;
      //         }
      //         if (totalAmount > 0) {
      //           totalAmount = totalAmount.toFixed(2)
      //         }
      //         console.log("totalAmount:", totalAmount);
      //         // this.props.setCartAmount(totalAmount);
      //         this.props.setTotalCartAmount(totalAmount);
              
      //       }).catch(function (error) {
      //         // if there's an error, log it
      //         console.log("Promise Error");
      //         console.log(error);
      //       });
      //     } else {
      //       let cartArray = finalSpecialList || [];
      //       console.log("cartArryaaaaa:", cartArray);
      //       this.props.setLabTestCartArray(cartArray);
      //       console.log("props array after set : ", this.props.cartArray);
          
      //       let totalAmount = 0;
      //       for (let i = 0; i < cartArray.length; i++) {
      //         console.log("Cart Arr Amt : ",cartArray[i].Amount);
      //         totalAmount = totalAmount + cartArray[i].Amount;
      //       }
      //       if (totalAmount > 0) {
      //         totalAmount = totalAmount.toFixed(2)
      //       }
      //       console.log("totalAmount:", totalAmount);
      //       // this.props.setCartAmount(totalAmount);
      //       this.props.setTotalCartAmount(totalAmount);
      //     }        
      //   }).catch(function (error) {
      //     // if there's an error, log it
      //     console.log("Promise Error");
      //     console.log(error);
      //   });
      // }

      this._repopulateCartArray({
        apiList,
        testApiList,
        selectedSpecialPackageCartItems,
        selectedSpecialPackageServiceCode,
        selectedTestPackageServiceCode,
      });


      console.log("After Promise Done");           
        // });
      // }
    }
    // this.props.searchLabTest(                     
    //   'T',
    //   searchValue,
    //   this.state.type, 
    //   'G', 
    //   this.state.refCode
    // )

    console.log("componet did mountc");
  };

  _repopulateCartArray = async ({
    apiList = [], testApiList = [],
    selectedSpecialPackageCartItems = [],
    // selectedTestPackageCartItems = [],
    selectedSpecialPackageServiceCode = [],
    selectedTestPackageServiceCode = [],
  }) => {
    let cartArray = [];

    // console.log("repopulating cart arry, apilist", apiList);
    // console.log("repopulating cart array testapilist", testApiList);

    try {

      if (apiList.length) {
        const apiResult = await Promise.all(apiList)
          .then(async (response) => {
            const result = await Promise.all(response.map(async (resp) => {
              const jsonResult = await resp.json();
              return jsonResult;
            }));
            return result;
          })
          .catch((err) => {
            console.log("apilist error ", (err));
          });
        
        const finalSpecialList = apiResult[0].Message.filter((data) => {
          return (selectedSpecialPackageServiceCode.includes(data.Service_Code) && data.Service_Type === 'P');
        });

        if (finalSpecialList.length) {
          finalSpecialList.forEach(specialListObj => {
            let Service_Detail = selectedSpecialPackageCartItems.find(obj => obj.Service_Code === specialListObj.Service_Code).Service_Detail || [];
            specialListObj.isFromOffers = true; 
            specialListObj.isInCart = true;
            specialListObj.Service_Detail = Service_Detail;
          });

          cartArray = cartArray.concat(finalSpecialList);
        }
      }

      if (testApiList.length) {
        const testApiResult = await Promise.all(testApiList)
          .then(async (response) => {
            const result = await Promise.all(response.map(async (resp) => {
              const jsonResult = await resp.json();
              return jsonResult;
            }));
            return result;
          })
          .catch((err) => {
            console.log("testapilist error ", (err));
          });
        
        let finalTestList = [];
        testApiResult.forEach((dt) => {
          const eleArry = dt.Message.filter((el) => selectedTestPackageServiceCode.includes(el.Service_Code) && el.Service_Type === 'T');
          eleArry.forEach((ele) => {
            const findEl = finalTestList.filter((fin) => {
              return fin.Service_Code === ele.Service_Code;
            });
            if (!findEl.length) {
              finalTestList.push(ele);
            }
          });
        });

        if (finalTestList.length) {
          finalTestList = finalTestList.map((testListObj) => ({
            ...testListObj,
            "isInCart": true,
          }));

          cartArray = cartArray.concat(finalTestList);
        }
      }

      console.log("new cart array details ", cartArray);
  
      this.props.setLabTestCartArray(cartArray);
      let totalAmount = 0;
      for (let i = 0; i < cartArray.length; i++) {
        totalAmount = totalAmount + cartArray[i].Amount;
      }
      if (totalAmount > 0) {
        totalAmount = totalAmount.toFixed(2)
      }
      console.log("totalAmount:", totalAmount);
      // this.props.setCartAmount(totalAmount);
      this.props.setTotalCartAmount(totalAmount);
      
    } catch (error) {
      console.error("repopulate cart array error , ", (error));
    }
  };

  // componentDidMount() {
  //   console.log("did mount");
  //   console.log(this.props.arrGuarntorRefererDetails);
  //   if (this.props.arrGuarntorRefererDetails.length > 0) {
  //     console.log("props");
  //     console.log(this.props.arrGuarntorRefererDetails[0].Guaranter);
  //     console.log(this.props.arrGuarntorRefererDetails[0].Guaranter == 'PRIVATE' ? 'P' : 'G');
  //     console.log(this.props.arrGuarntorRefererDetails[0].Guaranter_Code);
  //     this.setState({
  //       type: this.props.arrGuarntorRefererDetails[0].Guaranter == 'PRIVATE' ? 'P' : 'G',
  //       refCode: this.props.arrGuarntorRefererDetails[0].Guaranter_Code
  //     })
  //   }
  //   console.log("state:",this.state);
  // }

  render() {
    return this._renderScreens();
  }

  componentWillReceiveProps(nextProps) {
    // Any time props.fileUri changes, update state.

    console.log('nextProps', nextProps);

    console.log('this.props.fileUri', this.props?.route?.params?.fileUri);
    console.log('this.props.fileData', this.props?.route?.params?.fileData);

    console.log('nextProps.fileUri', nextProps?.route?.params?.fileUri);
    console.log('nextProps.fileData', nextProps?.route?.params?.fileData);

    console.log('this.props.uploadBase64Image', this.props.uploadBase64Image);
    console.log('this.props.uploadFileUri', this.props.uploadFileUri);

    // if (nextProps?.route?.params?.fileUri) {
      // if (this.props?.route?.params?.fileUri !== nextProps?.route?.params?.fileUri) {
        // if (nextProps?.route?.params?.fileUri !== '') {
    if (this.state.fromUploadScreen?.fileUri) {
      if (this.state.fromUploadScreen.fileUri !== this.props.route?.params?.fileUri) {
        if (this.state.fromUploadScreen.fileUri !== '') {
          if (
            this.state.fromUploadScreen?.fileType == 'image/jpeg' ||
            this.state.fromUploadScreen?.fileType == 'image/png' ||
            this.state.fromUploadScreen?.fileType == 'image/jpg'
          ) {
            this.setState(
              {
                fileUri: [...this.state.fileUri, this.state.fromUploadScreen?.fileUri],
                imgData: [...this.state.imgData, this.state.fromUploadScreen?.fileData],
              },
              () => {
                this.props.saveUriFormat(this.state.fileUri);
                this.props.saveBase64Format(this.state.imgData);
              },
            );
          } else {
            this.setState(
              {
                fileUri: [...this.state.fileUri, this.state.fromUploadScreen?.fileUri],
                imgData: [...this.state.imgData, this.state.fromUploadScreen?.fileData],
              },
              () => {
                this.props.saveUriFormat(this.state.fileUri);
                this.props.saveBase64Format(this.state.imgData);
              },
            );
          }
        }
      }
    }
  }

  shouldComponentUpdate(nextProps, nextState) {
    // Trigger this event inorder to change the state in offer screen
    // so that button label will change everytime when you add or remove package from cart
    Events.trigger('removeFromCart', {});
    return this.props !== nextProps || this.state !== nextState;
  }

  _setFileStateFromUploadScreen(fileData) {
    if (typeof fileData === 'object') {
      this.setState(
        {
          // fromUploadScreen: {
          //   fileUri: fileData.fileUri,
          //   imgData: fileData,
          //   fileType: fileData.fileType,
          // },
          fileUri: [...this.state.fileUri, fileData.fileUri],
          imgData: [...this.state.imgData, fileData]
        },
        () => {
          this.props.saveUriFormat(this.state.fileUri);
          this.props.saveBase64Format(this.state.imgData);
        },
      );
    }
  }

  _renderScreens = () => {
    if (false) {
      return this._screenLoading();
    } else {
      return this._renderBodyView();
    }
  };

  _screenLoading = () => {
    return <Loading />;
  };

  _renderCartItem = ({ item, index }) => (
    <SearchListCell
      id={item.id}
      key={index}
      item={item}
      currency={this.props.currency}
    />
  );
  _renderSheetContent() {
    return (
      <KeyboardAwareScrollView
        keyboardShouldPersistTaps={'handled'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {this.props.cartArray.length > 0 ? (
          <View style={{ marginBottom: 20, marginHorizontal: 5 }}>
            <FlatList
              data={this.props.cartArray}
              renderItem={this._renderCartItem}
              keyExtractor={this._keyExtractor}
            />

            <View style={styles.totalText}>
              {/* <HTML
                baseFontStyle={styles.totalText}
                source={{
                  html: 'Total Cart Value ' +
                  this.props.currency +
                  ' ' +
                  this.props.totalCartAmount,
                }}
              /> */}
              <Text style={styles.totalText}>
                {
                  'Total Cart Value ' +
                  this.props.currency +
                  ' ' +
                  this.props.totalCartAmount
                }
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                this.RBSheet.close();
                this._nextClick();
              }}>
              <View style={styles.buttonBackground}>
                <Text style={styles.buttonTitle}> PROCEED </Text>
              </View>
            </TouchableOpacity>
            <Text style={styles.notes}>
              Note : * - Indicates Non Discounted Test
            </Text>
          </View>
        ) : (
          <View
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 20,
              alignSelf: 'center',
              alignContent: 'center',
            }}>
            <Text
              style={{
                alignSelf: 'center',
                fontSize: Constants.FONT_SIZE.L,
                color: Constants.COLOR.BLACK_COLOR,
              }}>
              Cart is Empty
            </Text>
          </View>
        )}
      </KeyboardAwareScrollView>
    );
  }

  _renderBodyView = () => {
    return (
      <View style={styles.mainView}>
        {<LabTestHeader selectValue={2} />}
        <KeyboardAwareScrollView keyboardShouldPersistTaps={'handled'} style={styles.mainContainer}>
          <View style={styles.titleContainer}>
            <Text style={styles.titleText}>Choose Test</Text>
            <View style={styles.titleCartValueContainer}>
              <Text style={styles.titleCartValueLabel}>Cart value</Text>
              {/* <HTML
                baseFontStyle={styles.titleCartValueAmount}
                html={this.props.currency + ' ' + this.props.totalCartAmount}
              /> */}
              <Text style={styles.titleCartValueAmount}>{this.props.currency + ' ' + this.props.totalCartAmount}</Text>
            </View>
          </View>

          {this._searchCartView()}
          <View>
            <FlatList
              style={{ alignSelf: 'flex-end', marginTop: 10 }}
              data={this.props.uploadBase64Image}
              extraData={this.props.uploadBase64Image}
              keyExtractor={(item, index) => item}
              renderItem={this.imageList}
              horizontal={true}
              ItemSeparatorComponent={this.itemSeparatorComponent}
            />
          </View>
          {this._uploadButton()} 
          {this._renderPackage()}
          {this._renderButton()}
        </KeyboardAwareScrollView>
        <RBSheet
          ref={ref => {
            this.RBSheet = ref;
          }}
          height={deviceHeight * (3 / 5)}
          duration={250}
          animationType={'fade'}
          // closeOnDragDown={true}
          customStyles={{
            container: {
              // justifyContent: 'center',
              // alignItems: 'center',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              backgroundColor: '#EBF0F1',
            },
          }}>
          {this._renderSheetContent()}
        </RBSheet>
      </View>
    );
  };
  itemSeparatorComponent = () => {
    return (
      <View
        style={{
          height: '100%',
          width: 5,
        }}
      />
    );
  };

  deleteItemByIndex = (index, item) => {
    if (this.props.uploadBase64Image.length > 1) {
      const filteredData = this.props.uploadBase64Image.filter(
        fitem => fitem.fileUri !== item.fileUri,
      );
      console.log('deleteItemByIndex filteredData', filteredData);

      this.setState(
        {
          fileUri: filteredData,
          imgData: filteredData,
        },
        () => {
          this.props.saveUriFormat(this.state.fileUri);
          this.props.saveBase64Format(this.state.imgData);
        },
      );
    } else {
      this.setState(
        {
          fileUri: [],
          imgData: [],
        },
        () => {
          this.props.deleteUploadImage();
        },
      );
    }
  };

  _showImageIcon = item => {
    if (
      item.type === 'image/jpeg' ||
      item.type === 'image/png' ||
      item.type === 'image/jpg' ||
      item.type === 'jpeg' ||
      item.type === 'png' ||
      item.type === 'jpg'
    ) {
      return (
        <Image
          style={{
            width: 50,
            height: 50,
            alignContent: 'flex-end',
            alignSelf: 'flex-end',
            marginRight: 10,
          }}
          source={{ uri: item.fileUri }}
          resizeMode="contain"
        />
      );
    } else {
      return (
        <Image
          style={{
            width: 50,
            height: 50,
            alignContent: 'flex-end',
            alignSelf: 'flex-end',
            marginRight: 10,
          }}
          source={require('../../images/pdficon.png')}
          resizeMode="contain"
        />
      );
    }
  };
  imageList = ({ item, index }) => {
    Utility.myLog('******************Item ******************' + JSON.stringify(item));

    return (
      <View>
        {this._showImageIcon(item.fileData)}

        <TouchableOpacity
          style={{
            position: 'absolute',
            right: 5,
            top: 0,
            bottom: 0,
          }}
          onPress={() => {
            this.deleteItemByIndex(index, item);
          }}>
          <Image
            style={{
              width: 15,
              height: 15,
              overflow: 'visible',
            }}
            source={require('../../images/closeImageSmall.png')}
          />
        </TouchableOpacity>
      </View>
    );
  };

  _searchCartView = () => {
    const { cartCount, cartArray } = this.props;
    return (
      <TouchableOpacity
        disabled={this.state.searchBtnClicked}
        onPress={() => {
          this._navigateLabSearch();
          this.setState({
            searchBtnClicked: true,
          });
          setTimeout(() => {
            this.setState({
              searchBtnClicked: false,
            });
          }, 1000);
        }}>
        <View style={styles.searchCartView}>
          <Image
            style={styles.searchImage}
            resizeMode="contain"
            source={require('../../images/search.png')}
          />
          <Text style={styles.searchLabel}>Select Test</Text>
          <TouchableOpacity
            onPress={() => {
              cartArray.length > 0
                ? this.RBSheet.open()
                : alert('Cart is empty');
            }}
            style={styles.searchCartRightView}>
            <Image
              style={styles.cartImage}
              resizeMode="contain"
              source={require('../../images/addCart.png')}
            />
            {cartArray.length > 0 ? (
              <View style={styles.cartCountView}>
                <Text
                  style={
                    cartArray.length >= 10
                      ? [styles.cartCount]
                      : styles.cartCount
                  }>
                  {cartArray.length}
                </Text>
              </View>
            ) : null}
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };
  _uploadButton = () => {
    if (this.props.isUploadingPrescriptionLoading) {
      return <LoadingScreen />;
    } else {
      if (this.props.uploadFileUri.length > 1) {
        return <View />;
      } else {
        return (
          <TouchableOpacity
            ref={(inp) => this.uploadBtnRef = inp}
            // disabled={this.state.uploadbtnClicked}
            style={styles.uploadButtonView}
            onPress={() => {
              // this.setState({
              //   uploadbtnClicked: true,
              // });
              // this.uploadBtnRef.props.disabled = true;
              this.uploadBtnRef.setNativeProps({
                disabled: true,
              })
              navigate('uploadPrescriptionScreen', {
                onGoBack: this._setFileStateFromUploadScreen.bind(this),
              });
              setTimeout(() => {
              //   this.setState({
              //     uploadbtnClicked: false,
              //   });
              this.uploadBtnRef.setNativeProps({
                disabled: false,
              })
              }, 2000);
            }}>
            <Image
              style={styles.uploadImage}
              resizeMode="contain"
              source={require('../../images/up_arrow.png')}
            />
            <Text style={styles.uploadLabel}>Upload Prescription</Text>
          </TouchableOpacity>
        );
      }
    }
  };

  _tabView = () => {
    return (
      <View style={styles.tabView}>
        <LabTestTabs />
      </View>
    );
  };

  _renderPackage = () => {
    return (
      <View style={styles.packageView}>
        { console.log("offerscreen rendering: ", this.state.type, this.state.refCode) }
        <OfferScreen
          isFromLabs={true}
          type={this.state.type} 
          refCode={this.state.refCode} 
        />
      </View>
    );
  };

  _renderButton = () => {
    return (
      <View style={styles.bottomButtonsView}>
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
        <TouchableOpacity
          disabled={this.state.btnNextDisabled}
          onPress={() => {
            this.setState({
              btnNextDisabled: true,
            });
            this._nextClick();
            setTimeout(() => {
              this.setState({
                btnNextDisabled: false,
              });
            }, 1000);
          }}>
          <ButtonNext />
        </TouchableOpacity>
      </View>
    );
  };

  _nextClick = () => {
    if (this.props.isNetworkConnectivityAvailable) {
      if (this.props.cartArray.length > 0) {
        // Actions.LabTestSummary({ isFromLabs: true });
        navigate('LabTestSummary', {
          isFromLabs: true,
        });
      } else if (this.state.fileUri.length > 0) {
        // Actions.LabTestSummary({ isFromLabs: true });
        navigate('LabTestSummary', {
          isFromLabs: true,
        });
      } else {
        Utility.showAlert(
          Constants.ALERT.TITLE.ERROR,
          Constants.VALIDATION_MSG.NO_TEST_SELECTED,
        );
      }
    } else {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_INTERNET,
      );
    }
  };

  _navigateLabSearch = () => {
    // Actions.LabTestSearch();
    navigate('LabTestSearch');
  };
}
const styles = StyleSheet.create({
  mainView: { flexDirection: 'column', flex: 1 },
  mainContainer: { backgroundColor: '#FBFBFB', padding: 10 },
  titleContainer: { flexDirection: 'row', marginTop: 10, marginBottom: 10 },
  titleText: { flex: 1, fontSize: Constants.FONT_SIZE.L, alignSelf: 'center' },
  titleCartValueContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    flexDirection: 'row',
  },
  titleCartValueLabel: {
    color: '#B1BE95',
    marginRight: 10,
    fontSize: Constants.FONT_SIZE.XS,
    alignSelf: 'center',
  },
  titleCartValueAmount: {
    color: '#3B61A6',
    marginLeft: 10,
    alignSelf: 'center',
    fontSize: Constants.FONT_SIZE.M,
  },
  searchCartView: {
    marginTop: 10,
    backgroundColor: 'white',
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 10,
    borderColor: '#EAEAEA',
    paddingLeft: 20,
    paddingRight: 10,
    paddingTop: 15,
    paddingBottom: 15,
  },
  searchImage: {
    alignSelf: 'center',
    width: deviceHeight / 35,
    height: deviceHeight / 35,
  },
  searchLabel: {
    fontSize: Constants.FONT_SIZE.SM,
    alignSelf: 'center',
    marginLeft: 20,
  },
  searchCartRightView: {
    position: 'absolute',
    right: 0,
    flexDirection: 'row',
    alignSelf: 'center',
    marginEnd: 10,
  },
  cartImage: {
    alignSelf: 'center',
    marginLeft: 20,
    marginRight: 25,
    width: deviceHeight / 35,
    height: deviceHeight / 35,
  },
  cartCountView: {
    position: 'absolute',
    bottom: 4,
    right: 1,
    marginLeft: 2,
    width: 26,
    height: 26,
    borderRadius: 26 / 2,
    backgroundColor: '#F6F3F3',
    borderColor: '#F6F3F3',
    overflow: 'hidden',
    borderWidth: 3,
    textAlign: 'center',
    alignSelf: 'center',
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartCount: {
    fontSize: Constants.FONT_SIZE.S,
    textAlign: 'center',
  },
  uploadButtonView: {
    marginTop: 20,
    padding: 15,
    borderColor: '#E8ECF2',
    borderRadius: 25,
    backgroundColor: '#E8ECF2',
    flexDirection: 'row',
    alignSelf: 'flex-end',
    justifyContent: 'center',
    width: '60%',
  },
  uploadImage: {
    width: deviceHeight / 35,
    height: deviceHeight / 35,
    alignSelf: 'center',
  },
  uploadLabel: {
    color: '#2C579F',
    marginLeft: 10,
    alignSelf: 'center',
    fontSize: Constants.FONT_SIZE.SM,
  },
  tabBar: {
    backgroundColor: 'white',
  },
  tabView: {
    marginTop: 20,
  },
  packageView: {
    margin: -20,
    marginTop: 10,
    backgroundColor: Constants.COLOR.BACKGROUND_COLOR_SCREEN,
  },
  nextButtonView: {
    flex: 1,
    alignSelf: 'flex-end',
    marginVertical: 20,
  },
  totalText: {
    fontSize: Constants.FONT_SIZE.L,
    color: Constants.COLOR.BLACK_COLOR,
    alignSelf: 'center',
    marginTop: 16,
  },
  buttonBackground: {
    borderRadius: 20,
    width: deviceWidth / 1.2,
    backgroundColor: Constants.COLOR.LAB_SEARCH_BUTTON_BG,
    marginTop: 16,
    alignSelf: 'center',
  },
  buttonTitle: {
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.WHITE_COLOR,
    padding: 12,
    alignSelf: 'center',
  },
  notes: {
    color: 'red',
    textAlign: 'center',
    alignSelf: 'flex-start',
    fontSize: Constants.FONT_SIZE.S,
    marginTop: 10,
    marginLeft: 30,
  },
  bottomButtonsView: {
    marginVertical: 10,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: 'white',
  },
});

const mapStateToProps = (state, props) => {
  const {
    UploadPrescriptionState: {
      isUploadingPrescriptionLoading,
      isUploadPrescriptionSuccess,
      uploadBase64Image,
      uploadFileUri,
    },
    labTestState: { cartArray, totalCartAmount },
    // labTestSummaryState: {      
    //   cartArray,
    // },
    configState: { currency, firmName, firmNo },
    deviceState: { isNetworkConnectivityAvailable },
    patientInfoState: {refCode, arrGuarntorRefererDetails, coveragePercent},
  } = state;

  return {
    isNetworkConnectivityAvailable,
    isUploadingPrescriptionLoading,
    isUploadPrescriptionSuccess,
    cartArray,
    totalCartAmount,
    uploadBase64Image,
    uploadFileUri,
    currency,
    firmName,
    firmNo,
    refCode,
    arrGuarntorRefererDetails,
    coveragePercent
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      UploadPrescriptionAction,
      DeletePrescriptionAction,
      saveBase64Format,
      saveUriFormat,
      deleteUploadImage,
      searchLabTest,
      getOfferDetails,
      setCartArray,
      setCartAmount,
      setTotalCartAmount,
      setLabTestCartArray,
    },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(LabTestScreen);
