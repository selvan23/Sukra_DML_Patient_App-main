/*************************************************
 * SukraasLIS
 * @exports
 * @class LabTestPaymentDetails.js
 * @extends Component
 * Created by Kishore on 27/06/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, { Component } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  Platform,
  Alert,
} from 'react-native';
import Constants from '../../util/Constants';
import ButtonNext from '../common/ButtonNext';
import ButtonBack from '../common/ButtonBack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import LabHeader from '../lab_test/LabTestHeader';
import SummaryRow from '../lab_test/SummaryRow';
// import { Actions } from 'react-native-router-flux';
import PropTypes from 'prop-types';
import { bindActionCreators } from 'redux';
import { connect } from 'react-redux';
import moment from 'moment';
import {
  applyPromotionDetails,
  removePromoCode,
  showRedeemNowOrCouponCode,
} from '../../actions/DashboardAction';
import {
  orderBookingAPI,
  setPaymentCartArray,
  setPaymentCartArrayWithPromo,
  invokeSampleCollectionCharge,
  invokeValidateBooking,
  getOnlinePaymentUrl,
} from '../../actions/LabTestPaymentDetailsAction';
import {
  getProfileDetails,
} from '../../actions/ProfileAction';
import { deleteUploadImage } from '../../actions/UploadPrescriptionAction';
import { endBookingProgress } from '../../actions/BookingDetailAction';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SummaryBottom from '../lab_test/SummaryBottom';
import LoadingScreen from '../common/LoadingScreen';
import Utility from '../../util/Utility';
import BookDetails from '../payment/BookDetails';
import { cond } from 'react-native-reanimated';
import { nativationPop, navigate } from '../../rootNavigation';

var RNFS = require('react-native-fs');

class LabTestPaymentDetails extends Component {
  static propTypes = {
    isPaymentDetailLoading: PropTypes.bool,
    Service_Reg_Data: PropTypes.array,
    orderBookingAPI: PropTypes.func,
    setPaymentCartArray: PropTypes.func,
    deleteUploadImage: PropTypes.func,
    setPaymentCartArrayWithPromo: PropTypes.func,
    endBookingProgress: PropTypes.func,

    cartCount: PropTypes.number,
    cartArray: PropTypes.array,
    cartAmount: PropTypes.number,
    bookingDate: PropTypes.string,
    bookingTime: PropTypes.string,
    bookingType: PropTypes.string,

    isCodeCopy: PropTypes.bool,
    isPromoCodeApplied: PropTypes.bool,
    promotionPageLoading: PropTypes.bool,
    isNetworkConnectivityAvailable: PropTypes.bool,
    applyPromotionDetails: PropTypes.func,
    removePromoCode: PropTypes.func,
    arrApplyPromoDetails: PropTypes.object,
    uploadBase64Image: PropTypes.string,
    showRedeemNowOrCouponCode: PropTypes.func,
    sampleCollectionData: PropTypes.object,
    invokeSampleCollectionCharge: PropTypes.func,
    sampleCollectionArr: PropTypes.array,
    invokeValidateBooking: PropTypes.func,
    getOnlinePaymentUrl: PropTypes.func,
    getProfileDetails: PropTypes.func,

    //from patientinfo state
    selectedAddress: PropTypes.array,
    selectedPatient: PropTypes.array,
    selectedLoginMobileNo: PropTypes.string,
    selectedLoginFirmNo: PropTypes.string,

    currency: PropTypes.string,
    firmName: PropTypes.string,
    firmNo: PropTypes.string,
    paymentUrl: PropTypes.string,

    refCode: PropTypes.string,
    arrGuarntorRefererDetails: PropTypes.array,
    coveragePercent: PropTypes.number,
    selectedPackages: PropTypes.string,
    selectedDoctorCode: PropTypes.number,
    paymentUrlDetails: PropTypes.array,
    profileDetails: PropTypes.string,
  };

  constructor(props) {
    super(props);
    this.state = {
      voucherInput: '',
      couponOfferPercentage: '',
      isOnlinePaymentSelected: this.props.cartArray.length > 0 ? true : false,
      cartArray: this.props.cartArray,
      cartCount: this.props.cartCount,
      cartAmount: this.props.cartAmount,
      isPromoCodeApplied: true,
      btnNextDisabled: false,
      btnBackDisabled: false,
      type: '',
      refCode: '',
      Def_Medicalaid_No: null,
      Pays_VAT: null,
      totalPaymentAmount: 0,
      payableAmount: false,
    };

    // Remove Already Apply PromCode
    this.props.removePromoCode();
    this.props.showRedeemNowOrCouponCode(false);
  }
  async componentWillMount() {
    if (this.props.profileDetails === null) {
      //Mobile Number
      const phoneNumber = await AsyncStorage.getItem(
        Constants.ASYNC.ASYNC_PHONE_NUMBER,
      );

      //Password
      const password = await AsyncStorage.getItem(Constants.ASYNC.ASYNC_PASSWORD);
      if (password) {
        this.props.getProfileDetails(
          phoneNumber,
          password,
          callback => {
            if (callback === true) {
            }
          },
        );
      }
    }

  }
  componentDidMount() {
    console.log('component did mount', this.props.route,this.props.selectedLoginFirmNo);
    if (this.props?.route?.params?.isCodeCopy) {
      this.setState({ voucherInput: this.props?.route?.params?.couponCode });
      this.setState({ couponOfferPercentage: this.props?.route?.params?.Offer_Percentage });
    } else {
      this.setState({ voucherInput: '' });
      this.setState({ couponOfferPercentage: '' });
      this._sampleCollectionApiCall();
    }
    if (this.props.arrGuarntorRefererDetails.length > 0) {
      // console.log("props");
      // console.log(this.props.arrGuarntorRefererDetails[0].Guaranter);
      // console.log(this.props.arrGuarntorRefererDetails[0].Guaranter == 'PRIVATE' ? 'P' : 'G');
      // console.log(this.props.arrGuarntorRefererDetails[0].Guaranter_Code);
      this.setState({
        type: this.props.arrGuarntorRefererDetails[0].Guaranter == 'PRIVATE' ? 'P' : 'G',
        refCode: this.props.arrGuarntorRefererDetails[0].Guaranter_Code,
        Def_Medicalaid_No: this.props.arrGuarntorRefererDetails[0].Def_Medicalaid_No,
        Pays_VAT: this.props.arrGuarntorRefererDetails[0].Pays_VAT
      })
    }

    this._updatePaymentMode();
    // if (this.props.arrApplyPromoDetails) {
    //   const couponCode = this.props.arrApplyPromoDetails.Coupon_Code;
    //   if (couponCode) {
    //     this.setState({ voucherInput: couponCode });
    //   }
    // }
  }

  componentWillReceiveProps(nextProps) {
    // console.log("Component will receive props", nextProps);
    if (nextProps.arrApplyPromoDetails) {
      const couponCode = nextProps.arrApplyPromoDetails.Coupon_Code;
      if (couponCode) {
        // this.setState({ voucherInput: couponCode });
        // couponOfferPercentage: Offer_Percentage,
        this.setState({
          voucherInput: couponCode,          
          isPromoCodeApplied: false,
        });
      }
    }
    // else {
    //   this._sampleCollectionApiCall();
    // }
    if (nextProps?.route?.params?.isCodeCopy) {
      // this._sampleCollectionApiCall();

      // this.invokeApplyPromoCode(nextProps.route.params.couponCode);
      this.setState({
        voucherInput: nextProps?.route?.params?.couponCode,
        couponOfferPercentage: nextProps?.route?.params?.Offer_Percentage,
      });
      nextProps.route.params.isCodeCopy = false;
      // this.setState({ couponOfferPercentage: nextProps?.route?.params?.Offer_Percentage });
    }
  }

  componentDidUpdate() {
    console.log("lab test payment detail did update")
    this._updatePaymentMode();
  }

  _updatePaymentMode() {
    let netAmount = 0;
    let patientDue = 0;
    let sampleCollectionCharge = 0;
    let payableAmount = 0;


    console.log("samplecollectionarr ..", this.props.sampleCollectionArr);

    this.props.sampleCollectionArr.map((data) => {
      if (data.hasOwnProperty('T_Patient_Due')) {
        patientDue += data['T_Patient_Due'];
      }

      if (data.hasOwnProperty("T_Net_Amount")) {
        netAmount += data["T_Net_Amount"];
      }

      if (data['Service_Name'] == "Sample Collection Charges") {
        sampleCollectionCharge = data['Amount'];
      }
    });

    if (sampleCollectionCharge !== 0) {
      netAmount += sampleCollectionCharge;
    }

    payableAmount = patientDue;

    const promoDetails = this.props.arrApplyPromoDetails;
    if (Object.keys(promoDetails).length > 0) {
      const couponPercentage = promoDetails.Offer_Percentage;
      const couponAmount = (patientDue * couponPercentage) / 100;
      payableAmount = patientDue - couponAmount;
      console.log("promo details: ", payableAmount, couponAmount);
    }

    if (sampleCollectionCharge !== 0) {
      payableAmount += sampleCollectionCharge;
    }
    
    const obj = {
      payableAmount,
    };

    console.log("updatepaymentmode :: ", payableAmount)

    if (!Number(payableAmount)) {
      obj.isOnlinePaymentSelected = false;
    }

    if (this.state.payableAmount !== payableAmount) {
      this.setState(obj);
    }
  }

  _removePromoCode() {
    this.setState({
      voucherInput: '',
      couponOfferPercentage: '',
    });
    this.props.removePromoCode();
  }

  _sampleCollectionApiCall = () => {
    // console.log('this.props.cartAmount', this.props.cartAmount);
    AsyncStorage.getItem(Constants.ASYNC.ASYNC_PHONE_NUMBER)
      .then(value => {
        let postData = {};
        if (this.props.bookingType === 'HOME') {
          postData = {
            UserName: value,
            Bill_Amount:
              this.props.cartAmount !== '0.00' ? this.props.cartAmount : 0,
            Pt_Code: '',
            Ref_Code: this.state.refCode,
            BookingType: this.props.bookingType === 'HOME' ? 'H' : 'W',
          };
        } else {
          postData = {
            UserName: value,
            Bill_Amount:
              this.props.cartAmount !== '0.00' ? this.props.cartAmount : 0,
            Pt_Code: this.props.selectedPatient.Pt_Code,
            Ref_Code: this.state.refCode,
            BookingType: this.props.bookingType === 'HOME' ? 'H' : 'W',
          };
        }
        console.log('invoke sample collection charge');
        this.props.invokeSampleCollectionCharge(
          postData,
          this.props.cartAmount,
          (isSuccess, Offer_Percentage, Offer_Code) => {
            console.log("sample collection callback", Offer_Percentage, Offer_Code);
            this.setState({
              voucherInput: Offer_Code,
              couponOfferPercentage: Offer_Percentage,
              isPromoCodeApplied: false,
            });
          },
        );
      })
  };

  invokeApplyPromoCode(promoCode) {
    const { arrApplyPromoDetails } = this.props;
    let size = Object.keys(arrApplyPromoDetails).length;
    if (size > 0) {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        'Promo Code already applied. Remove the PromoCode',
      );
    } else {
      AsyncStorage.getItem(Constants.ASYNC.ASYNC_PHONE_NUMBER)
        .then(value => {
          this.props.applyPromotionDetails(
            {
              UserName: value,
              Promo_Code: promoCode,
            },
            this.state.cartAmount,
            (isSuccess, Offer_Percentage, Offer_Code) => {
              // this.setState({voucherInput: this.props.couponCode});
              this.setState({
                couponOfferPercentage: Offer_Percentage,
                isPromoCodeApplied: false,
              });
            },
          );
        });
    }
  }

  render() {
    if (this.props.promotionPageLoading || this.props.isPaymentDetailLoading) {
      return <LoadingScreen />;
    } else {
      return this._renderPaymentDetailsView();
    }
  }
  _renderPaymentDetailsView = () => {
    return (
      <View style={styles.mainContainer}>
        <LabHeader selectValue={4} />
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps={'handled'}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          extraScrollHeight={Platform.OS === 'android' ? 150 : 20}
          enableOnAndroid={true}
          enableAutomaticScroll={true}
        >
          <View style={styles.subContainer}>
            <Text style={styles.headerText}>Booking Details </Text>
            <View style={styles.bookDetailsView}>
              <BookDetails
                bookData={this.props.selectedAddress}
                bookingDate={this.props.bookingDate}
                bookingTime={this.props.bookingTime}
                bookingType={this.props.bookingType}
                patientDetails={this.props.selectedPatient}
                currency={this.props.currency}
              />
            </View>
            {/* 
            <Text style={styles.headerText}>Guarantor </Text>
            <View style={styles.guarantorView}>              
              <TouchableOpacity
                style={[{ marginRight: 20 }]}
                onPress={() => {
                  this.setState({guarantor:'private'})
                }}>
                <View
                  style={[
                    styles.circleShapeView,         
                    this.state.guarantor == 'private'
                        ? styles.selectedCircleShapeView
                        : styles.circleShapeView,           
                  ]}
                />
                <Text style={styles.paymentTextStyle}>Private</Text>
              </TouchableOpacity>
              <TouchableOpacity
                  style={[{marginRight: 8}]}
                  onPress={() => {
                    this.setState({guarantor:'medicalAid'})
                  }}>
                  <View
                    style={[
                      styles.circleShapeView,         
                      // styles.selectedCircleShapeView     
                      this.state.guarantor == 'medicalAid'
                        ? styles.selectedCircleShapeView
                        : styles.circleShapeView,                
                    ]}
                  />
                  <Text style={styles.paymentTextStyle}>Medical Aid</Text>
                </TouchableOpacity>
            </View> */}

            {this._renderPaymentSummary()}

            <Text style={styles.subHeaderText}>Voucher Code </Text>
            <View style={styles.voucherView}>
              <TextInput
                style={styles.inputStyle}
                editable={this.state.isPromoCodeApplied}
                placeholder="Enter Voucher Code"
                placeholderTextColor={Constants.COLOR.LAB_PAY_SUB_HEADER_TEXT}
                value={this.state.voucherInput}
                underlineColorAndroid="transparent"
                returnKeyType={'done'}
                onChangeText={voucherInput => this.setState({ voucherInput })}
              />
              {this.state.voucherInput !== '' ? (
                <TouchableOpacity
                  style={{ alignSelf: 'center', marginHorizontal: 10 }}
                  onPress={() => {
                    this._removePromoCode();
                    // this.setState({ couponOfferPercentage: '' });
                  }}>
                  <Image
                    style={{
                      height: 15,
                      width: 15,
                    }}
                    resizeMode="contain"
                    source={require('../../images/black_cross.png')}
                  />
                </TouchableOpacity>
              ) : null}

              {this.state.voucherInput !== '' ? (
                <TouchableOpacity
                  style={[styles.chooseView,
                    // { backgroundColor: '#74A718' },
                    { backgroundColor: Constants.COLOR.THEME_COLOR }
                  ]}
                  onPress={() => {
                    this.invokeApplyPromoCode(this.state.voucherInput);
                  }}>
                  <Text style={styles.chooseText}>Apply</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.chooseView}
                  onPress={() => {
                    // Actions.promotionScreen({ isFromPayment: true });
                    navigate('promotionScreen', {
                      isFromPayment: true,
                    });
                  }}>
                  <Text style={styles.chooseText}>Choose</Text>
                </TouchableOpacity>
              )}
            </View>
            <Text style={styles.subHeaderText}>Payment Mode </Text>
            <View style={styles.paymentModeView}>
              {this.state.cartArray.length > 0 ? (
                <TouchableOpacity
                  disabled={Number(this.state.payableAmount) ? false : true}
                  style={[
                    styles.payBorderView,
                    { marginRight: 8 },
                    Number(this.state.payableAmount)
                      ? {}
                      : {
                        backgroundColor: "#c4c4c4"
                      }
                  ]}
                  onPress={() => {
                    console.log("online payment ", this.state.payableAmount);
                    if (Number(this.state.payableAmount)) {
                      this._paymentClick(true)
                    }
                  }}
                  >
                  <View
                    style={[
                      styles.circleShapeView,
                      this.state.isOnlinePaymentSelected
                        ? styles.selectedCircleShapeView
                        : styles.circleShapeView,
                    ]}
                  />
                  <Text style={styles.paymentTextStyle}>Online Payment</Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                disabled={Number(this.state.payableAmount) ? false : true}
                style={[
                  styles.payBorderView,
                  { marginLeft: 8 },
                   Number(this.state.payableAmount)
                    ? {}
                    : {
                      backgroundColor: '#c4c4c4'
                    }
                ]}
                onPress={() => {
                  console.log("cash payment ", this.state.payableAmount);
                  if (Number(this.state.payableAmount)) {
                    this._paymentClick(false)
                  }
                }}>
                <View
                  style={[
                    styles.circleShapeView,
                    this.state.isOnlinePaymentSelected
                      ? styles.circleShapeView
                      : styles.selectedCircleShapeView,
                  ]}
                />
                <Text style={styles.paymentTextStyle}>Cash Payment</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.buttonView}>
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
          </View>
        </KeyboardAwareScrollView>
      </View>
    );
  };

  _keyExtractor = data => {
    return data.headerId;
  };

  _renderPaymentSummary = () => {
    if (
      this.props.sampleCollectionArr !== undefined &&
      this.props.sampleCollectionArr.length > 0
    ) {
      let totalVatAmount = 0, totalBillAmount = 0, totalMedicalAidAmount = 0, patientDue = 0, discountAmount = 0, netAmount = 0;
      let sampleCollectionCharge = 0; 

      this.props.sampleCollectionArr.map(data => {
        if (data.hasOwnProperty('T_VAT_Amount')) {
          totalVatAmount += data['T_VAT_Amount'];
        }
        if (data.hasOwnProperty('T_Medical_Aid_Amount')) {
          totalMedicalAidAmount += data['T_Medical_Aid_Amount'];
        }
        if (data.hasOwnProperty('T_Bill_Amount')) {
          totalBillAmount += data['T_Bill_Amount'];
        }
        if (data.hasOwnProperty('T_Patient_Due')) {
          patientDue += data['T_Patient_Due'];
        }
        if (data.hasOwnProperty('T_Discount_Amount')) {
          discountAmount += data['T_Discount_Amount'];
        }
        if (data.hasOwnProperty('T_Net_Amount')) {
          netAmount += data['T_Net_Amount'];
        }

        if (data['Service_Name'] == "Sample Collection Charges") {
          sampleCollectionCharge = data['Amount'];
          totalVatAmount += data['Patient_VAT'];
          patientDue += data['Patient_VAT'];
          totalBillAmount += data['Patient_VAT'];
        }
      });

      if (sampleCollectionCharge !== 0) {
        netAmount += sampleCollectionCharge;
        totalBillAmount += sampleCollectionCharge;
        patientDue += sampleCollectionCharge;
        
      }
      const cartAmount = this.props.sampleCollectionCartAmount;
      const subTotal = parseFloat(cartAmount);
      const totalPaymentAmount = subTotal - totalMedicalAidAmount;
      // this.setState({ totalPaymentAmount: totalPaymentAmount });
      return (
        <View>
          <Text style={styles.headerText}>Payment Details </Text>
          <FlatList
            style={{ marginTop: 8 }}
            data={this.props.sampleCollectionArr}
            renderItem={this._renderPaymentSummaryRow}
            keyExtractor={this._keyExtractor}
          />

          <SummaryBottom
            data={this.props.arrApplyPromoDetails}
            cartAmount={this.props.sampleCollectionCartAmount}
            currency={this.props.currency}
            totalVatAmount={totalVatAmount}
            totalBillAmount={totalBillAmount}
            totalMedicalAidAmount={totalMedicalAidAmount}
            patientDue={patientDue}
            discountAmount={discountAmount}
            netAmount={netAmount}
          />
        </View>
      );
    } else {
      return null;
    }
  };

  _renderPaymentSummaryRow = ({ item }) => {
    return (
      <SummaryRow
        rowData={item}
        isHeaderBackground={Constants.COLOR.WHITE_COLOR}
        isShowDivider={false}
        currency={this.props.currency}
      />
    );
  };

  _endBookingProgress = () => {
    this.props.endBookingProgress();
  };

  _paymentClick = isFromOnlinePayment => {
    if(this.props.profileDetails.Sur_Name === undefined || this.props.profileDetails.Sur_Name === null || this.props.profileDetails.Sur_Name === '') {
      Alert.alert(
        Constants.ALERT.TITLE.ERROR,
        'Please Update User Surname in Profile page to proceed with payment',
        [
          {
            text: Constants.ALERT.BTN.OK,
            onPress: () => {},
          },
        ],
        {cancelable: false},
      );
      return;
    }
    this.setState({ isOnlinePaymentSelected: isFromOnlinePayment });
  };

  _nextClick = () => {
    if (this.props.isNetworkConnectivityAvailable) {
      this.props.setPaymentCartArrayWithPromo(
        this.state.cartArray,
        this.state.couponOfferPercentage,
        isSuccess => {
          let Amount_Payable =
            Object.keys(this.props.arrApplyPromoDetails).length > 1
              ? this.props.arrApplyPromoDetails.Payable_Amount
              : this.props.sampleCollectionCartAmount;
          let orderBookingData = {
            UserName: this.props.selectedLoginMobileNo,
            Firm_No: this.props.selectedLoginFirmNo,
            Booking_Type: this.props.bookingType === 'HOME' ? 'H' : 'W',
            Booking_Date: this.props.bookingDate,
            Booking_Time: moment(this.props.bookingTime.trim(), [
              'h:mm A',
            ]).format('HH:mm'),
            Visit_Date: this.props.bookingDate,
            Visit_Time: moment(this.props.bookingTime.trim(), [
              'h:mm A',
            ]).format('HH:mm'),
            Pt_Code: this.props.selectedPatient.Pt_Code,
            Address_Type: this.props.selectedAddress.Address_Type_Code,
            Pay_Mode: this.state.isOnlinePaymentSelected ? 'O' : 'C',
            Pay_Status: this.state.isOnlinePaymentSelected ? 'C' : '',
            Pay_Ref_No: this.state.isOnlinePaymentSelected ? 'AAA34343' : '',
            // Paid_Amount:
            //   Object.keys(this.props.arrApplyPromoDetails).length > 1
            //     ? this.props.arrApplyPromoDetails.Payable_Amount
            //     : this.props.sampleCollectionCartAmount,
            Promo_Code: this.state.voucherInput,
            Sample_Collect_Charge:
              Object.keys(this.props.sampleCollectionData).length > 0
                ? this.props.sampleCollectionData.Collection_Charge
                : 0,
            Service_Reg_Data:
              Object.keys(this.props.Service_Reg_Data).length > 0
                ? this.props.Service_Reg_Data
                : '',
            Prescription_File1:
              Object.keys(this.props.uploadBase64Image).length > 0
                ? this.props.uploadBase64Image[0].fileData.fileUri
                : '',
            File_Extension1:
              Object.keys(this.props.uploadBase64Image).length > 0
                ? this.props.uploadBase64Image[0].fileData.type
                : '',
            Prescription_FileName1:
              Object.keys(this.props.uploadBase64Image).length > 0
                ? this.props.uploadBase64Image[0].fileData.fileName
                : '',
            Prescription_File2:
              Object.keys(this.props.uploadBase64Image).length > 1
                ? this.props.uploadBase64Image[1].fileData.fileUri
                : '',
            File_Extension2:
              Object.keys(this.props.uploadBase64Image).length > 1
                ? this.props.uploadBase64Image[1].fileData.type
                : '',
            Prescription_FileName2:
              Object.keys(this.props.uploadBase64Image).length > 1
                ? this.props.uploadBase64Image[1].fileData.fileName
                : '',
            // Amount_Payable:
            //   Object.keys(this.props.arrApplyPromoDetails).length > 1
            //     ? this.props.arrApplyPromoDetails.Payable_Amount
            //     : this.props.sampleCollectionCartAmount,
          };
          let invokeOrderFormData = new FormData();
          let orderFormData = new FormData();
          if (orderBookingData.Prescription_File1.length > 0) {
            let split = orderBookingData.Prescription_File1.split('/');
            let name = split.pop();
            let inbox = split.pop();
            let realPath = `${RNFS.TemporaryDirectoryPath}${inbox}/${name}`;
            invokeOrderFormData.append('Prescription_File1', {
              uri:
                Platform.OS === 'ios'
                  ? realPath
                  : orderBookingData.Prescription_File1,
              name: orderBookingData.Prescription_FileName1,
              filename: orderBookingData.Prescription_FileName1,
              type: orderBookingData.File_Extension1,
            });
            orderFormData.append('Prescription_File1', {
              uri:
                Platform.OS === 'ios'
                  ? realPath
                  : orderBookingData.Prescription_File1,
              name: orderBookingData.Prescription_FileName1,
              filename: orderBookingData.Prescription_FileName1,
              type: orderBookingData.File_Extension1,
            });
          } else {
            invokeOrderFormData.append('Prescription_File1', '');
            orderFormData.append('Prescription_File1', '');
          }
          invokeOrderFormData.append(
            'File_Extension1',
            orderBookingData.File_Extension1?.includes('/')
              ? orderBookingData.File_Extension1.split('/')[1]
              : orderBookingData.File_Extension1,
          );
          orderFormData.append(
            'File_Extension1',
            orderBookingData.File_Extension1?.includes('/')
              ? orderBookingData.File_Extension1.split('/')[1]
              : orderBookingData.File_Extension1,
          );

          if (orderBookingData.Prescription_File2.length > 0) {
            let split = orderBookingData.Prescription_File2.split('/');
            let name = split.pop();
            let inbox = split.pop();
            let realPath = `${RNFS.TemporaryDirectoryPath}${inbox}/${name}`;
            invokeOrderFormData.append('Prescription_File2', {
              uri:
                Platform.OS === 'ios'
                  ? realPath
                  : orderBookingData.Prescription_File2,
              name: orderBookingData.Prescription_FileName2,
              filename: orderBookingData.Prescription_FileName2,
              type: orderBookingData.File_Extension2,
            });
            orderFormData.append('Prescription_File2', {
              uri:
                Platform.OS === 'ios'
                  ? realPath
                  : orderBookingData.Prescription_File2,
              name: orderBookingData.Prescription_FileName2,
              filename: orderBookingData.Prescription_FileName2,
              type: orderBookingData.File_Extension2,
            });
          } else {
            invokeOrderFormData.append('Prescription_File2', '');
            orderFormData.append('Prescription_File2', '');
          }
          invokeOrderFormData.append(
            'File_Extension2',
            orderBookingData.File_Extension2?.includes('/')
              ? orderBookingData.File_Extension2.split('/')[1]
              : orderBookingData.File_Extension2,
          );
          orderFormData.append(
            'File_Extension2',
            orderBookingData.File_Extension2?.includes('/')
              ? orderBookingData.File_Extension2.split('/')[1]
              : orderBookingData.File_Extension2,
          );

          invokeOrderFormData.append('UserName', this.props.selectedLoginMobileNo);
          invokeOrderFormData.append('Firm_No', this.props.selectedLoginFirmNo);
          invokeOrderFormData.append(
            'Booking_Type',
            this.props.bookingType === 'HOME' ? 'H' : 'W',
          );
          // invokeOrderFormData.append('Booking_Date', this.props.bookingDate);
          // invokeOrderFormData.append(
          //   'Booking_Time',
          //   moment(this.props.bookingTime.trim(), ['h:mm A']).format('HH:mm'),
          // );
          invokeOrderFormData.append('Visit_Date', orderBookingData.Visit_Date);
          invokeOrderFormData.append('Visit_Time', orderBookingData.Visit_Time);
          invokeOrderFormData.append('Pt_Code', orderBookingData.Pt_Code);
          invokeOrderFormData.append('Address_Type', orderBookingData.Address_Type);
          invokeOrderFormData.append(
            'Pay_Mode',
            this.state.isOnlinePaymentSelected ? 'O' : 'C',
          );

          // Order Form Data
          orderFormData.append('UserName', this.props.selectedLoginMobileNo);
          orderFormData.append('Firm_No', this.props.selectedLoginFirmNo);
          orderFormData.append(
            'Booking_Type',
            this.props.bookingType === 'HOME' ? 'H' : 'W',
          );
          // orderFormData.append('Booking_Date', this.props.bookingDate);
          // orderFormData.append(
          //   'Booking_Time',
          //   moment(this.props.bookingTime.trim(), ['h:mm A']).format('HH:mm'),
          // );
          orderFormData.append('Visit_Date', orderBookingData.Visit_Date);
          orderFormData.append('Visit_Time', orderBookingData.Visit_Time);
          orderFormData.append('Pt_Code', orderBookingData.Pt_Code);
          orderFormData.append('Address_Type', orderBookingData.Address_Type);
          orderFormData.append(
            'Pay_Mode',
            this.state.isOnlinePaymentSelected ? 'O' : 'C',
          );

          // invokeOrderFormData.append(
          //   'Pay_Status',
          //   this.state.isOnlinePaymentSelected ? 'C' : '',
          // );
          // invokeOrderFormData.append(
          //   'Pay_Ref_No',
          //   this.state.isOnlinePaymentSelected ? 'AAA34343' : '',
          // );
          // invokeOrderFormData.append(
          //   'Paid_Amount',
          //   this.state.isOnlinePaymentSelected
          //     ? Object.keys(this.props.arrApplyPromoDetails).length > 1
          //       ? this.props.arrApplyPromoDetails.Payable_Amount.toString()
          //       : this.props.sampleCollectionCartAmount.toString()
          //     : '0',
          // );

          // invokeOrderFormData.append(
          //   'Paid_Amount',
          //   Object.keys(this.props.Service_Reg_Data).length > 0
          //     ? this.props.Service_Reg_Data[0].Service_Amount.toString()
          //     : '',
          // );

          // invokeOrderFormData.append('Promo_Code', this.state.voucherInput);
          // invokeOrderFormData.append(
          //   'Sample_Collect_Charge',
          //   orderBookingData.Sample_Collect_Charge,
          // );

          // Sample_Collect_Charge: '0',
          // invokeOrderFormData.append('Pt_Code', orderBookingData.Pt_Code);
          // console.log("Service Reg Data Starts");
          // console.log(this.props.Service_Reg_Data);
          // console.log("Service Reg Data ends");
          var service_reg_data_for_validation = [];
          var service_reg_data_for_booking_order = [];
          var current_service_reg_data = this.props.Service_Reg_Data || [];
          current_service_reg_data.map(serviceRegDataObj => {
            let validationData = (({ Service_Code, Service_Amount }) => ({ Service_Code, Service_Amount }))(serviceRegDataObj);
            let orderBookingRegData = (({ Service_Type, Service_Code, Service_Amount, Service_Discount, Test_Weight, Std_Price, Primary_Share, Patient_Share, Test_VAT, Patient_VAT, Aid_VAT, T_Round_off }) => ({ Service_Type, Service_Code, Service_Amount, Service_Discount, Test_Weight, Std_Price, Primary_Share, Patient_Share, Test_VAT, Patient_VAT, Aid_VAT, T_Round_off }))(serviceRegDataObj);
            service_reg_data_for_validation.push(validationData);
            service_reg_data_for_booking_order.push(orderBookingRegData);
          })
          // For Validation
          invokeOrderFormData.append('Service_Reg_Data', service_reg_data_for_validation.length > 0
            ? JSON.stringify(service_reg_data_for_validation)
            : '');

          // For Order Validation
          orderFormData.append('Service_Reg_Data', service_reg_data_for_booking_order.length > 0
            ? JSON.stringify(service_reg_data_for_booking_order)
            : '');

          // invokeOrderFormData.append(
          //   'Service_Reg_Data',
          //   Object.keys(this.props.Service_Reg_Data).length > 0
          //     ? JSON.stringify(this.props.Service_Reg_Data)
          //     : '',
          // );
          let invoiceNumber =
            '000000000000' + Math.floor(10000000 + Math.random() * 90000000);
          invokeOrderFormData.append(
            'Pay_Ref_No',
            this.state.isOnlinePaymentSelected ? invoiceNumber : '',
          );

          invokeOrderFormData.append(
            'Doctor_Code',
            this.props.selectedDoctorCode || '',
          );
          invokeOrderFormData.append(
            'Package',
            this.props.selectedPackages || '',
          );
          invokeOrderFormData.append(
            'Coverage',
            this.props.coveragePercent || 0,
          );
          invokeOrderFormData.append(
            'Ref_Type',
            'G',
          );
          invokeOrderFormData.append(
            'Ref_Code',
            this.state.refCode,
          );
          invokeOrderFormData.append(
            'Client_Type',
            this.state.type,
          );
          invokeOrderFormData.append(
            'Medical_Aid_No',
            this.state.Def_Medicalaid_No,
          );
          // invokeOrderFormData.append(
          //   'Sponsor_Paid',
          //   '',
          // );
          invokeOrderFormData.append(
            'Pays_VAT',
            this.state.Pays_VAT,
          );

          orderFormData.append(
            'Pay_Ref_No',
            this.state.isOnlinePaymentSelected ? invoiceNumber : '',
          );

          orderFormData.append(
            'Doctor_Code',
            this.props.selectedDoctorCode || "",
          );
          orderFormData.append(
            'Package',
            this.props.selectedPackages || "",
          );
          orderFormData.append(
            'Coverage',
            this.props.coveragePercent || 0,
          );
          orderFormData.append(
            'Ref_Type',
            'G',
          );
          orderFormData.append(
            'Ref_Code',
            this.state.refCode,
          );
          orderFormData.append(
            'Client_Type',
            this.state.type,
          );
          orderFormData.append(
            'Medical_Aid_No',
            this.state.Def_Medicalaid_No,
          );
          orderFormData.append(
            'Pays_VAT',
            this.state.Pays_VAT,
          );     
          
          if (
            this.state.voucherInput !== null
            && this.state.voucherInput?.trim().length > 2
          ) {
            invokeOrderFormData.append(
              'Promo_Code',
              this.state.voucherInput,
            );

            orderFormData.append(
              'Promo_Code',
              this.state.voucherInput,
            );
          }
          // return true;
          console.log('invokevalidatebooking::: ', invokeOrderFormData);
          this.props.invokeValidateBooking(invokeOrderFormData, isSuccess => {
            if (isSuccess) {
              // console.log("typepf", typeof (invokeOrderFormData));
              // console.log(invokeOrderFormData);
              // console.log(this.props.profileDetails);
              // console.log("test end");
              // invokeOrderFormData.delete('Service_Reg_Data');

              orderFormData.append('IsValidated', 'true');
              let totalVatAmount = 0, totalBillAmount = 0, totalMedicalAidAmount = 0, patientDue = 0;
              let projectInfo = [];
              let sampleCollectionCharge = 0;
              let sampleCollectionData = null;
              this.props.sampleCollectionArr.map(data => {
                // console.log("Currency : ", this.props.currency);
                if (data.hasOwnProperty('T_VAT_Amount')) {
                  totalVatAmount += data['T_VAT_Amount'];
                }
                if (data.hasOwnProperty('T_Medical_Aid_Amount')) {
                  totalMedicalAidAmount += data['T_Medical_Aid_Amount'];
                }
                if (data.hasOwnProperty('T_Bill_Amount')) {
                  totalBillAmount += data['T_Bill_Amount'];
                }
                if (data.hasOwnProperty('T_Patient_Due')) {
                  patientDue += data['T_Patient_Due'];
                }

                if (data.hasOwnProperty('Service_Name')) {
                  projectInfo.push(data['Service_Name']);
                }
                if (data['Service_Name'] == "Sample Collection Charges") {
                  sampleCollectionCharge = data['Amount'];
                  sampleCollectionData = data;
                  totalVatAmount += data['Patient_VAT'];
                  totalBillAmount += data['Patient_VAT']; 
                  patientDue += data['Patient_VAT'];
                }
              });

              if (sampleCollectionCharge !== 0) {
                totalBillAmount += sampleCollectionCharge;
                patientDue += sampleCollectionCharge;                                   
                orderFormData.append('Sample_Collect_Charge', sampleCollectionCharge);             
                orderFormData.append('Service_Code_Sample_Collect', sampleCollectionData['Service_Code']);
                orderFormData.append('Sc_Test_VAT', sampleCollectionData['Test_VAT']);
                orderFormData.append('Sc_Patient_VAT', sampleCollectionData['Patient_VAT']);
                orderFormData.append('Sc_Aid_VAT', sampleCollectionData['Aid_VAT']);
                orderFormData.append('Sc_Primary_Share', sampleCollectionData['Primary_Share']);
                orderFormData.append('Sc_Patient_Share', sampleCollectionData['Patient_Share']);
              }
              const cartAmount = this.props.sampleCollectionCartAmount;
              const subTotal = parseFloat(cartAmount);
              const totalPaymentAmount = subTotal - totalMedicalAidAmount;
              let arrayPromoDetails = this.props.arrApplyPromoDetails;
              let payableAmount = totalBillAmount - totalMedicalAidAmount;
              if (arrayPromoDetails.hasOwnProperty('Offer_Percentage')) {
                const couponPercentage = arrayPromoDetails.Offer_Percentage;
                // const couponAmount = (payableAmount * couponPercentage) / 100;
                // payableAmount = payableAmount - couponAmount;
                const couponAmount = (patientDue * couponPercentage) / 100;
                patientDue = patientDue - couponAmount?.toFixed(2);
              
                
                orderFormData.append(
                  'Sponsor_Paid',
                  couponAmount?.toFixed(2),
                );

              }
              // Rounding the Value
              if (patientDue > 0) {
                patientDue = patientDue?.toFixed(2);
              }
              console.log('orderbooking::: ', orderFormData);
              if (this.state.isOnlinePaymentSelected) {
                // this.props.arrApplyPromoDetails.Payable_Amount,


                let data = {
                  "Username": this.props.selectedLoginMobileNo,
                  "payEnvironment": "S",
                  // "bookingNo": parseInt(Math.random() * 1000000),
                  "billAmount": patientDue,
                  "productInfo": projectInfo.join(','),
                  "firstName": this.props.profileDetails?.First_Name,
                  "surName": this.props.profileDetails?.Sur_Name,
                  "phoneNo": this.props.selectedLoginMobileNo,
                  "email": this.props.profileDetails?.User_Email_Id
                }
                if (patientDue !== 0) {
                  // return;
                  this.props.getOnlinePaymentUrl(data, (isSuccess, paymentUrlList) => {
                    if (isSuccess) {
                      // Safety check: ensure paymentUrlList is valid array with redirectUrl
                      if (!paymentUrlList || 
                          !Array.isArray(paymentUrlList) || 
                          paymentUrlList.length === 0 || 
                          !paymentUrlList[0] || 
                          !paymentUrlList[0].redirectUrl) {
                        Utility.showAlert(
                          Constants.ALERT.TITLE.ERROR,
                          'Payment URL not available. Please try again.',
                        );
                        this._endBookingProgress();
                        return;
                      }
                      const safePaymentUrlList = paymentUrlList;
                      this._endBookingProgress();
                      // Actions.paymentWebView({
                      //   InvoiceNumber: invoiceNumber,
                      //   orderData: orderBookingData,
                      //   url: this.props.paymentUrl,
                      //   postBodyData: orderFormData,
                      //   Amount_Payable: patientDue,
                      //   paymentDetails: paymentUrlList,
                      // });
                      navigate('paymentWebView', {
                        InvoiceNumber: invoiceNumber,
                        orderData: orderBookingData,
                        url: this.props.paymentUrl,
                        postBodyData: orderFormData,
                        Amount_Payable: patientDue,
                        paymentDetails: safePaymentUrlList,
                      });
                    } else {
                      // Handle error case
                      this._endBookingProgress();
                    }
                  });
                } else {
                  orderFormData.append("Zero_Payment", true);
                  this.props.orderBookingAPI(orderFormData, false, isCompleted => {
                    if (isCompleted === true) {
                      this._endBookingProgress();
                      this.props.deleteUploadImage();
                      // Actions.cashPaymentSuccess();
                      navigate('cashPaymentSuccess');
                    }
                  });
                }
              } else {
                //       invokeOrderFormData.append('Service_Reg_Data',service_reg_data_for_booking_order.length > 0
                // ? JSON.stringify(service_reg_data_for_booking_order)
                // : '');
                orderFormData.append("Zero_Payment", false);
                this.props.orderBookingAPI(orderFormData, false, isCompleted => {
                  if (isCompleted === true) {
                    this._endBookingProgress();
                    this.props.deleteUploadImage();
                    this.state.isOnlinePaymentSelected
                      // ? Actions.paymentWebView()
                      // : Actions.cashPaymentSuccess();
                      ? navigate('paymentWebView')
                      : navigate('cashPaymentSuccess');
                  }
                });
              }
            }
          });
        },
      );
    } else {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_INTERNET,
      );
    }
  };
}
const mapStateToProps = (state, props) => {
  //props can be called as ownProps
  const {
    profileState: { profileDetails },
    labTestPaymentDetailsState: {
      isPaymentDetailLoading,
      Service_Reg_Data,
      sampleCollectionData,
      sampleCollectionArr,
      sampleCollectionCartAmount,
      paymentUrlDetails,
    },
    deviceState: { isNetworkConnectivityAvailable },
    labTestSummaryState: {
      cartCount,
      cartArray,
      cartAmount,
      bookingDate,
      bookingTime,
      bookingType,
    },
    patientInfoState: {
      selectedAddress,
      selectedPatient,
      selectedLoginMobileNo,
      selectedLoginFirmNo,
      refCode, arrGuarntorRefererDetails, coveragePercent, selectedPackages, selectedDoctorCode,
    },
    dashboardState: { arrApplyPromoDetails, promotionPageLoading },
    UploadPrescriptionState: { uploadBase64Image },
    configState: { currency, firmName, firmNo, paymentUrl },
  } = state;
  return {
    isPaymentDetailLoading,
    Service_Reg_Data,
    isNetworkConnectivityAvailable,
    cartCount,
    cartArray,
    cartAmount,
    bookingDate,
    bookingTime,
    bookingType,
    selectedAddress,
    selectedPatient,
    selectedLoginMobileNo,
    selectedLoginFirmNo,
    arrApplyPromoDetails,
    promotionPageLoading,
    uploadBase64Image,
    currency,
    firmName,
    firmNo,
    paymentUrl,
    sampleCollectionData,
    sampleCollectionCartAmount,
    sampleCollectionArr,
    refCode, arrGuarntorRefererDetails, coveragePercent, selectedPackages, selectedDoctorCode,
    paymentUrlDetails,
    profileDetails,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      applyPromotionDetails,
      removePromoCode,
      orderBookingAPI,
      setPaymentCartArray,
      deleteUploadImage,
      setPaymentCartArrayWithPromo,
      showRedeemNowOrCouponCode,
      invokeSampleCollectionCharge,
      invokeValidateBooking,
      getOnlinePaymentUrl,
      getProfileDetails,
      endBookingProgress,
    },
    dispatch,
  );
};
export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(LabTestPaymentDetails);

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: Constants.COLOR.LAB_PAYMENT_SCREEN_BG,
  },
  subContainer: {
    marginHorizontal: 12,
    marginVertical: 16,
  },
  headerText: {
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.BLACK_COLOR,
    fontWeight: 'bold',
  },
  subHeaderText: {
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.LAB_PAY_SUB_HEADER_TEXT,
    paddingVertical: 8,
  },
  voucherView: {
    flexDirection: 'row',
    borderColor: Constants.COLOR.LAB_PAY_BORDER,
    borderRadius: 25,
    borderWidth: 1,
    marginVertical: 4,
    shadowColor: Constants.COLOR.LAB_PAY_BORDER,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    elevation: 1,
  },
  inputStyle: {
    flex: 1,
    borderColor: 'red',
    fontSize: Constants.FONT_SIZE.S,
    paddingLeft: 8,
  },
  chooseView: {
    backgroundColor: Constants.COLOR.LAB_CHOOSE_BG,
    borderTopRightRadius: 21,
    borderBottomRightRadius: 21,
    justifyContent: 'center',
  },
  chooseText: {
    fontSize: Constants.FONT_SIZE.SM,
    color: Constants.COLOR.WHITE_COLOR,
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  guarantorView: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  paymentModeView: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  payBorderView: {
    flex: 1,
    borderColor: Constants.COLOR.LAB_PAY_BORDER,
    borderRadius: 5,
    borderWidth: 1,
    flexDirection: 'row',
  },
  circleShapeView: {
    width: 18,
    height: 18,
    borderRadius: 18 / 2,
    backgroundColor: 'gray',
    alignSelf: 'center',
    marginHorizontal: 8,
    marginVertical: 16,
  },
  selectedCircleShapeView: {
    width: 18,
    height: 18,
    borderRadius: 18 / 2,
    backgroundColor: Constants.COLOR.WHITE_COLOR,
    alignSelf: 'center',
    marginHorizontal: 8,
    marginVertical: 16,
    borderColor: Constants.COLOR.LAB_CHOOSE_BG,
    borderWidth: 5,
  },
  paymentTextStyle: {
    fontSize: Constants.FONT_SIZE.SM,
    alignSelf: 'center',
    color: Constants.COLOR.BLACK_COLOR,
    paddingHorizontal: 8,
    flex: 1,
  },
  buttonView: {
    marginTop: 30,
    flexDirection: 'row',
    marginVertical: 8,
    justifyContent: 'space-between',
  },
  rowMainView: {
    flex: 1,
    marginVertical: 8,
  },
  rowView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rowText: {
    fontSize: Constants.FONT_SIZE.M,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  totalView: {
    backgroundColor: Constants.COLOR.LAB_TOTAL_VIEW,
    height: 50,
  },
  subTotalText: {
    color: Constants.COLOR.LAB_SUB_TOTAL_FONT,
    fontSize: Constants.FONT_SIZE.L,
    alignSelf: 'center',
    marginRight: 20,
  },
  subTotalView: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cartItemText: {
    margin: 15,
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.LAB_CART_ITEM_FONT,
  },
  bookDetailsView: {
    marginVertical: 8,
  },
});
