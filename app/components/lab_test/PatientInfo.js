/* eslint-disable react-native/no-inline-styles */
/*************************************************
 * SukraasLIS
 * @exports
 * @class PatientInfo.js
 * @extends Component
 * Created by Kishore on 29/05/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';

import React, { Component } from 'react';
import {
  Text,
  View,
  StyleSheet,
  Alert,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  Button,
  Keyboard,
  Platform
} from 'react-native';
import Constants from '../../util/Constants';
import ButtonNext from '../common/ButtonNext';
import LabTestHeader from './LabTestHeader';
// import { Actions } from 'react-native-router-flux';
import UserAddress from './UserAddress';
import ButtonBack from '../common/ButtonBack';
// import Dropdown from 'react-native-material-dropdown-v2-fixed';
// import { Dropdown } from 'react-native-material-dropdown';
// import { Dropdown } from 'react-native-material-dropdown-v2';
import { Dropdown } from 'react-native-element-dropdown';
import Icon from 'react-native-vector-icons/FontAwesome';

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { bindActionCreators } from 'redux';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import LoadingScreen from '../common/LoadingScreen';
import Utility from '../../util/Utility';
import {
  getPatientList,
  getUserAddress,
  setSelectedUserAddress,
  setSelectedPatient,
  setLoginMobileNumber,
  setLoginFirmNumber,
  getGuarntorDetails,
  getGuarntorRefererDetails,
  setSelectedGuraantorRefList,
  getPhysicans,
  getPhysicansDetails,
  setSelectedPhysicansRefList,
  setSelectedPhysicans,
  setSelectedGuraantorDetailList,
  setREFCode,
  setCoveragePercent,
  setSelectedPackages,
  setDoctorCode,
} from '../../actions/PatientInfoAction';
import {
  endBookingProgress,
  startBookingProgress,
} from '../../actions/BookingDetailAction';

import AsyncStorage from '@react-native-async-storage/async-storage';
import getDistance from 'geolib/es/getDistance';
import { navigate } from '../../rootNavigation';


let patientInfoData = [];
class PatientInfo extends Component {
  static propTypes = {
    getPatientList: PropTypes.func,
    getUserAddress: PropTypes.func,
    arrPatientInfo: PropTypes.array,
    arrUserAddress: PropTypes.array,
    selectedAddress: PropTypes.array,
    selectedPatient: PropTypes.array,
    isPatientInfoLoading: PropTypes.bool,
    isUserAddressLoading: PropTypes.bool,
    isBookingInProgress: PropTypes.bool,
    isNetworkConnectivityAvailable: PropTypes.bool,
    cartCount: PropTypes.number,
    cartArray: PropTypes.array,
    cartAmount: PropTypes.string,
    bookingDate: PropTypes.string,
    bookingTime: PropTypes.string,
    bookingType: PropTypes.number,
    patientLimit: PropTypes.number,
    getGuarntorDetails: PropTypes.func,
    getGuarntorRefererDetails: PropTypes.func,
    arrGuarantorRefererInfo: PropTypes.array,
    arrGuarntorRefererDetails: PropTypes.array,
    setSelectedGuraantorRefList: PropTypes.array,
    getPhysicans: PropTypes.func,
    getPhysicansDetails: PropTypes.func,
    arrPhysicansList: PropTypes.array,
    arrPhysicansDetails: PropTypes.array,
    setSelectedPhysicansRefList: PropTypes.array,
    setSelectedPhysicans: PropTypes.string,
    setSelectedGuraantorDetailList: PropTypes.array,
    coveragePercent: PropTypes.number,
    setREFCode: PropTypes.func,
    setCoveragePercent: PropTypes.func,
    setSelectedPackages: PropTypes.func,
    setDoctorCode: PropTypes.func,
    startBookingProgress: PropTypes.func,
    endBookingProgress: PropTypes.func,
  };

  constructor(props) {
    super(props);
    this.state = {
      isSelected: '',
      patientName: '',
      patientTitle: '',
      btnNextDisabled: false,
      btnBackDisabled: false,
      btnAddPatientDisabled: false,
      addressSelectedValue: '',
      isTouched: false,
      selectedItem: null,
      btnAddressDisabled: false,
      physicansSearch: '',
      // selectedPhysicans: null,
      guarantorMedicalAidSearch: '',
      guarantor: 'private',
      guarantorMedicalDetailView: false,
      guarantorPackageView: false,
      guarantorPackageList: [],
      selectedGuarantorDetail: null,
      selectedGuarantorPackage: null,
      guarantorPackageCoverage: 0,
      testData: [{
        value: 'Banana',
      }, {
        value: 'Mango',
      }, {
        value: 'Pear',
      }]
    };
    //clearing the previous saved data
    this.props.setSelectedUserAddress('');
    this.props.setSelectedPatient('');
    this.props.setSelectedPhysicans(null);
    this.props.setSelectedPhysicansRefList('');
    this.props.setSelectedGuraantorRefList("");
    this.props.getGuarntorDetails('Private', 'G');
  }

  componentDidMount() {
    console.log('PatientInfo componentDidMount',this.props,this.state);
    this.willFocusSubscription = this.props.navigation.addListener(
      'focus',
      () => {
        //clearing the previous saved data
        if (!this.props.isBookingInProgress) {
          this.props.setSelectedUserAddress('');
          this.props.setSelectedPatient('');
          this.props.setSelectedPhysicansRefList('');
          this.props.setSelectedPhysicans(null);
          this.setState({
            isSelected: '',
            patientName: '',
            patientTitle: '',
            selectedItem: null,
            guarantor: 'private',
          });
          this._getAsyncAndAPICall();
          this.props.getGuarntorDetails('Private', 'G');
        }
      },
    );
  }

  _startBookingProgress = () => {
    if (!this.props.isBookingInProgress) {
      this.props.startBookingProgress();
    }
  };

  _getAsyncAndAPICall = () => {
    AsyncStorage.multiGet([
      Constants.ASYNC.ASYNC_PHONE_NUMBER,
      Constants.ASYNC.ASYNC_DEFAULT_FIRM_NO,
    ])
      .then(value => {
        console.log(value,"xxxxxxxxxxxxxx");
        this.props.setLoginMobileNumber(value[0][1]);
        this.props.setLoginFirmNumber(value[1][1]);
        this.props.getPatientList(value[0][1]);
        this.props.getUserAddress(value[0][1]);
        if (this.props.bookingType === 'HOME') {
          this.props.getUserAddress(value[0][1]);
        }
      });
  };

  componentWillUnmount() {
    this.willFocusSubscription();
   // this._getAsyncAndAPICall();
  }

  /**
   * Lifecycle  callback triggered after new props received
   * @param {Object} prevProps - refers props before updating component
   */
  componentDidUpdate(prevProps) {
    const { arrPatientInfo } = this.props;
    if (prevProps.arrPatientInfo !== arrPatientInfo) {
      if (arrPatientInfo.length > 0) {
      }
    }
  }

  renderSeparator = () => {
    return (
      <View
        style={{
          height: 25,
          width: 10,
        }}
      />
    );
  };

  selectItem(item) {
    this.setState({
      isSelected: item.Pt_Code,
      patientName: item.Pt_Name,
      patientTitle: item.Pt_Title_Desc,
    });
  }

  refererDetailList = ({ item }) => {
    // this.props.setREFCode(item.c);
    let selectedPackage = item.Packages.length > 0 ? item.Packages[0].Package_Code.split('|').length > 2 ? item.Packages[0].Package_Code.split('|')[1] : 0 : 0;
    this.setState({
      guarantorPackageView: item.Guaranter === 'PRIVATE' ? false : true,
      guarantorPackageList: item.Packages,
      selectedGuarantorPackage: item.Packages.length > 0 ? item.Packages[0].Package_Description : null,
      guarantorPackageCoverage: selectedPackage,
      selectedGuarantorDetail: item.Guaranter === 'PRIVATE' ? null : item.Guaranter,
    });
    this.props.setCoveragePercent(selectedPackage);
    this.props.setSelectedPackages(item.Packages.length > 0 ? item.Packages[0].Package_Code : null);
    return null;
    // return <TouchableOpacity
    //   onPress={() => {
    //     console.log("Referer Item")
    //   }}>
    //   <View style={{ paddingHorizontal: 10, paddingVertical: 10, top: 10 }}>
    //     <Text style={{ textAlign: 'center', marginRight: 5, color: '#0F97F5', fontSize: Constants.FONT_SIZE.S, fontWeight: '600' }}>
    //       {item.Guaranter}
    //     </Text>
    //     {/* <Text style={{ textAlign: 'center', marginRight: 5 }}>
    //       {item.Price_Value}
    //     </Text> */}
    //   </View>
    // </TouchableOpacity>
  }

  refererInfoList = ({ item }) => {
    return <TouchableOpacity
      onPress={() => {
        Keyboard.dismiss();
        // this.refererDetailList(item);
        this.setState({
          guarantorMedicalDetailView: true,
          selectedGuarantorPackage: null,
          guarantorPackageList: [],
          guarantorPackageCoverage: 0,
          guarantorMedicalAidSearch: ''
        });
        // this.props.setREFCode(item.Ref_Code);
        this.props.getGuarntorRefererDetails(item.Ref_Code);
        this.props.setSelectedGuraantorRefList("");
        this.props.setCoveragePercent(0);
      }}>
      <View style={[styles.physicansView]}>
        <Text style={{ textAlign: 'center', marginRight: 5 }}>
          {item.Name}
        </Text>
        {/* <Text style={{ textAlign: 'center', marginRight: 5 }}>
          {item.Ref_Code}
        </Text> */}
      </View>
    </TouchableOpacity>
  }

  refererPhysicansDetailList = ({ item }) => {
    let name = `${item.Doctor_Name} ${item.Doctor_Middle_Name} ${item.Doctor_Sur_Name}`;
    this.props.setSelectedPhysicans(name);
    // this.setState({
    //   selectedPhysicans: name
    // });
    return null;
    // return <TouchableOpacity
    //   onPress={() => {
    //     console.log("Referer Item")
    //   }}>
    //   <View style={{ paddingHorizontal: 10, paddingVertical: 10, top: 10 }}>
    //     <Text style={{ textAlign: 'center', marginRight: 5, color: '#0F97F5', fontSize: Constants.FONT_SIZE.S, fontWeight: '600' }}>
    //       {/* {item.Doctor_Name}|{item.Doctor_Middle_Name}|{item.Doctor_Sur_Name} */}
    //       {name}
    //     </Text>

    //     {/* <Text style={{ textAlign: 'center', marginRight: 5 }}>
    //       {item.Spl_Code}
    //     </Text>
    //     <Text style={{ textAlign: 'center', marginRight: 5 }}>
    //       {item.Spl_Desc}
    //     </Text> */}
    //   </View>
    // </TouchableOpacity>
  }

  refererPhysicansList = ({ item }) => {
    let name = `${item.First_Name} ${item.Middle_Name} ${item?.Sur_Name}`;
    return <TouchableOpacity
      onPress={() => {
        Keyboard.dismiss();
        // this.refererDetailList(item);
        this.props.getPhysicansDetails(item.Doctor_Code);
        this.props.setDoctorCode(item.Doctor_Code);
        // this.setState({
        //   guarantorMedicalDetailView: true,
        // });
        this.setState({
          physicansSearch: ''
        });
        this.props.setSelectedPhysicansRefList("");
      }}

      >
      <View style={[styles.physicansView]}>
        <Text style={{ textAlign: 'center', marginRight: 5 }}>
          {/* {item.First_Name}|{item.Middle_Name}|{item.Sur_Name} */}
          {name}
        </Text>
        {/* <Text style={{ textAlign: 'center'}}>
          {item.First_Name}
        </Text>
        <Text style={{ textAlign: 'center'}}>
          {item.Spl_Desc}
        </Text> */}
      </View>
    </TouchableOpacity>
  }

  _selectGuarntor(medicalAidName, refCode) {
    if (medicalAidName !== "" && refCode !== "") {
      this.setState({
        guarantor: 'medicalAid',
        selectedGuarantorDetail: null,
        guarantorPackageCoverage: 0,
        guarantorMedicalDetailView: true,
        selectedGuarantorPackage: null,
        guarantorPackageList: [],
        guarantorPackageCoverage: 0,
        guarantorMedicalAidSearch: ''
      });
      const res = this.props.getGuarntorDetails(medicalAidName, "G");
      // this.props.setREFCode(item.Ref_Code);
      this.props.getGuarntorRefererDetails(refCode);
      this.props.setSelectedGuraantorRefList("");
      this.props.setCoveragePercent(0);
    }
  }

  userInfoList = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          this.selectItem(item);
          this.props.setSelectedPatient(item);
          if (item.MedicalAid_Name !== "") {
            this._selectGuarntor(item.MedicalAid_Name, item.Ref_Code);
            // const res = this.props.getGuarntorDetails(item.MedicalAid_Name, "G");

            // // this.props.setSelectedGuraantorDetailList([]);
            // this.setState({
            //   guarantor: 'medicalAid',
            //   selectedGuarantorDetail: null,
            //   guarantorPackageCoverage: 0,
            //   guarantorMedicalDetailView: true,
            //   selectedGuarantorPackage: null,
            //   guarantorPackageList: [],
            //   guarantorPackageCoverage: 0,
            //   guarantorMedicalAidSearch: ''
            // });
            // // this.props.setREFCode(item.Ref_Code);
            // this.props.getGuarntorRefererDetails(item.Ref_Code);
            // this.props.setSelectedGuraantorRefList("");
            // this.props.setCoveragePercent(0);
          } else {
            this.setState({
              guarantor: 'private',
              selectedGuarantorDetail: null,
              guarantorPackageCoverage: 0,
              guarantorMedicalDetailView: true,
              selectedGuarantorPackage: null,
              guarantorPackageList: [],
              guarantorPackageCoverage: 0,
              guarantorMedicalAidSearch: ''      
            })
            this.props.getGuarntorDetails('Private', 'G');

            this.props.setSelectedGuraantorRefList("");
            this.props.setSelectedPackages(null);
            this.props.setCoveragePercent(0);      
          }
        }}>
        {this.state.isSelected === item.Pt_Code ? (
          <View style={[styles.subContainerView, { backgroundColor: '#C0C0C0' }]}>
            <Image
              source={require('../../images/userRound.png')}
              style={styles.avatar}
            />
            <Text style={{ textAlign: 'center', marginRight: 5 }}>
              {item.RelationShip_Name}
            </Text>
          </View>
        ) : (
          <View style={styles.subContainerView}>
            <Image
              source={require('../../images/userRound.png')}
              style={styles.avatar}
            />
            <Text style={{ textAlign: 'center', marginRight: 5 }}>
              {item.RelationShip_Name}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  _checkPatientLimit() {
    const { patientLimit, arrPatientInfo } = this.props;

    this.setState({
      btnAddPatientDisabled: true,
    });

    if (arrPatientInfo) {
      if (arrPatientInfo.length < patientLimit) {
        // Actions.addUsersScreen({ isFromAdd: true, rowData: {} });
        navigate('addUsersScreen', { isFromAdd: true, rowData: {} });
        setTimeout(() => {
          this.setState({
            btnAddPatientDisabled: false,
          });
        }, 1000);
      } else {
        Alert.alert(
          Constants.ALERT.TITLE.FAILED,
          'Maximum patient limit is reached',
          [
            {
              text: Constants.ALERT.BTN.OK,
              onPress: () => {
                setTimeout(() => {
                  this.setState({
                    btnAddPatientDisabled: false,
                  });
                }, 1000);
              },
            },
          ],
          { cancelable: false },
        );
      }
    } else {
      if (patientLimit < 1) {
        Alert.alert(
          Constants.ALERT.TITLE.FAILED,
          'Maximum patient limit is reached',
          [
            {
              text: Constants.ALERT.BTN.OK,
              onPress: () => {
                setTimeout(() => {
                  this.setState({
                    btnAddPatientDisabled: false,
                  });
                }, 1000);
              },
            },
          ],
          { cancelable: false },
        );
      } else {
        // Actions.addUsersScreen({ isFromAdd: true, rowData: {} });
        navigate('addUsersScreen', { isFromAdd: true, rowData: {} });

        setTimeout(() => {
          this.setState({
            btnAddPatientDisabled: false,
          });
        }, 1000);
      }
    }
  }

  _renderRefererDetailContents = () => {
    // if (this.props.isUserAddressLoading) {
    //   return <LoadingScreen />;
    // } else {
    if (
      this.props.arrGuarntorRefererDetails != null &&
      this.props.arrGuarntorRefererDetails.length > 0
    ) {
      return (
        <FlatList
          data={this.props.arrGuarntorRefererDetails}
          // extraData={this.state.selectedItem}
          renderItem={this.refererDetailList}
          ItemSeparatorComponent={this.renderSeparator}
          showsHorizontalScrollIndicator={false}
        />
      );
    }
    // }
  }

  _renderRefererListContents = () => {    
    if (
      this.props.arrGuarantorRefererInfo != null &&
      this.props.arrGuarantorRefererInfo.length > 0
      && this.state.guarantorMedicalAidSearch.length > 0
    ) {
      return (
        <FlatList
          // keyboardShouldPersistTaps={'handled'}  
          data={this.props.arrGuarantorRefererInfo}
          // extraData={this.state.selectedItem}
          renderItem={this.refererInfoList}
          ItemSeparatorComponent={this.renderSeparator}
          keyboardShouldPersistTaps={'handled'}

          showsHorizontalScrollIndicator={false}
        />
      );
    } else {
      this.props.setSelectedGuraantorRefList("");
    }
    // }
  }



  _renderPhysicansDetailContents = () => {
    // if (this.props.isUserAddressLoading) {
    //   return <LoadingScreen />;
    // } else {
    if (
      this.props.arrPhysicansDetails != null &&
      this.props.arrPhysicansDetails.length > 0
    ) {
      return (
        <FlatList
          data={this.props.arrPhysicansDetails}
          // extraData={this.state.selectedItem}
          renderItem={this.refererPhysicansDetailList}
          ItemSeparatorComponent={this.renderSeparator}

          showsHorizontalScrollIndicator={false}
        />
      );
    }
    // }
  }

  _renderPhysicansListContents = () => {
    // if (this.props.isUserAddressLoading) {
    //   return <LoadingScreen />;
    // } else {
    if (
      this.props.arrPhysicansList != null &&
      this.props.arrPhysicansList.length > 0 && this.state.physicansSearch.length > 0
    ) {
      return (
        <FlatList
          data={this.props.arrPhysicansList}
          keyboardShouldPersistTaps={'handled'}
          // extraData={this.state.selectedItem}
          renderItem={this.refererPhysicansList}
          ItemSeparatorComponent={this.renderSeparator}
  
          showsHorizontalScrollIndicator={false}
        />
      );
    } else {
      // console.log('_renderPhysicansListContents clearing -------');
      // this.props.setSelectedPhysicansRefList('');
    }
    // }
  }

  render() {
    return (
      <KeyboardAwareScrollView
        style={styles.mainView}
        keyboardShouldPersistTaps={'handled'}
        contentContainerStyle={{ flexGrow: 1 }}
        showsHorizontalScrollIndicator={false}
        extraScrollHeight={Platform.OS === 'android' ? 150 : 20}
        enableOnAndroid={true}
        enableAutomaticScroll={true}
        >
        <LabTestHeader selectValue={1} />
        <View style={styles.titleView}>
          <Text style={{ fontSize: Constants.FONT_SIZE.M }}>Choose Patient </Text>
          <TouchableOpacity
            disabled={this.state.btnAddPatientDisabled}
            onPress={() => {
              this._checkPatientLimit();
            }}>
            <Text style={{
              // color: '#0F97F5',
              color: Constants.COLOR.THEME_COLOR,
              fontSize: Constants.FONT_SIZE.M }}>
              Add
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.patientView}>{this._renderPatientView()}</View>

        {/* <View style={styles.userAddressMain}>{this._renderUserAddress()}</View> */}

        <View style={styles.titleView}>
          <Text style={{ fontSize: Constants.FONT_SIZE.M }}>Physician</Text>
        </View>

        {/* style={{ paddingHorizontal: 10, paddingVertical: 10, top: 10 }} */}
        <View style={{ paddingHorizontal: 13 }}>
          {/* {
            this.props.selectedPhysicans === null ?
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TextInput
                  ref={input => (this.physicianInput = input)}
                  maxLength={15}
                  style={[
                    styles.inputNumberStyle,
                    this.props.isFromAdd
                      ? {
                        borderBottomLeftRadius: 16,
                        borderTopLeftRadius: 16,
                      }
                      : { borderRadius: 16 },
                  ]}
                  placeholder={'Search Physicians'}
                  // editable={this.state.isDisableMobileNumber}
                  value={this.state.physicansSearch}
                  // keyboardType="number-pad"
                  onChangeText={search => {
                    this.setState({
                      physicansSearch: search
                    })
                  
                    if (search.length >= 2) {

                      this.props.getPhysicans(search);
                    }
                  }}
                  placeholderTextColor={Constants.COLOR.FONT_HINT}
                  autoCapitalize={'none'}
                  returnKeyType={'next'}
                />
              </View> :
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: 'white',
                overflow: 'hidden',
                borderRadius: 16,
              }}>

                <TextInput
                  style={[
                    styles.readyOnlyInputStyle,
                    { marginTop: 0 }
                  ]}
                  editable={false}
                  selectTextOnFocus={false}
                  value={this.props.selectedPhysicans}
                  placeholder="Selected Value"
                />
                <Icon
                  style={[
                    styles.clearButtonStyle,
                    {  marginTop: 0 },
                    Platform.OS === 'ios'
                    ? {
                      padding: 16,
                      // borderTopRightRadius: 16,
                      // borderBottomRightRadius: 16,
                      borderRadius: 16,
                      // backgroundColor: 'green',
                      overflow: 'hidden'
                    }
                    : {}
                  ]}
                  size={30}
                  name='close'
                  type='font-awesome'
                  color='#000'
                  onPress={() =>{
                    // console.log("physicans:",this.props.selectedPhysicans)
                    this.props.setSelectedPhysicans(null);
                    this.setState({
                      selectedPhysicans: null
                    }, () => {
                      this.physicianInput.focus();
                    })
                  }} />

              </View>} */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: 'white',
              borderRadius: 16,
              overflow: 'hidden',
            }}
          >
            <TextInput
              ref={input => this.physicianInput = input}
              // maxLength={15}
              style={[
                styles.inputNumberStyle,
                {
                  marginTop: 0,
                  borderTopRightRadius: 0,
                  borderBottomRightRadius: 0,
                },
                Boolean(this.props.selectedPhysicans)
                ? {
                  borderRightWidth: 1,
                  borderRightColor: '#cccccc',
                } : {},
                this.props.isFromAdd
                  ? {
                    borderBottomLeftRadius: 16,
                    borderTopLeftRadius: 16,
                  }
                  : {
                    borderRadius: 16
                  }
              ]}
              placeholder={'Search Physicians'}
              // editable={
              //   !(this.props.selectedPhysicans)
              // }
              value={
                this.props.selectedPhysicans
                ? this.props.selectedPhysicans
                : this.state.physicansSearch
              }
              onChangeText={(search) => {
                this.setState({
                  physicansSearch: search
                });

                if (search.length >= 2) {
                  this.props.getPhysicans(search);
                }
              }}
              placeholderTextColor={Constants.COLOR.FONT_HINT}
              autoCapitalize={'none'}
              returnKeyType={'next'}
            />
            {
              this.props.selectedPhysicans?.length > 0
              ? <Icon
                  style={[
                    styles.clearButtonStyle,
                    {
                      marginTop: 0,
                    },
                    Platform.OS === 'ios'
                    ? {
                      padding: 16,
                      // borderTopRightRadius: 16,
                      // borderBottomRightRadius: 16,
                      // borderRadius: 16,
                      // backgroundColor: 'green',
                      overflow: 'hidden'
                    }
                    : {}
                  ]}
                  size={30}
                  name='close'
                  type='font-awesome'
                  color='#000'
                  onPress={() => {
                    this.props.setSelectedPhysicans(null);
                    this.props.setDoctorCode('');
                    this.setState({
                      selectedPhysicans: null,
                    }, () => {
                      this.physicianInput.focus();
                    })
                  }}
                />
              : <></>
            }
          </View>
          <View
            style={{ flexDirection: 'row', marginVertical: 0, marginRight: 10 }}>
            {
              this._renderPhysicansListContents()
            }
          </View>
          <View
            style={{ flexDirection: 'row', marginVertical: 0, marginRight: 10 }}>
            {
              this._renderPhysicansDetailContents()
            }
          </View>
        </View>
        {/* {
          if (this.state.selectedPhysicans) {

          }
        }
         */}
        {/* {
          this._renderErrorMessage(this.state.selectedPhysicans, 'physicans')
         } */}
        <View style={styles.titleView}>
          <Text style={{ fontSize: Constants.FONT_SIZE.M }}>Guarantor </Text>
        </View>
        {/* <Dropdown
          label='Test Drodown Arrow'
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          inputSearchStyle={styles.inputSearchStyle}
          iconStyle={styles.iconStyle}
          maxHeight={300}
          labelField="value"
          valueField="value"
          data={this.state.testData}                    
          placeholder="Select item"
          searchPlaceholder="Search..."  
          onChange={item => {
            console.log(item);
          }}
          /> */}
        <View style={{ paddingHorizontal: 10, paddingVertical: 10, top: 0 }}>
          <View style={styles.guarantorView}>
            <TouchableOpacity
              style={[{ marginRight: 20 }]}
              onPress={() => {
                this.setState({ guarantor: 'private' })
                this.props.getGuarntorDetails('Private', 'G');
                this.props.setCoveragePercent(0);
                this.props.setSelectedPackages(null);
                this.props.setSelectedGuraantorDetailList([]);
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
              style={[{ marginRight: 8 }]}
              onPress={() => {
                if (this.props.selectedPatient.MedicalAid_Name !== "") {
                  this._selectGuarntor(this.props.selectedPatient.MedicalAid_Name, this.props.selectedPatient.Ref_Code)
                } else {
                  this.setState({
                    guarantor: 'medicalAid',
                    selectedGuarantorDetail: null,
                    guarantorPackageCoverage: 0
                  });
                  this.props.setCoveragePercent(0);
                  this.props.setSelectedGuraantorDetailList([]);
                }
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
          </View>
          {
            this.state.guarantor === "private" ?
              <View
                style={{ flexDirection: 'row', marginVertical: 0, marginRight: 10 }}>
                {/* {
                  this._renderRefererDetailContents()
                } */}
              </View> :
              // !this.state.guarantorMedicalDetailView ?
              <View>
                {/* {
                  this.state.selectedGuarantorDetail === null ?
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <TextInput
                        ref={input => this.medicalAidInput = input}
                        maxLength={15}
                        style={[
                          styles.inputNumberStyle,
                          this.props.isFromAdd
                            ? {
                              borderBottomLeftRadius: 16,
                              borderTopLeftRadius: 16,
                            }
                            : { borderRadius: 16 },
                        ]}
                        placeholder={'Search Medical Aid'}
                        // editable={this.state.isDisableMobileNumber}
                        value={this.state.guarantorMedicalAidSearch}
                        // keyboardType="number-pad"
                        onChangeText={search => {
                          this.setState({
                            guarantorMedicalAidSearch: search
                          });
                          if (search.length >= 2) {
                            this.props.getGuarntorDetails(search, 'G');
                          }

                          // if (search.length == 0) {
                          //   this.props.setSelectedGuraantorRefList("");
                          // }

                          // this.setState({
                          //   userPhoneNumber: userPhoneNumber.replace(/[^0-9]/g, ''),
                          // });
                        }}
                        placeholderTextColor={Constants.COLOR.FONT_HINT}
                        autoCapitalize={'none'}
                        returnKeyType={'next'}
                      />
                    </View> :
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: 'white',
                      overflow: 'hidden',
                      borderRadius: 16,
                    }}>

                      <TextInput
                        style={[
                          styles.readyOnlyInputStyle,
                          { marginTop: 0 }
                        ]}
                        editable={false}
                        selectTextOnFocus={false}
                        value={this.state.selectedGuarantorDetail}
                        placeholder="Selected Value"
                      />
                      <Icon
                        style={[
                          styles.clearButtonStyle,
                          { marginTop: 0 },
                          Platform.OS === 'ios'
                          ? {
                            padding: 16,
                            borderRadius: 16,
                            overflow: 'hidden',
                            // borderTopRightRadius: 16,
                          }
                          : {}
                        ]}
                        size={30}
                        name='close'
                        type='font-awesome'
                        color='#000'
                        onPress={() => {
                          this.setState({
                            selectedGuarantorDetail: null,
                            guarantorPackageList: [],
                            guarantorPackageCoverage: 0
                          }, () => {
                            this.medicalAidInput.focus();
                          }),
                            this.props.setCoveragePercent(0);
                        }
                        } />

                    </View>
                } */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderRadius: 16,
                    backgroundColor: 'white',
                    overflow: 'hidden'
                  }}
                >
                  <TextInput
                    ref={(input) => this.medicalAidInput = input}
                    // maxLength={15}
                    style={[
                      styles.inputNumberStyle,
                      {
                        marginTop: 0,
                        borderTopRightRadius: 0,
                        borderBottomRightRadius: 0
                      },
                      Boolean(this.state.selectedGuarantorDetail)
                      ? {
                        borderRightWidth: 1,
                        borderRightColor: '#cccccc',
                      } 
                      : {},
                      this.props.isFromAdd
                        ? {
                          borderBottomLeftRadius: 16,
                          borderTopLeftRadius: 16,
                        }
                        : {
                          borderRadius: 16,
                        }
                    ]}
                    placeholder={'Search Medical Aid'}
                    value={
                      this.state.selectedGuarantorDetail
                      ? this.state.selectedGuarantorDetail
                      : this.state.guarantorMedicalAidSearch
                    }
                    onChangeText={(search) => {
                      this.setState({
                        guarantorMedicalAidSearch: search
                      });
                      if (search.length >= 2) {
                        this.props.getGuarntorDetails(search, 'G');
                      }
                    }}
                    placeholderTextColor={Constants.COLOR.FONT_HINT}
                    autoCapitalize={'none'}
                    returnKeyType={'next'}
                  />
                  {
                    this.state.selectedGuarantorDetail
                    ? <Icon
                        style={[
                          styles.clearButtonStyle,
                          {
                            marginTop: 0,
                            borderRadius: 0,
                          },
                          Platform.OS === 'ios'
                          ? {
                            padding: 16,
                            borderRadius: 16,
                            overflow: 'hidden'
                          }
                          : {}
                        ]}
                        size={30}
                        name='close'
                        type='font-awesome'
                        color={'#000'}
                        onPress={() => {
                          this.setState({
                            selectedGuarantorDetail: null,
                            guarantorPackageList: [],
                            guarantorPackageCoverage: 0,
                          }, () => {
                            this.medicalAidInput.focus();
                          });
                          this.props.setCoveragePercent(0);
                        }}
                      />
                    : <></>
                  }
                </View>
                <View
                  style={{ flexDirection: 'row', marginVertical: 0, marginRight: 10 }}>
                  {
                    this._renderRefererListContents()
                  }
                </View>
                <View
                  style={{ flexDirection: 'row', marginVertical: 0, marginRight: 5 }}>
                  {
                    this._renderRefererDetailContents()
                  }
                </View>
                <View style={{ paddingHorizontal: 1, paddingVertical: 5, top: 5 }}>
                  {this.state.guarantorPackageView && this.state.guarantorPackageList.length > 0 ?
                    <View>
                      {/* <Dropdown
                        label='Packages'
                        data={this.state.guarantorPackageList}                        
                        value={this.state.guarantorPackageList[0].Package_Description}
                        fontSize={Constants.FONT_SIZE.L}
                        valueExtractor={({ Package_Description }) => Package_Description}
                        onChangeText={(Package_Description, index, data) => [
                          console.log(Package_Description, index, data),
                          this.setState({
                            selectedGuarantorPackage: Package_Description,
                            guarantorPackageCoverage: data[index].Package_Code.split('|').length > 2 ? data[index].Package_Code.split('|')[1] : 0
                          })
                        ]}                        
                      /> */}
                      <Dropdown
                        label='Packages'
                        style={styles.dropdown}
                        placeholderStyle={styles.placeholderStyle}
                        selectedTextStyle={styles.selectedTextStyle}
                        inputSearchStyle={styles.inputSearchStyle}
                        iconStyle={styles.iconStyle}
                        maxHeight={300}
                        data={this.state.guarantorPackageList}
                        value={this.state.guarantorPackageList[0]}
                        labelField="Package_Description"
                        valueField="Package_Code"
                        placeholder="Select Packages"
                        itemTextStyle={styles.dropdownItem}
                        // searchPlaceholder="Search Packages..."                        
                        onChange={(data) => [
                          // let selectedPackage = data.Package_Code.split('|').length > 2 ? data.Package_Code.split('|')[1] : 0;
                          this.setState({
                            selectedGuarantorPackage: data,
                            guarantorPackageCoverage: data.Package_Code.split('|').length > 2 ? data.Package_Code.split('|')[1] : 0,
                          }),
                          this.props.setCoveragePercent(data.Package_Code.split('|').length > 2 ? data.Package_Code.split('|')[1] : 0),
                          this.props.setSelectedPackages(data.Package_Code)
                          // this.setState({
                          //   selectedGuarantorPackage: Package_Description,
                          //   guarantorPackageCoverage: data[index].Package_Code.split('|').length > 2 ? data[index].Package_Code.split('|')[1] : 0
                          // })
                        ]}
                      // onChange={item => {
                      //   console.log(item);
                      // }}                      
                      />
                      {/* {
                        this.setState({
                          guarantorPackageCoverage: this.state.guarantorPackageList[0].Package_Code.split('|').length > 2 ? this.state.guarantorPackageList[0].Package_Code.split('|')[1] : 0
                        })
                      } */}
                      {this.state.guarantorPackageCoverage !== 0 ?

                        <Text style={{ textAlign: 'center',
                          marginRight: 5,
                          // color: '#0F97F5',
                          color: Constants.COLOR.THEME_COLOR,
                          fontSize: Constants.FONT_SIZE.S,
                          fontWeight: '600' }}>
                          Coverage:
                          {this.state.guarantorPackageCoverage}
                        </Text> : null}
                    </View> : null}
                </View>
              </View>
          }
        </View>


        <View style={styles.bottomButtonsView}>
          {/* <TouchableOpacity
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
          </TouchableOpacity> */}
          <TouchableOpacity
            disabled={this.state.btnNextDisabled}
            onPress={() => {
              this._getAsyncAndAPICall();
              this.setState({
                btnNextDisabled: true,
                isTouched: true,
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
      </KeyboardAwareScrollView>
    );
  }
  _nextClick = () => {
    if (this.props.isNetworkConnectivityAvailable) {
      // if (this.props.selectedPhysicans === null) {
      //   Utility.showAlert(
      //     Constants.ALERT.TITLE.ERROR,
      //     Constants.VALIDATION_MSG.NO_PHYSICANS_SELECTED,
      //   );
      //   return;
      // }

      if (this.state.guarantor === 'medicalAid') {
        if (this.state.selectedGuarantorDetail === null) {
          Utility.showAlert(
            Constants.ALERT.TITLE.ERROR,
            Constants.VALIDATION_MSG.NO_GUARANTOR_DETAIL_SELECTED,
          );
          return;
        } else if (this.state.selectedGuarantorPackage === null) {
          Utility.showAlert(
            Constants.ALERT.TITLE.ERROR,
            Constants.VALIDATION_MSG.NO_GUARANTOR_DETAIL_COVERAGE_SELECTED,
          );
          return;
        }

      }
      // else if (!this.state.) 
      // if (this.props.bookingType === 'HOME') {
      //   let isValid = false;
      //   if (
      //     this.props.selectedAddress.hasOwnProperty('Address_Type_Code') &&
      //     this.props.selectedPatient.hasOwnProperty('Pt_Code')
      //   ) {
      //     Actions.labTestScreen()
      //     // Actions.LabTestSummary({ isFromLabs: false });
      //     // Actions.labTestSummaryState();
      //     // Actions.labTestPaymentDetails();
      //   } else {
      //     Utility.showAlert(
      //       Constants.ALERT.TITLE.ERROR,
      //       Constants.VALIDATION_MSG.NO_PATIENT_ADDRESS_SELECTED,
      //     );
      //   }
      // } else {
      if (this.props.selectedPatient.hasOwnProperty('Pt_Code')) {
        this._startBookingProgress();
        // Actions.labTestScreen()
        navigate('labTestScreen', {
          isFromLabs: true,
        });
        // Actions.LabTestSummary({ isFromLabs: false });
        // Actions.labTestSummaryState();
        // Actions.labTestPaymentDetails();
      } else {
        Utility.showAlert(
          Constants.ALERT.TITLE.ERROR,
          Constants.VALIDATION_MSG.NO_PATIENT_SELECTED,
        );
      }
      // }
    } else {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_INTERNET,
      );
    }
  };
  _renderUserAddress = () => {
    // return this._renderUserAddressView();
    if (this.props.bookingType === 'HOME') {
      return this._renderUserAddressView();
    } else {
      return <View />;
    }
  };

  _renderPatientView = () => {
    if (this.props.isPatientInfoLoading) {
      return <LoadingScreen />;
    } else {
      if (this.props.arrPatientInfo.length > 0) {
        return (
          <View style={{ flex: 1 }}>
            <FlatList
              style={{ alignSelf: 'center', paddingBottom: 10 }}
              data={this.props.arrPatientInfo}
              extraData={this.state.isSelected}
              horizontal={true}
              renderItem={this.userInfoList}
              ItemSeparatorComponent={this.renderSeparator}
       
              showsHorizontalScrollIndicator={false}
            />
            {this._renderPatientName()}
          </View>
        );
      } else {
        return (
          <View>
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

  _renderErrorMessage = (stateValue, type) => {
    let errorMessage = null;
    if (!this.state.isTouched) {
      return null;
    }
    if (!stateValue || stateValue === '') {
      if (type === 'physicans') {
        errorMessage = 'Please choose physicians'
      }
      return (
        <Text style={styles.errorText}>
          {errorMessage}
        </Text>
      );
    } else {
      return null;
    }
  };

  _renderPatientName = () => {
    if (this.state.patientName === '') {
      return null;
    } else {
      return (
        <Text style={styles.patientNameText}>
          Patient Name :{' '}
          {` ${this.state.patientTitle} ${this.state.patientName}`}
        </Text>
      );
    }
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

            showsHorizontalScrollIndicator={false}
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

const mapStateToProps = (state, ownProps) => {
  const {
    patientInfoState: {
      isPatientInfoLoading,
      isUserAddressLoading,
      arrPatientInfo,
      arrUserAddress,
      selectedAddress,
      selectedPatient,
      selectedPhysicans,
      arrGuarantorRefererInfo,
      arrGuarntorRefererDetails,
      arrPhysicansList,
      arrPhysicansDetails,
      guarantorPackageCoverage,
      coveragePercent,
    },
    bookingDetailState: {
      isBookingInProgress,
    },
    labTestSummaryState: {
      cartCount,
      cartArray,
      cartAmount,
      bookingDate,
      bookingTime,
      bookingType,
    },
    deviceState: { isNetworkConnectivityAvailable },
    configState: { distance, branchLatitude, branchLongitude, patientLimit },
  } = state;
  return {
    isNetworkConnectivityAvailable,
    isPatientInfoLoading,
    isUserAddressLoading,
    arrPatientInfo,
    arrUserAddress,
    selectedAddress,
    selectedPatient,
    selectedPhysicans,
    cartCount,
    cartArray,
    cartAmount,
    bookingDate,
    bookingTime,
    bookingType,
    distance,
    branchLatitude,
    branchLongitude,
    patientLimit,
    arrGuarantorRefererInfo,
    arrGuarntorRefererDetails,
    arrPhysicansList,
    arrPhysicansDetails,
    guarantorPackageCoverage,
    coveragePercent,
    isBookingInProgress,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      getPatientList,
      getUserAddress,
      setSelectedUserAddress,
      setSelectedPatient,
      setLoginMobileNumber,
      setLoginFirmNumber,
      getGuarntorDetails,
      getGuarntorRefererDetails,
      setSelectedGuraantorRefList,
      getPhysicans,
      getPhysicansDetails,
      setSelectedPhysicansRefList,
      setSelectedPhysicans,
      setSelectedGuraantorDetailList,
      setREFCode,
      setCoveragePercent,
      setSelectedPackages,
      setDoctorCode,
      startBookingProgress,
      endBookingProgress,
    },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(PatientInfo);

const styles = StyleSheet.create({
  mainView: {
    flex: 1,
  },
  titleView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
  },
  patientView: {
    flexDirection: 'row',
    marginTop: 10,
    justifyContent: 'center',
  },
  userAddressMain: {},
  physicansView: {
    flexDirection: 'row',
    alignItems: 'center',
    // borderColor: 'gray',
    borderBottomColor: 'gray',
    borderBottomWidth: 1,
    // borderWidth: 0.5,
    borderRadius: 20,
    // width: '100%',
    padding: 10,
    // marginHorizontal: 10,
    // backgroundColor: 'white',
  },
  guarntorListView: {
    flexDirection: 'row',
    alignItems: 'center',
    // borderColor: 'gray',
    borderBottomColor: 'gray',
    borderBottomWidth: 1,
    // borderWidth: 0.5,
    borderRadius: 20,
    // width: '100%',
    padding: 10,
    // marginHorizontal: 10,
    // backgroundColor: 'white',
  },
  subContainerView: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: 'gray',
    borderWidth: 0.5,
    borderRadius: 20,
    width: '90%',
    paddingHorizontal: 10,
    marginHorizontal: 10,
    backgroundColor: 'white',
  },
  avatar: {
    marginVertical: 5,
    marginHorizontal: 10,
    resizeMode: 'contain',
    width: 35,
    height: 35,
    borderRadius: 35 / 2,
    alignSelf: 'center',
    // alignItems: 'center',
  },

  bottomButtonsView: {
    marginVertical: 10,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    padding: 20,
    backgroundColor: 'white',
  },
  patientNameText: {
    flex: 1,
    marginTop: 20,
    paddingHorizontal: 10,
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.BLACK_COLOR,
    fontWeight: 'normal',
  },
  errorText: {
    flex: 1,
    marginTop: 20,
    paddingHorizontal: 10,
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.RED_COLOR,
    fontWeight: 'normal',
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
  guarantorView: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  inputNumberStyle: {
    marginTop: 10,
    paddingVertical: 15,
    backgroundColor: Constants.COLOR.WHITE_COLOR,
    paddingHorizontal: 15,
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.BLACK_COLOR,
    flex: 2,
  },
  readyOnlyInputStyle: {
    marginTop: 10,
    paddingVertical: 15,
    // borderRadius: 25,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
    backgroundColor: Constants.COLOR.WHITE_COLOR,
    paddingHorizontal: 15,
    borderRightWidth: 1,
    borderRightColor: '#cccccc',
    // backgroundColor: '#dddddd',
    fontSize: Constants.FONT_SIZE.SM,
    color: Constants.COLOR.BLACK_COLOR,
    flex: 2,
  },
  clearButtonStyle: {
    marginTop: 10,
    // paddingVertical: 15,
    backgroundColor: Constants.COLOR.WHITE_COLOR,
    // paddingHorizontal: 15,
    padding: 20,
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.BLACK_COLOR,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    // flex: 1,
  },

  container: {
    backgroundColor: 'white',
    padding: 16,
  },
  dropdown: {
    height: 55,
    borderColor: 'white',
    borderWidth: 0.5,
    borderRadius: 16,
    paddingHorizontal: 8,
    backgroundColor: 'white',
    marginTop: 15,
  },
  icon: {
    marginRight: 5,
  },
  label: {
    position: 'absolute',
    backgroundColor: 'white',
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: 14,
  },
  placeholderStyle: {
    fontSize: 16,
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  iconStyle: {
    width: 20,
    height: 20,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
  },
  dropdownItem: {
    padding: 0,
    margin: -10,
  }
});
