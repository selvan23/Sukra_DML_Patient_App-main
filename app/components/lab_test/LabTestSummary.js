/*************************************************
 * SukraasLIS
 * @exports
 * @class LabTestSummary.js
 * @extends Component
 * Created by Kishore on 12/05/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, {Component} from 'react';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  Dimensions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Constants from '../../util/Constants';
import Utility from '../../util/Utility';
import LabTestHeader from './LabTestHeader';
// import {Actions} from 'react-native-router-flux';
import Calender from './Calender';
import PropTypes from 'prop-types';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import {
  setCartCount,
  setCartAmount,
  setCartArray,
  setDate,
  setTime,
  setType,
  callBookingType,
  callDateBooking,
  clearSlotTimings,
  // getUserAddress
} from '../../actions/LabTestSummaryAction';
import LoadingScreen from '../common/LoadingScreen';
import {
  setSelectedUserAddress,
  getUserAddress
} from '../../actions/PatientInfoAction';
import SummaryRow from './SummaryRow';
// import HTML from 'react-native-render-html';
import ButtonBack from '../common/ButtonBack';
import ButtonNext from '../common/ButtonNext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import getDistance from 'geolib/es/getDistance';
import { nativationPop, navigate } from '../../rootNavigation';

const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;

class LabTestSummary extends Component {
  static propTypes = {
    cartCount: PropTypes.number,
    cartArray: PropTypes.array,
    totalCartAmount: PropTypes.number,

    isCalenderLoading: PropTypes.bool,
    isNetworkConnectivityAvailable: PropTypes.bool,
    bookNowCartCount: PropTypes.number,
    bookNowArray: PropTypes.array,
    bookNowAmount: PropTypes.number,
    bookingType: PropTypes.string,
    bookingDate: PropTypes.string,

    bookingHomeorWalkIn: PropTypes.array,
    bookingTimeSlot: PropTypes.array,

    setCartCount: PropTypes.func,
    setCartAmount: PropTypes.func,
    setCartArray: PropTypes.func,
    setDate: PropTypes.func,
    setTime: PropTypes.func,
    setType: PropTypes.func,
    clearSlotTimings: PropTypes.func,
    currency: PropTypes.string,
    firmName: PropTypes.string,
    firmNo: PropTypes.string,
    selectedPatient: PropTypes.array,
    getUserAddress: PropTypes.func,
    setSelectedUserAddress: PropTypes.func,
    arrUserAddress: PropTypes.array,
    selectedAddress: PropTypes.array,
    isUserAddressLoading: PropTypes.bool,
    visitTimeRequired: PropTypes.string,
  };
  constructor(props) {
    super(props);    
    console.log("test summary start : ",props);
    console.log(Constants.ASYNC.ASYNC_PHONE_NUMBER);
    console.log(this.props.cartArray);
    const isFromLabs = this.props?.route?.params?.isFromLabs
      || this.props.isFromLabs || false;
    console.log("isFromLabs", isFromLabs);
    console.log("Test Probs");
    this.state = {
      userName: null,
      selectedItem: null,
      btnAddressDisabled: false,
      isRestrictHome: false,
      isOptionsHomeClicked: false,
      isOptionsWalkInClicked: false,
      isFromLabs,
      visitTimeRequired: this.props.visitTimeRequired,
      cartArray: isFromLabs
        ? this.props.cartArray
        : this.props.bookNowArray,
      cartCount: isFromLabs
        ? this.props.cartCount
        : this.props.bookNowCartCount,
      cartAmount: isFromLabs
        ? this.props.totalCartAmount
        : this.props.bookNowAmount,
    };
    console.log("booknowarray", this.props.bookNowArray, this.state.cartAmount);
    this.props.setCartArray(this.state.cartArray);
    this.props.setCartAmount(this.state.cartAmount);
    this.props.setCartCount(this.state.cartCount);

    //clearing the previous saved data
    this.props.setDate('');
    this.props.setTime('');
    this.props.setType('');
  }

  componentDidMount() {
    console.log("lab test componentDidMount");
    console.log("lab test summary mount");
    console.log(Constants.ASYNC.ASYNC_PHONE_NUMBER);
    console.log("lab test summary end");
    console.log("Test for Compenent Did Mount");
    this.willFocusSubscription = this.props.navigation.addListener(
      // 'willFocus',
      'focus',
      () => {
        console.log("Did Mount focus test");
        this._getAsyncAndAPICall();
      },
    );
  }

  _getAsyncAndAPICall = () => {
    AsyncStorage.getItem(Constants.ASYNC.ASYNC_PHONE_NUMBER)
    .then(value => {
      console.log("async value : ",value);
      this.setState({userName: value});
      this.props.getUserAddress(value);
    });
  }

  _renderSummaryRow = ({item}) => {
    return (
      <SummaryRow
        rowData={item}
        currency={this.props.currency}
        isFromSummary={true}
      />
    );
  };

  _keyExtractor = data => {
    return data.label;
  };

  render() {
    return (
      <View style={styles.mainContainer}>
        <LabTestHeader selectValue={3} />

        <ScrollView>
          <View style={styles.bodyContainer}>
                        
            <Text style={styles.optionTitle}>Preferred Option</Text>
            
            <View style={styles.optionView}>
              <TouchableOpacity
                disabled={
                  this.props.isCalenderLoading === true
                    ? true
                    : false || this.state.isOptionsHomeClicked === true
                    ? true
                    : false
                }
                style={[
                  styles.homeOptionView,
                  this.state.isOptionsHomeClicked
                    // ? {backgroundColor: '#58AFFF'}
                    ? {backgroundColor: Constants.COLOR.THEME_COLOR}
                    : {backgroundColor: Constants.COLOR.WHITE_COLOR},
                ]}
                onPress={() => {
                  this._optionsClicked(true);
                }}>
                <Text
                  style={[
                    styles.homeWalkInText,
                    this.state.isOptionsHomeClicked
                      ? {color: Constants.COLOR.WHITE_COLOR}
                      : {color: Constants.COLOR.BLACK_COLOR},
                  ]}>
                  Home
                </Text>
              </TouchableOpacity>
              <View style={styles.verticalView} />
              <TouchableOpacity
                disabled={
                  this.props.isCalenderLoading === true
                    ? true
                    : false || this.state.isOptionsWalkInClicked === true
                    ? true
                    : false
                }
                style={[
                  styles.walkInOptionView,
                  this.state.isOptionsWalkInClicked
                    // ? {backgroundColor: '#58AFFF'}
                    ? {backgroundColor: Constants.COLOR.THEME_COLOR}
                    : {backgroundColor: Constants.COLOR.WHITE_COLOR},
                ]}
                onPress={() => {
                  this._optionsClicked(false);
                }}>
                <Text
                  style={[
                    styles.homeWalkInText,
                    this.state.isOptionsWalkInClicked
                      ? {color: Constants.COLOR.WHITE_COLOR}
                      : {color: Constants.COLOR.BLACK_COLOR},
                  ]}>
                  Walk-in
                </Text>
              </TouchableOpacity>
            </View>
            {
              this.state.isOptionsHomeClicked ? <View style={styles.userAddressMain}>              
              {this._renderUserAddress()}
              </View> : null
            }
            {this._renderBodyContent()}
          </View>
        </ScrollView>
      </View>
    );
  }

  _optionsClicked = isHomeClick => {
    if (this.calender !== undefined) {
      this.calender._clearCalendarData();
    }
    if (isHomeClick === true) {
      this.props.setType('HOME');
      this.props.callBookingType('Home');
      this.props.clearSlotTimings();
      return this.setState({
        isOptionsHomeClicked: true,
        isOptionsWalkInClicked: false,
      });
    } else {
      this.props.setType('WALKIN');
      this.props.callBookingType('WalkIn');
      this.props.clearSlotTimings();
      return this.setState({
        isOptionsHomeClicked: false,
        isOptionsWalkInClicked: true,
      });
    }
  };

  _renderBodyContent = () => {
    console.log("render body content, con");
    if (this.state.isOptionsHomeClicked || this.state.isOptionsWalkInClicked) {
      var tempVariable = false;
      if (this.state.isOptionsHomeClicked === true) {
        for (var i = 0; i < this.state.cartArray.length; i++) {
          if (
            this.state.cartArray[i].hasOwnProperty('No_House_Visit') &&
            this.state.cartArray[i].No_House_Visit === 'Y'
          ) {
            tempVariable = true;
            this.state.cartArray[i].No_House_Visit_Message =
              'Not available for Home Visit';
          } else {
            this.state.cartArray[i].No_House_Visit_Message = '';
          }
        }
      }
      if (tempVariable === true) {
        return (
          <View>
            <Text />
            {this._renderCartSummary(true)}
          </View>
        );
      } else {
        return <View>{this._renderCalender()}</View>;
      }
    } else {
      return <View>{this._renderCartSummary(false)}</View>;
    }
  };

  _renderHomeBookingError = isShowError => {
    if (isShowError === true) {
      return (
        <Text style={styles.cartError}>
          Some TEST in cart are not available for HOME booking. Kindly remove
          those items to proceed.
        </Text>
      );
    } else {
      return null;
    }
  };

  _renderCartSummary = isShowError => {
    return (
      <View>
        {this._renderCartSummaryData(isShowError)}

        {this._renderBottomButtons()}
      </View>
    );
  };

  _renderCartSummaryData = isShowError => {
    console.log('rendercartsummary', this.props);
    if (this.state.cartArray !== undefined && this.state.cartArray.length > 0) {
      return (
        <View>
          {this._renderHomeBookingError(isShowError)}
          <Text style={styles.cartTitle}> Test In Cart</Text>

          <View style={styles.cartView}>
            <FlatList
              data={this.state.cartArray}
              renderItem={this._renderSummaryRow}
              keyExtractor={this._keyExtractor}
            />
          </View>

          <View style={styles.totalView}>
            <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>SubTotal </Text>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={this.props.currency + ' ' + this.state.cartAmount}
                /> */}
                <Text style={styles.cartItemText}>{this.props.currency + ' ' + this.state.cartAmount}</Text>
            </View>
          </View>
        </View>
      );
    } else {
      return null;
    }
  };

  _callDate = (date, bookingType) => {
    let dictDateBookingInfo = {
      Type_Of_Booking: bookingType,
      Date_Of_Booking: date,
    };
    this.props.callDateBooking(dictDateBookingInfo);
  };

  _renderCalender = () => {
    console.log("timeslot :", JSON.stringify(this.props.bookingTimeSlot));
    return (
      <View>
        <Calender
          onRef={ref => (this.calender = ref)}
          visitTimeRequired={this.props.visitTimeRequired}
          isCalenderLoading={this.props.isCalenderLoading}
          isfromHomeBookingType={
            this.state.isOptionsHomeClicked === true ? true : false
          }
          bookingHomeorWalkIn={this.props.bookingHomeorWalkIn}
          selectedAddress={this.props.selectedAddress}
          setDate={this.props.setDate}
          setTime={this.props.setTime}
          callDate={this._callDate}
          daySlotWise={this.props.bookingTimeSlot}
          isNetworkAvailable={this.props.isNetworkConnectivityAvailable}
        />
      </View>
    );
  };

  _nextClick = () => {
    if (!this.state.isOptionsHomeClicked && !this.state.isOptionsWalkInClicked) {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_BOOKING_OPTION,
      );
    }
  };

  _renderBottomButtons = () => {
    return (
      <View style={styles.buttonView}>        
        <TouchableOpacity
          disabled={this.state.btnBackDisabled}
          onPress={() => {
            this.setState({
              btnBackDisabled: true,
            });
            // Actions.pop();
            nativationPop();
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
            // Actions.pop();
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

  _renderUserAddress = () => {
    console.log("Render User Address");
    return this._renderUserAddressView();
    // if (this.props.bookingType === 'HOME') {
    //   return this._renderUserAddressView();
    // } else {
    //   return <View />;
    // }
  };

  _renderUserAddressView = () => {
    return (
      <View style={styles.mainView}>
        <View style={styles.headerTitle}>
          <Text style={{ fontSize: Constants.FONT_SIZE.M }}>Choose Address </Text>
          <TouchableOpacity
            disabled={this.state.btnAddressDisabled}
            onPress={() => {
              this.setState({
                btnAddressDisabled: true,
              });
              // Actions.addAddressScreen();
              navigate('addAddressScreen');
              setTimeout(() => {
                this.setState({
                  btnAddressDisabled: false,
                });
              }, 1000);
            }}>
            <Text style={{
              // color: '#0F97F5',
              color: Constants.COLOR.THEME_COLOR,
              fontSize: Constants.FONT_SIZE.M }}>
              Add
            </Text>
          </TouchableOpacity>
        </View>
        <View
          style={{ flexDirection: 'row', marginVertical: 0, marginRight: 10 }}>
          {this._renderContents()}
        </View>
      </View>
    );
  };

  _renderContents = () => {
    console.log("Render Contents 1");
    console.log(this.props.arrUserAddress);
    if (this.props.isUserAddressLoading) {
      return <LoadingScreen />;
    } else {
      if (
        this.props.arrUserAddress != null &&
        this.props.arrUserAddress.length > 0
      ) {
        return (
          <FlatList
            data={this.props.arrUserAddress}
            extraData={this.state.selectedItem}
            renderItem={this.addressList}
            ItemSeparatorComponent={this.renderSeparator}
          />
        );
      } else {
        return (
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              justifyContent: 'center',
            }}>
            <Text
              style={{
                textAlign: 'center',
                margin: 20,
              }}>
              No Data Available
            </Text>
          </View>
        );
      }
    }
  };

  _addressClick = (item, index) => {
    // this.props.setSelectedUserAddress(item);
    this.selectItemAddress(item, index);
  };

  addressList = ({ item, index }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          this._addressClick(item, index);
        }}>
        <View style={{ flexDirection: 'row' }}>
          <View style={styles.AddressContentView}>
            <Text style={{ padding: 5, fontSize: Constants.FONT_SIZE.M }}>
              {item.Address_Type_Desc}
            </Text>
            <Text style={{ padding: 5, fontSize: Constants.FONT_SIZE.SM }}>
              {item.Full_Address}
            </Text>
            {this._renderLandmark(item)}
          </View>
          <View style={styles.circleContentView}>
            {this.state.selectedItem === index ? (
              <View style={styles.selectedCircleShapeView} />
            ) : (
              <View style={styles.circle} />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  _renderLandmark = item => {
    if (
      item.Landmark !== null &&
      item.Landmark !== undefined &&
      item.Landmark !== '' &&
      item.Landmark.trim().length > 0
    ) {
      return (
        <Text style={{ padding: 5, fontSize: Constants.FONT_SIZE.SM }}>
          Landmark: {item.Landmark}
        </Text>
      );
    } else {
      return <Text style={{ padding: 5, fontSize: Constants.FONT_SIZE.SM }} />;
    }
  };

  renderSeparator = () => {
    return (
      <View
        style={{
          height: 10,
          // width: '2%',
          // backgroundColor: 'white',
        }}
      />
    );
  };

  selectItemAddress(item, index) {
    if (item.Latitude === '' || item.Longitude === '') {
      Utility.showAlert(
        Constants.ALERT.TITLE.INFO,
        Constants.VALIDATION_MSG.UPDATE_ADDRESS_ON_MAP,
      );
    } else if (this.props.distance === 0) {
      this.setState({ selectedItem: index });
      this.props.setSelectedUserAddress(item);
    } else {
      let calculateDistance = getDistance(
        {
          latitude: this.props.branchLatitude,
          longitude: this.props.branchLongitude,
        },
        { latitude: item.Latitude, longitude: item.Longitude },
        1,
      );
      if (calculateDistance / 1000 < this.props.distance) {
        this.setState({ selectedItem: index });
        this.props.setSelectedUserAddress(item);
      } else {
        Utility.showAlert(
          Constants.ALERT.TITLE.INFO,
          Constants.VALIDATION_MSG.DISTANCE_LONG,
        );
      }
    }
  }
}

const mapStateToProps = (state, props) => {
  //props can be called as ownProps
  const {
    labTestState: {cartCount, cartArray, totalCartAmount},
    labTestSummaryState: {
      bookingTimeSlot,
      bookingHomeorWalkIn,
      isCalenderLoading,      
      // arrUserAddress,
      // selectedAddress,
    },
    dashboardState: {bookNowArray, bookNowCartCount, bookNowAmount},
    configState: {currency, firmName, firmNo, distance, branchLatitude, branchLongitude, visitTimeRequired},
    deviceState: {isNetworkConnectivityAvailable},
    patientInfoState: {selectedPatient, arrUserAddress, selectedAddress, isUserAddressLoading,},
  } = state;

  console.log('maptostate labtestsummary ::: ', state.labTestSummaryState);

  return {
    isNetworkConnectivityAvailable,
    cartCount,
    cartArray,
    totalCartAmount,
    bookNowAmount,
    bookNowCartCount,
    bookNowArray,
    bookingTimeSlot,
    bookingHomeorWalkIn,
    isCalenderLoading,
    currency,
    firmName,
    firmNo,
    distance,
    selectedPatient,
    arrUserAddress,
    selectedAddress,
    branchLatitude, 
    branchLongitude,
    isUserAddressLoading,
    visitTimeRequired,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      setCartArray,
      setCartAmount,
      setCartCount,
      setDate,
      setTime,
      setType,
      callBookingType,
      callDateBooking,
      clearSlotTimings,
      getUserAddress,
      setSelectedUserAddress,
    },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(LabTestSummary);

const styles = StyleSheet.create({
  mainContainer: {
    backgroundColor: Constants.COLOR.HALF_WHITE,
    flex: 1,
  },
  bodyContainer: {
    flex: 1,
    marginHorizontal: 12,
    marginBottom: 5,
  },
  buttonView: {
    flex: 1,
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
    marginHorizontal: 0,
    flexDirection: 'row',
  },
  optionTitle: {
    fontSize: Constants.FONT_SIZE.M,
    marginTop: 16,
    fontWeight: 'bold',
    color: Constants.COLOR.BLACK_COLOR,
  },
  cartTitle: {
    fontSize: Constants.FONT_SIZE.M,
    marginTop: 16,
    color: Constants.COLOR.LAB_CART_ITEM_FONT,
  },
  cartError: {
    fontSize: Constants.FONT_SIZE.S,
    marginTop: 16,
    color: 'red',
  },
  optionView: {
    flexDirection: 'row',
    width: deviceWidth / 2,
    borderColor: Constants.COLOR.BLACK_COLOR,
    borderWidth: 0.75,
    borderRadius: 20,
    marginTop: 16,
    justifyContent: 'space-around',
    backgroundColor: Constants.COLOR.WHITE_COLOR,
    overflow: 'hidden',
  },
  homeOptionView: {
    flex: 1,
    backgroundColor: Constants.COLOR.WHITE_COLOR,
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 20,
  },
  walkInOptionView: {
    flex: 1,
    backgroundColor: Constants.COLOR.WHITE_COLOR,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
  },
  verticalView: {
    borderRightColor: Constants.COLOR.LAB_CART_ITEM_FONT,
    borderRightWidth: 0.75,
  },
  homeWalkInText: {
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.BLACK_COLOR,
    textAlign: 'center',
    marginHorizontal: Platform.OS === 'android' ? 5 : null,
    padding: 10,
  },
  cartView: {
    marginTop: 16,
    backgroundColor: Constants.COLOR.LAB_CART_VIEW,
  },
  cartItemText: {
    // marginRight: 15,
    // marginTop: 15,
    margin: 15,
    fontSize: Constants.FONT_SIZE.SM,
    // color: 'black'
    color: Constants.COLOR.LAB_CART_ITEM_FONT,
  },
  totalView: {
    backgroundColor: Constants.COLOR.LAB_TOTAL_VIEW,
    height: 50,
  },
  subTotalText: {
    color: Constants.COLOR.LAB_SUB_TOTAL_FONT,
    fontSize: Constants.FONT_SIZE.SM,
    alignSelf: 'center',
    marginRight: 20,
  },
  subTotalView: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  summaryRowView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mainViewOne: {
    flex: 1,
  },
  headerTitle: {
    paddingVertical: 20,
    paddingHorizontal: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  userAddressMain: {},
  circle: {
    width: 18,
    height: 18,
    borderRadius: 18 / 2,
    backgroundColor: Constants.COLOR.WHITE_COLOR,
    alignSelf: 'center',
    marginHorizontal: 8,
    marginVertical: 16,
    borderColor: '#ACACAC',
    borderWidth: 5,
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
  AddressContentView: {
    flex: 5,
    backgroundColor: '#F7F7F7',
    padding: 20,
    marginLeft: 10,
    justifyContent: 'space-between',
    alignSelf: 'center',
  },
  circleContentView: {
    flex: 1,
    backgroundColor: '#F7F7F7',
    margin: 0,
    flexDirection: 'row-reverse',
  },
});
