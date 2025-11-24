/* eslint-disable react-native/no-inline-styles */
/*************************************************
 * SukraasLIS
 * @exports
 * @class BookingRow.js
 * @extends Component
 * Created by Sankar on 12/05/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, {Component} from 'react';
import {
  View,
  Text,
  // StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import Constants from '../../util/Constants';
import Utility from '../../util/Utility';
import moment from 'moment';
// import {Actions} from 'react-native-router-flux';
const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;
import store from '../../store';
import {
  getOnlinePaymentUrl,
} from '../../actions/LabTestPaymentDetailsAction';
import {
  invokeBookingDetailList,
} from '../../actions/BookingDetailAction';
import PropTypes from 'prop-types';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import LoadingScreen from '../common/LoadingScreen';
import { bookRowStyles as styles } from '../../styles';
import { navigate, navigationReplace } from '../../rootNavigation';

const deviceWidth = Dimensions.get('window').width;

class BookRow extends Component {
  static propTypes = {
    isBookingDetailLoading: PropTypes.bool,
    selectedLoginMobileNo: PropTypes.string,
    profileDetails: PropTypes.string,
    getOnlinePaymentUrl: PropTypes.func,
    bookingDetailData: PropTypes.array,
    invokeBookingDetailList: PropTypes.func,
  }
  constructor(props) {
    // console.log("book now props", props);
    super(props);
  }

  _getColorForState(desc) {
    let styleobj = {
      backgroundColor: Constants.COLOR.BOOK_PENDING_BG
    };

    switch (desc) {
      case 'Walk In Confirmed':
        styleobj.backgroundColor = '#49AD5A';
        break;
      case 'Allocation Pending':
        // styleobj.backgroundColor = '#BFDFFF';
        styleobj.backgroundColor = Constants.COLOR.CASH_ON_HAND;
        break;
      case 'Allocated Bookings':
        styleobj.backgroundColor = Constants.COLOR.BOOK_PAY_BG;
        break;
      case 'Collection Pending':
        styleobj.backgroundColor = '#40E0D0';
        break;
      case 'Collection Completed':
        styleobj.backgroundColor = Constants.COLOR.BOOK_SUBMITTED_BG;
        break;
      case 'Sample Delivered':
        styleobj.backgroundColor = '#007070';
        break;
      case 'Report Completed':
        styleobj.backgroundColor = '#6D6D9E';
        break;
      case 'Report Delivered / Submitted':
        styleobj.backgroundColor = '#003080';
        break;
      case 'Cancelled Bookings':
        styleobj.backgroundColor = '#F08080';
        break;
      case 'Denied Bookings':
        styleobj.backgroundColor = '#999999';
        break;
      case 'Deleted Bookings':
        styleobj.backgroundColor = '#FF1919';
      default: break;
    }
    return styleobj;
  }

  _renderScreen() {
    const month = this.props.rowData.Visit_Date;
    const formattedMonth = moment(month, 'YYYY/MM/DD').format('MMM');
    const formatedDate = moment(month, 'YYYY/MM/DD').format('DD, YYYY');

    return <>
      <View style={styles.mainContainer}>
        <View style={styles.subViewContainerOne}>
          <Text style={styles.monthTextStyle}>{formattedMonth}</Text>
          <Text style={[styles.dateTimeTextStyle, {alignSelf: 'flex-end'}]}>
            {formatedDate}
          </Text>
          <View style={styles.timeBackground}>
            <Text style={[styles.dateTimeTextStyle, {alignSelf: 'center'}]}>
              {this.props.rowData.Visit_Time}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.subViewContainerTwo,
            {backgroundColor: this.props.rowData.BookingType_ColorCode},
            // this.props.rowData.Booking_Type === 'W'
            //   ? {backgroundColor: '#DEDEDE'}
            //   : {},
          ]}>
          <View style={{ flexDirection: 'row' }}>
          <View
              style={{
                // padding: 5,
                paddingTop: 5,
                flex: 1,
                flexDirection: 'row',
                paddingHorizontal: 12,
                justifyContent: 'flex-end',
                alignSelf: 'center',
                alignItems: 'center'
              }}>
              <Image
                style={{
                  width: deviceHeight / 50,
                  height: deviceHeight / 50,
                  marginHorizontal: 5,
                }}
                source={require('../../images/placeholder.png')}
              />
              <Text
                style={{alignSelf: 'center', color: 'red', fontSize: 12 }}
                numberOfLines={1}>
                {this.props.rowData.Branch_Name}
              </Text>
            </View>
          </View>
          <View style={{flexDirection: 'row', paddingHorizontal: 5}}>
            <Text
              style={[
                styles.addressTextStyle,
                // { paddingTop: 2 }
                // {width: deviceHeight / 5}
              ]}
              numberOfLines={2}>
              {this.props.rowData.Pt_Title_Desc} {this.props.rowData.Pt_Name},{' '}
              {this.props.rowData.Pt_First_Age},{' '}
              {this.props.rowData.Pt_Relation_Desc}
            </Text>
            {/* <View
              style={{
                padding: 5,
                flex: 1,
                flexDirection: 'row',
                paddingHorizontal: 12,
                justifyContent: 'center',
                alignSelf: 'center',
              }}>
              <Image
                style={{
                  width: deviceHeight / 35,
                  height: deviceHeight / 35,
                  marginHorizontal: 5,
                }}
                source={require('../../images/placeholder.png')}
              />
              <Text
                style={{alignSelf: 'center', color: 'red'}}
                numberOfLines={1}>
                {this.props.rowData.Branch_Name}
              </Text>
            </View> */}
          </View>

          <View style={styles.bookingIdMainView}>
            <View style={[styles.bookingIdSubViewOne, {
              flexDirection: 'row',
              alignSelf: 'center',
              flexWrap: 'wrap',
            }]}>
              <View style={styles.rowDirectionView}>
                <Image
                  source={require('../../images/booking_id_img.png')}
                  style={styles.imageStyle}
                />
                <Text style={styles.bookingIdTextStyle}>
                  {this.props.rowData.Booking_No}
                </Text>
              </View>
              {this._displayEditView()}
            </View>
            <View style={styles.bookingIdSubViewTwo}>
              {this._displayPayNow()}
              <Image
                source={require('../../images/next.png')}
                style={styles.nextImageStyle}
              />
            </View>
          </View>

          <View style={{
            flexDirection: 'row',
            marginVertical: 4,
            flexWrap: 'wrap'
          }}>
            {this.props.rowData.Booking_Status_Desc !== '' ? (
              <View
                style={[
                  styles.tagBackgroundView,
                  {
                    borderRadius: 16,
                    // alignSelf: 'center',
                    marginHorizontal: 0,
                    marginLeft: 10,
                    // marginBottom: 5,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    // flex: 1,
                    // flexDirection: 'row',
                    // alignContent: 'center',
                    // alignItems: 'center',
                    // justifyContent: 'center',            
                  },
                  // this.props.rowData.isBookingCompleted
                  // this.props.rowData.Booking_Status_Desc === 'Collection Completed'
                  //   ? {backgroundColor: Constants.COLOR.BOOK_SUBMITTED_BG}
                  //   : {backgroundColor: Constants.COLOR.BOOK_PENDING_BG},
                  this._getColorForState(this.props.rowData.Booking_Status_Desc),  
                  { flex: 0 }                
                ]}>
                <Text style={[
                  styles.statusTextStyleView,
                  {
                    fontWeight: 'bold',
                  }
                ]}>
                  {this.props.rowData.Booking_Status_Desc}
                </Text>
              </View>
            ) : (
              <View style={[styles.tagBackgroundView]}>
                <Text style={[styles.statusTextStyleView]} />
              </View>
            )}
            {this._renderPhoneNo()}
          </View>
        </View>
      </View>
    </>;
  }

  render() {
    return this._renderScreen();
  }

  _renderPhoneNo = () => {
    if (
      this.props.rowData.Collector_Mobile_No !== undefined &&
      this.props.rowData.Collector_Mobile_No.trim().length > 0
    ) {
      return (
        <TouchableOpacity
          onPress={() => {
            this.dialCall(this.props.rowData.Collector_Mobile_No);
          }}
          style={[
            styles.tagBackground,
            {
              backgroundColor: Constants.COLOR.BOOK_PHONE_BG,
              flex: 0
            },
          ]}>
          <View style={styles.circleBackground}>
            <Image
              style={styles.callImage}
              source={require('../../images/callIcon.png')}
            />
          </View>
          <Text style={[styles.statusTextStyle, {marginStart: 3, marginEnd: 3}]}>
            {this.props.rowData.Collector_Mobile_No}
          </Text>
        </TouchableOpacity>
      );
    } else {
      return <View style={([styles.tagBackground], {flex: 0.95})} />;
    }
  };

  dialCall(number) {
    let phoneNumber = '';
    if (Platform.OS === 'android') {
      phoneNumber = `tel:${number}`;
    } else {
      phoneNumber = `telprompt:${number}`;
    }
    Linking.openURL(phoneNumber);
  }

  _displayPayNow = () => {
    if (this.props.rowData.Patient_Due === 0) {
      return <View />;
    } else {
      if (
        this.props.rowData.Patient_Due > 0 &&
        this.props.rowData.Is_Cancelled === false
      ) {
        return (
          <TouchableOpacity
            style={[styles.blueBackground]}
            onPress={() => {
              this._payNowClick(this.props.rowData);
            }}>
            <Text style={styles.payNowText}> Pay Now </Text>
          </TouchableOpacity>
        );
      } else {
        return <View />;
      }
    }
  };

  _payNowClick = rowDataJson => {
if(this.props.profileDetails.Sur_Name === undefined || this.props.profileDetails.Sur_Name === null || this.props.profileDetails.Sur_Name === '') {
Alert.alert(
  Constants.ALERT.TITLE.ERROR,
  'Please Update User Surname in Profile page to proceed with payment',
  [
    {
      text: Constants.ALERT.BTN.OK,
      onPress: () => {
        navigate('ProfileScreen');
      },
    },
  ],
  {cancelable: false},
);
return;
}

    let postData = {
      UserName: store.getState().configState.mobileNo,
      Booking_Type: rowDataJson.Booking_Type,
      Firm_No: rowDataJson.Firm_No,
      Booking_Date: rowDataJson.Booking_Date,
      Booking_No: rowDataJson.Booking_No,
    };
    console.log("postData", postData);
    this.props.invokeBookingDetailList(postData, isSuccess => {
      console.log("Booking Details Start");
      console.log("Booking Details Ends");
     });
    let invoiceNumber =
      '000000000000' + Math.floor(10000000 + Math.random() * 90000000);
    let orderBookingData = {
      UserName: store.getState().configState.mobileNo,
      Firm_No: rowDataJson.Firm_No,
      Booking_Type: rowDataJson.Booking_Type,
      Booking_Date: rowDataJson.Booking_Date,
      Booking_Time: rowDataJson.Booking_Time,
      Booking_No: rowDataJson.Booking_No,
      Paid_Amount: rowDataJson.Patient_Due,
      Due_Amount: rowDataJson.Due_Amount,
      Pay_Ref_No: '',
      Pay_Mode: 'O',
      tranRef: '',
    };

    let data = {
      "Username": this.props.selectedLoginMobileNo,
      "payEnvironment": "S",
      // "bookingNo": parseInt(Math.random() * 1000000),
      "billAmount": rowDataJson.Patient_Due,
      "productInfo": rowDataJson.Booking_No,
      "firstName": this.props.profileDetails?.First_Name,
      "surName": this.props.profileDetails.Sur_Name,
      "phoneNo": this.props.selectedLoginMobileNo,
      "email": this.props.profileDetails.User_Email_Id
    }

  //   let data = {
  //     "Username": "7708352304",
  //     "payEnvironment": "S",
  //     "bookingNo" : "1083777733",
  //     "billAmount": 52.00,
  //     "productInfo": "Urea, Creatinine",
  //     "firstName": "Thennarasan",
  //     "surName": "T",
  //     "phoneNo": "9388238383",
  //     "email": "thennarasan.b@sukraa.in"
  // };
  console.log("payclick", data);
    // console.log("data => ", data);
    console.log(this.props.getOnlinePaymentUrl);
    // console.log(this.props.getOnlinePaymentUrl(data));
    console.log("pay now ends");
    this.props.getOnlinePaymentUrl(data, (isSuccess, paymentUrlList) => {
      console.log("payment url response");
      console.log("paymentUrlList:", paymentUrlList);
      if (isSuccess) {
        // Actions.paymentWebView({
        //   isPayNow: true,
        //   InvoiceNumber: invoiceNumber,
        //   orderData: orderBookingData,
        //   url: '',
        //   postBodyData: orderBookingData,
        //   Amount_Payable: rowDataJson.Patient_Due,
        //   paymentDetails: paymentUrlList,
        // });
        navigate('paymentWebView', {
          isPayNow: true,
          InvoiceNumber: invoiceNumber,
          orderData: orderBookingData,
          url: '',
          postBodyData: orderBookingData,
          Amount_Payable: rowDataJson.Patient_Due,
          paymentDetails: paymentUrlList,
        });
      }
    });

    console.log("pay now ends after func");

    // Actions.paymentWebView({
    //   InvoiceNumber: invoiceNumber,
    //   orderData: orderBookingData,
    //   url: this.props.paymentUrl,
    //   postBodyData: orderFormData,
    //   Amount_Payable: Amount_Payable,
    //   paymentDetails: paymentUrlList,
    // });

    // Actions.paymentWebView({
    //   isPayNow: true,
    //   InvoiceNumber: invoiceNumber,
    //   orderData: orderBookingData,
    //   url: store.getState().configState.paymentUrl,
    //   postBodyData: orderBookingData,
    // });
  };

  _displayEditView = () => {
    if (this.props.rowData.Sid_No.trim().length > 0) {
      const firmNo = this.props.rowData.Firm_No;
      let year = this.props.rowData.Booking_Date?.split('/')[0] || '';
      year = year.slice(2);
      const sid = this.props.rowData?.Sid_No?.trim();

      return (
        <View style={[styles.rowDirectionView, { alignSelf: 'center' }]}>
          <Image
            resizeMode="contain"
            source={require('../../images/sample_id_img.png')}
            style={[styles.imageStyle]}
          />
          <Text style={[styles.bookingIdTextStyle, { paddingVertical: 0 }]}>
            {/* {this.props.rowData.Sid_No} */}
            {/* {`${this.props.rowData.Firm_No}${this.props.rowData.Booking_Date?.split('/')[0] || ''}${this.props.rowData.Sid_No}`} */}
            {firmNo}{year}{sid}
          </Text>
        </View>
      );
    } else {
      return <View />;
    }
  };
}

// const styles = StyleSheet.create({
//   mainContainer: {
//     marginVertical: 8,
//     marginHorizontal: 10,
//     flexDirection: 'row',
//     flex: 1,
//     height: Platform.OS === 'android' ? deviceHeight / 6.5 : null,
//   },
//   subViewContainerOne: {
//     flex: 1,
//     backgroundColor: Constants.COLOR.BOOK_LEFT_SIDE_BG,
//     borderBottomStartRadius: 25,
//     borderTopStartRadius: 25,
//     justifyContent: 'space-between',
//   },
//   subViewContainerTwo: {
//     flex: 2,
//     justifyContent: 'space-around',
//     borderWidth: 0.3,
//     borderColor: 'gray',
//     borderBottomEndRadius: 25,
//     borderTopEndRadius: 25,
//   },
//   monthTextStyle: {
//     marginTop: 5,
//     fontSize: Constants.FONT_SIZE.L,
//     color: Constants.COLOR.BOOK_DATE_TIME_TEXT_COLOR,
//     alignSelf: 'flex-end',
//     paddingVertical: 4,
//     paddingEnd: 10,
//   },
//   dateTimeTextStyle: {
//     fontSize: Constants.FONT_SIZE.SM,
//     color: Constants.COLOR.BOOK_DATE_TIME_TEXT_COLOR,
//     paddingVertical: 4,
//     paddingEnd: 10,
//   },
//   addressTextStyle: {
//     alignSelf: 'flex-start',
//     fontSize: Constants.FONT_SIZE.SM,
//     padding: 5,
//     color: Constants.COLOR.BOOK_ADDRESS_TEXT_COLOR,
//     fontWeight: 'bold',
//   },
//   bookingIdMainView: {
//     flexDirection: 'row',
//     marginLeft: 10,
//     flex: 1,
//   },
//   bookingIdSubViewOne: {
//     flexDirection: 'row',
//     alignSelf: 'center',
//     flex: 1.5,
//   },
//   bookingIdSubViewTwo: {
//     flexDirection: 'row',
//     flex: 1,
//     justifyContent: 'flex-end',
//   },
//   bookingIdTextStyle: {
//     alignSelf: 'flex-start',
//     fontSize: Constants.FONT_SIZE.S,
//     padding: 5,
//     color: Constants.COLOR.BOOK_ID_TEXT_COLOR,
//   },
//   tagBackgroundView: {
//     borderRadius: 12,
//     alignSelf: 'center',
//     marginHorizontal: 10,
//     marginBottom: 5,
//     flex: 1,
//     flexDirection: 'row',
//     alignContent: 'center',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   statusTextStyleView: {
//     marginHorizontal: 0,
//     alignSelf: 'center',
//     alignContent: 'center',
//     alignItems: 'center',
//     justifyContent: 'center',
//     textAlign: 'center',
//     paddingVertical: 5,
//     color: 'white',
//     fontSize: Constants.FONT_SIZE.XS,
//   },
//   statusTextStyle: {
//     alignSelf: 'center',
//     alignContent: 'center',
//     alignItems: 'center',
//     justifyContent: 'center',
//     textAlign: 'center',
//     paddingVertical: 5,
//     color: 'white',
//     fontSize: Constants.FONT_SIZE.XS,
//   },
//   imageStyle: {
//     width: 14,
//     height: 14,
//     alignSelf: 'center',
//   },
//   nextImageStyle: {
//     width: deviceHeight / 35,
//     height: deviceHeight / 35,
//     paddingRight: 5,
//     alignSelf: 'center',
//   },
//   tagBackground: {
//     borderRadius: 12,
//     alignSelf: 'center',
//     marginHorizontal: 10,
//     marginBottom: 5,
//     flex: Platform.OS === 'ios' ? null : 1,
//     flexDirection: 'row',
//   },
//   blueBackground: {
//     backgroundColor: Constants.COLOR.BOOK_PAY_BG,
//     borderRadius: 5,
//     marginRight: 5,
//     alignSelf: 'center',
//   },
//   rowDirectionView: {
//     flexDirection: 'row',
//   },
//   payNowText: {
//     padding: 5,
//     color: 'white',
//     fontSize: Constants.FONT_SIZE.XS,
//   },
//   circleBackground: {
//     width: 25,
//     height: 25,
//     borderRadius: 25 / 2,
//     backgroundColor: Constants.COLOR.BOOK_SHADOW_BG,
//   },
//   timeBackground: {
//     backgroundColor: Constants.COLOR.BOOK_SHADOW_BG,
//     borderBottomStartRadius: 25,
//     justifyContent: 'flex-end',
//     overflow: 'hidden',
//   },
//   callImage: {
//     width: 12,
//     height: 12,
//     alignSelf: 'center',
//     marginTop: 5,
//   },
// });

const mapStateToProps = (state, props) => {
  //props can be called as ownProps
  const {    
    bookingDetailState: {
      isBookingDetailLoading,
      bookingDetailData,
    },
    patientInfoState: {      
      selectedLoginMobileNo,     
    },
  } = state;
  return {  
    isBookingDetailLoading,
    bookingDetailData,
    selectedLoginMobileNo
  }
}

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      invokeBookingDetailList,
      getOnlinePaymentUrl
    },
    dispatch,
  );
};

export default connect(  
  mapStateToProps,
  mapDispatchToProps,
)(BookRow);

// export default BookRow;
