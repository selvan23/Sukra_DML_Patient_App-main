/*************************************************
 * SukraasLIS
 * @exports
 * @class AddUsersScreen.js
 * @extends Component
 * Created by Monisha on 29/05/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, { Component } from 'react';
import {
  Text,
  View,
  // StyleSheet,
  Dimensions,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  Modal,
  FlatList,
  Pressable,
} from 'react-native';
import Constants from '../util/Constants';
import Utility from '../util/Utility';
// import { Actions } from 'react-native-router-flux';
// import {Dropdown} from 'react-native-material-dropdown-v2';
// import DatePicker from 'react-native-datepicker';
// import DatePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import DatePicker from 'react-native-date-picker';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { connect } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import LoadingScreen from './common/LoadingScreen';
import {
  invokeGetGender,
  invokeGetRelationShip,
  invokeAddPatient,
  invokeUpdatePatient,
  invokeGetTitle,
  invokeGetPatientList,
  invokeGetPatientNonLinked,
  invokeSendOtpPatientLink,
  invokeVerifyOtpPatientLink,
} from '../actions/AddPatientAction';
import { getGuarntorDetails, getGuarntorRefererDetails, setSelectedUserGuraantorRefList } from '../actions/PatientInfoAction';
import PropTypes from 'prop-types';
import { bindActionCreators } from 'redux';
import store from '../store';
import moment from 'moment';
// import { Dropdown } from 'react-native-material-dropdown-v2';
import { Dropdown } from 'react-native-element-dropdown';
import Icon from 'react-native-vector-icons/FontAwesome';
import { addUsersScreenStyles as styles } from '../styles';
import { nativationPop } from '../rootNavigation';

const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;

class AddUsersScreen extends Component {
  static propTypes = {
    genderList: PropTypes.array,
    relationList: PropTypes.array,
    linkedPatientList: PropTypes.array,
    invokeGetGender: PropTypes.func,
    invokeGetTitle: PropTypes.func,
    invokeAddPatient: PropTypes.func,
    invokeUpdatePatient: PropTypes.func,
    invokeGetRelationShip: PropTypes.func,
    invokeGetPatientList: PropTypes.func,
    invokeGetPatientNonLinked: PropTypes.func,
    invokeSendOtpPatientLink: PropTypes.func,
    invokeVerifyOtpPatientLink: PropTypes.func,

    title: PropTypes.object,
    rowData: PropTypes.object,
    isSubmitPatientLoading: PropTypes.bool,
    userArrGuarantorRefererInfo: PropTypes.array,
    userArrGuarntorRefererDetails: PropTypes.array,
    setSelectedUserGuraantorRefList: PropTypes.array,
  };

  constructor(props) {
    super(props);
    const currentDate = new Date();
    const date = currentDate.getDate() >= 10 ? currentDate.getDate(): `0${currentDate.getDate()}`;
    const month = currentDate.getMonth() >= 9 ? currentDate.getMonth() + 1 : `0${currentDate.getMonth() + 1}`;
    const formattedDate = `${date}/${month}/${currentDate.getFullYear()}`;
    console.log("add user screen props:", props);
    let isFromAdd = true;
    if (this.props?.isFromAdd) {
      isFromAdd = this.props?.isFromAdd;
    } else if (this.props?.route?.params) {
      isFromAdd = this.props?.route?.params?.isFromAdd || false;
    }
    if (isFromAdd) {
      this.state = {
        isFromAdd,
        phoneNumber: '',
        title: 'Add Member',
        // name: '',
        firstName: '',
        lastName: '',
        surName: '',
        nationalIdCard: '',
        passportNumber: '',
        medicalAIDName: null,
        refType: "",
        refCode: "",
        medicalAIDNumber: null,
        dob: formattedDate,
        gender: '',
        relation: '',
        userPhoneNumber: '',
        gender_code: '',
        relationship_code: '',
        relation_sex_code: '',
        closeUserBtnDisabled: false,
        patientTitle: '',
        titleCode: '',
        isShowPopup: false,
        selectedItemIndex: -1,
        selectedPatientCode: '',
        isDisableMobileNumber: true,
        userOTP: '',
        otpText: 'Send OTP',
        isOtpVerified: false,
        isSearchDone: false,
        validationFields: {
          medicalAIDName: false,
        },
        isDatePickerOpen: false,
      };
    } else {
      let rowData = {};
      if (this.props.rowData) {
        rowData = this.props.rowData;
      } else if (this.props.route.params) {
        rowData = this.props.route.params.rowData || {};
      }
      this.state = {
        Pt_Code: rowData.Pt_Code,
        phoneNumber: '',
        title: 'Edit Member',
        name: rowData.Pt_Name,
        firstName: rowData.Pt_First_Name,
        lastName: rowData.Pt_Middle_Name,
        surName: rowData.Pt_Sur_Name,
        nationalIdCard: rowData.Pt_NationalId,
        passportNumber: rowData.Passport_No,
        refType: rowData.Ref_Type,
        refCode: rowData.Ref_Code,
        medicalAIDName: rowData.MedicalAid_Name,
        medicalAIDNumber: rowData.MedicalAid_No,
        dob: moment(rowData.Pt_Dob, 'YYYY/MM/DD').format(
          'DD/MM/YYYY',
        ),
        gender: rowData.Pt_Gender,
        relation: rowData.RelationShip_Name,
        userPhoneNumber: rowData.Pt_Mobile_No,
        gender_code: rowData.gender_code,
        relationship_code: rowData.RelationShip_Code,
        relation_sex_code: rowData.relation_sex_code,
        closeUserBtnDisabled: false,
        patientTitle: rowData.Pt_Title_Desc,
        titleCode: rowData.Pt_Title_Code,
        isDisableMobileNumber: true,
        userOTP: '',
        isOtpVerified: false,
        validationFields: {
          medicalAIDName: false,
        },
        isSearchDone: true,
      };
    }
  }
  internetAlert(Message) {
    Alert.alert(
      Constants.ALERT.TITLE.FAILED,
      Message,
      [
        {
          text: Constants.ALERT.BTN.OK,
          onPress: () => {
            this._closeClick();
          },
        },
      ],
      { cancelable: false },
    );
  }

  componentDidMount() {
    // Clear any previous guarantor ref list data
    this.props.setSelectedUserGuraantorRefList("");
    
    if (store.getState().deviceState.isNetworkConnectivityAvailable) {
      AsyncStorage.getItem(Constants.ASYNC.ASYNC_PHONE_NUMBER)
        .then(value => {
          this.setState({ phoneNumber: value });
        })
      this.props.invokeGetGender();
      this.props.invokeGetRelationShip();
      this.props.invokeGetTitle();
    } else {
      this.internetAlert(Constants.VALIDATION_MSG.NO_INTERNET);
    }
  }

  // Helper method to clear guarantor ref list when medical aid is cleared
  _clearGuarantorRefList = () => {
    this.props.setSelectedUserGuraantorRefList("");
  };

  componentDidUpdate(prevProps) {
    console.log("did update");
    // const { userArrGuarntorRefererDetails } = this.props;
    // if (prevProps.userArrGuarntorRefererDetails !== userArrGuarntorRefererDetails) {
    //   if (userArrGuarntorRefererDetails?.length > 0) {
    //     console.log("changes", userArrGuarntorRefererDetails);
    //     let Def_Medicalaid_No = userArrGuarntorRefererDetails[0].Def_Medicalaid_No;
    //     this.setState({
    //       medicalAIDNumber: Def_Medicalaid_No
    //     })
    //   }
    // }
  }

  _closeClick = () => {
    // Actions.pop();
    nativationPop();
  };

  _validateInputs() {
    if (this.state.userPhoneNumber.toString().trim()?.length < 5) {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_MOBILE_NO,
      );
    } else if (this.state.patientTitle.trim() === '') {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_TITLE,
      );
    } else if (this.state.firstName.trim() === '') {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_FIRSTNAME,
      );
    }
    // else if (this.state.lastName.trim() === '') {
    //   Utility.showAlert(
    //     Constants.ALERT.TITLE.ERROR,
    //     Constants.VALIDATION_MSG.NO_MIDDLENAME,
    //   );
    // }
    else if (this.state.surName.trim() === '') {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_LASTNAME,
      );
    }
    // else if (this.state.nationalIdCard.trim() === '') {
    //   Utility.showAlert(
    //     Constants.ALERT.TITLE.ERROR,
    //     Constants.VALIDATION_MSG.NO_NATIONAL_ID,
    //   );
    // } else if (this.state.passportNumber.trim().length < 6) {
    //   Utility.showAlert(
    //     Constants.ALERT.TITLE.ERROR,
    //     Constants.VALIDATION_MSG.NO_PASSPORT_NUMBER,
    //   );
    // }
    else if (
      this.state.medicalAIDName !== null
      && this.state.medicalAIDName?.length 
      && (
        this.state.refCode === ''
        || this.state.refType === ''
      )
    ) {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_MEDICAL_AID_NAME,
      );
    }
    // else if (
    //   // this.state.medicalAIDName === null
    //   // || this.state.medicalAIDName.trim() === ''
    //   this.state.validationFields.medicalAIDName
    //   && (
    //     this.state.medicalAIDNumber === null
    //     || this.state.medicalAIDNumber.trim() === ''
    //   )
    // ) {
    //   Utility.showAlert(
    //     Constants.ALERT.TITLE.ERROR,
    //     Constants.VALIDATION_MSG.NO_MEDICAL_AID_NUMBER,
    //   );
    // }
    // else if (
    //   this.state.medicalAIDNumber === null
    //   || this.state.medicalAIDNumber.trim() === ''
    // ) {
    //   Utility.showAlert(
    //     Constants.ALERT.TITLE.ERROR,
    //     Constants.VALIDATION_MSG.NO_MEDICAL_AID_NUMBER,
    //   );
    // }
    else if (this.state.dob.trim() === '') {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_DOB,
      );
    } else if (this.state.gender.trim() === '') {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_GENDER,
      );
    } else if (this.state.relationship_code.trim() === '') {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_RELATION,
      );
    }
    else if (!this.state.isDisableMobileNumber && !this.state.isOtpVerified) {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.OTP_VERIFY_CHECK,
      );
    }
    else {
      this._submitClick();
    }
  }

  _submitClick = () => {
    // console.log('submit clicked');
    let isFromAdd = true;
    if (this.props.isFromAdd) {
      isFromAdd = this.props.isFromAdd;
    } else if (this.props.route.params) {
      isFromAdd = this.props.route.params.isFromAdd || false;
    }
    isFromAdd === true ? this._callAdd() : this._callUpdate();
  };

  _callAdd = () => {
    let date = moment(this.state.dob, 'DD/MM/YYYY').format('YYYY/MM/DD');
    if (date === 'Invalid date') {
      date = '';
    }
    this.props.invokeAddPatient(
      this.state.phoneNumber,
      this.state.firstName,
      this.state.lastName,
      this.state.surName,
      date,
      this.state.gender,
      this.state.userPhoneNumber,
      this.state.relationship_code,
      this.state.titleCode,
      this.state.selectedPatientCode,
      this.state.medicalAIDName,
      this.state.refType,
      this.state.refCode,
      this.state.medicalAIDNumber,
      this.state.passportNumber,
      this.state.nationalIdCard
    );
  };

  _callUpdate = () => {
    let date = moment(this.state.dob, 'DD/MM/YYYY').format('YYYY/MM/DD');
    if (date === 'Invalid date') {
      date = '';
    }
    this.props.invokeUpdatePatient(
      this.state.Pt_Code,
      this.state.phoneNumber,
      this.state.firstName,
      this.state.lastName,
      this.state.surName,
      date,
      this.state.gender,
      this.state.userPhoneNumber,
      this.state.relationship_code,
      this.state.titleCode,
      this.state.medicalAIDName,
      this.state.refType,
      this.state.refCode,
      this.state.medicalAIDNumber,
      this.state.passportNumber,
      this.state.nationalIdCard
    );
  };

  _renderRefererListContents = () => {
    // console.log("_renderRefererListContents");
    // console.log(this.props.userArrGuarantorRefererInfo);
    if (
      this.props.userArrGuarantorRefererInfo != null &&
      this.props.userArrGuarantorRefererInfo?.length > 0 && this.state.medicalAIDName?.length > 0
    ) {
      // console.log("props data:", this.props.userArrGuarantorRefererInfo);
      return (
        <FlatList
          data={this.props.userArrGuarantorRefererInfo}
          keyboardShouldPersistTaps={'handled'}
          style={{
            // height: 250,
            // width: "100%",
            backgroundColor: 'white',
            borderBottomColor: 'gray',
            margin: 10,
            // paddingBottom: 10,
            // flexGrow: 0
          }}
          // extraData={this.state.selectedItem}
          renderItem={this.refererInfoList}
          ItemSeparatorComponent={this.renderSeparator}
        />
      );
    } else {
      return null; // Don't call Redux action during render
    }
  }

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

  refererInfoList = ({ item }) => {

    return <TouchableOpacity
      onPress={() => {
        console.log("Referer Info");
        console.log(item);
        // this.refererDetailList(item);
        // this.setState({
        //   guarantorMedicalDetailView: true,
        //   selectedGuarantorPackage: null,
        //   guarantorPackageList: [],
        //   guarantorPackageCoverage: 0,
        //   guarantorMedicalAidSearch: null
        // });
        // this.props.setREFCode(item.Ref_Code);
        this.props.setSelectedUserGuraantorRefList("");
        this.setState({
          refCode: item.Ref_Code,
          refType: item.Ref_Type,
          medicalAIDName: item.Name,
          validationFields: {
            medicalAIDName: true,
          }
        });
        this.props.getGuarntorRefererDetails(item.Ref_Code, "AddUserScreen");
        console.log("###userArrGuarntorRefererDetails:###", this.props.userArrGuarntorRefererDetails);
        this.medicalAIDNumber.focus();
      }}>
      <View style={[styles.searchListView]}>
        <Text style={{ textAlign: 'center', marginRight: 5 }}>
          {item.Name}
        </Text>
        {/* <Text style={{ textAlign: 'center', marginRight: 5 }}>
          {item.Ref_Code}
        </Text> */}
      </View>
    </TouchableOpacity>
  }

  _renderRefererDetailContents = () => {
    // if (this.props.isUserAddressLoading) {
    //   return <LoadingScreen />;
    // } else {
    if (
      this.props.userArrGuarntorRefererDetails != null &&
      this.props.userArrGuarntorRefererDetails?.length > 0
    ) {
      console.log("props data userArrGuarntorRefererDetails:", this.props.userArrGuarntorRefererDetails);
      let Def_Medicalaid_No = this.props.userArrGuarntorRefererDetails[0].Def_Medicalaid_No;
      // this.setState({ medicalAIDNumber: Def_Medicalaid_No });
    }
  }

  _openDateTimePicker = () => {
    // if (Platform.OS === 'android') {
    //   let date = new Date();
    //   if (this.state.dob !== '' && this.state.dob !== 'Invalid Date') {
    //     date = moment(this.state.dob, ['DD/MM/YYYY']).format('YYYY-MM-DD')
    //   }
    //   const datePickerOptions = {
    //     mode: 'date',
    //     value: new Date(date),
    //     onChange: (e, d) => {
    //       const {
    //         type
    //       } = e;
  
    //       if (type === 'set') {
    //         const ndate = moment(d).format('DD/MM/YYYY'); 
    //         this.setState({
    //           dob: ndate,
    //         });
    //       }
    //     }
    //   };
    
    //   DateTimePickerAndroid.open(datePickerOptions);
    // } else if (Platform.OS === 'ios') {
    // }
    this.setState({
      isDatePickerOpen: true,
    });
  };

  _renderContentView() {
    const currentDate = new Date();
    const date = currentDate.getDate() >= 10 ? currentDate.getDate() : `0${currentDate.getDate()}`;
    const month = currentDate.getMonth() >= 9 ? currentDate.getMonth() + 1 : `0${currentDate.getMonth() + 1}`;
    const formattedDate = `${date}/${month}/${currentDate.getFullYear()}`;

    return (
      <View style={{ paddingHorizontal: 20, paddingVertical: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            maxLength={15}
            style={[
              styles.inputNumberStyle,
              this.state.isFromAdd
                ? {
                  borderBottomLeftRadius: 16,
                  borderTopLeftRadius: 16,
                }
                : { borderRadius: 16 },
            ]}
            placeholder={'Phone Number'}
            editable={this.state.isDisableMobileNumber}
            value={this.state.userPhoneNumber ? String(this.state.userPhoneNumber) : ''}
            keyboardType="number-pad"
            onChangeText={userPhoneNumber => {
              this.setState({
                userPhoneNumber: userPhoneNumber ? userPhoneNumber.replace(/[^0-9]/g, '') : '',
              });
            }}
            blurOnSubmit={false}
            onSubmitEditing={() => {
              if (this.state.isDisableMobileNumber) {
                if (this.state.userPhoneNumber !== '') {
                  this._onPhoneNumberSubmit();
                } else {
                  Utility.showAlert(
                    Constants.ALERT.TITLE.ERROR,
                    Constants.VALIDATION_MSG.NO_MOBILE_NO,
                  );
                }
              } else {
                this._setEmptyInput();
              }
            }}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            autoCapitalize={'none'}
            returnKeyType={'next'}
          />
          {this.state.isFromAdd ? (
            <TouchableOpacity
              style={{
                flex: 0.5,
                backgroundColor: Constants.COLOR.WHITE_COLOR,
                paddingVertical: Platform.OS === 'android' ? 26 : 22,
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 16,
                borderBottomEndRadius: 16,
                borderTopRightRadius: 16,
              }}
              onPress={() => {
                if (this.state.isDisableMobileNumber) {
                  if (this.state.userPhoneNumber !== '') {
                    this._onPhoneNumberSubmit();
                  } else {
                    Utility.showAlert(
                      Constants.ALERT.TITLE.ERROR,
                      Constants.VALIDATION_MSG.NO_MOBILE_NO,
                    );
                  }
                } else {
                  this._setEmptyInput();
                }
              }}>
              {this.state.isDisableMobileNumber ? (
                <Image
                  style={[styles.linkImageStyle]}
                  source={require('../images/search.png')}
                  resizeMode="contain"
                />
              ) : (
                <Image
                  style={[
                    styles.linkImageStyle,
                    Platform.OS === 'ios' ? {
                      transform: [{
                        scale: 0.75
                      }]
                    } : {}
                  ]}
                  source={require('../images/black_cross.png')}
                  resizeMode="contain"
                />
              )}
            </TouchableOpacity>
          ) : null}
        </View>
        <View>
          {/* <Dropdown
            // disabled={this.state.isFromAdd ? false : true}
            containerStyle={{
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              borderRadius: 25,
              marginTop: 25,
            }}
            lineWidth={0}
            value={this.state.patientTitle}
            inputContainerStyle={{
              paddingVertical: 15,
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              borderRadius: 25,
              paddingHorizontal: 15,
              marginTop: 10,
            }}
            placeholder="Title"
            dropdownPosition={-4.6}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            data={this.props.titleList}
            fontSize={Constants.FONT_SIZE.L}
            valueExtractor={({Title_Desc}) => Title_Desc}
            dropdownOffset={{top: 0, left: 0}}
            pickerStyle={{
              position: 'absolute',
              borderRadius: 10,
              width: deviceWidth - 40,
              left: 20,
            }}
            selectedItemColor={
              this.state.gender == ''
                ? Constants.COLOR.FONT_HINT
                : Constants.COLOR.THEME_COLOR
            }
            onChangeText={(Title_Desc, index, data) => [
              this.setState({patientTitle: Title_Desc}),
              this.setState({titleCode: data[index].Title_Code}),
            ]}
          /> */}

          <Dropdown
            // containerStyle={{
            //   backgroundColor: Constants.COLOR.WHITE_COLOR,
            //   borderRadius: 25,
            //   marginTop: 25,
            // }}
            ref={input => (this.patientTitle = input)}
            label='Title'
            style={styles.dropdown}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            itemTextStyle={styles.dropdownItem}
            maxHeight={300}
            data={this.props.titleList}
            value={this.state.patientTitle}
            labelField="Title_Desc"
            valueField="Title_Desc"
            placeholder="Title"
            
            // searchPlaceholder="Search Packages..."                        
            onChange={(data) => [
              console.log(data),
              this.setState({ patientTitle: data.Title_Desc }),
              this.setState({ titleCode: data.Title_Code }),
              this.firstName.focus()
            ]}
          />

          {/* <TextInput
            ref={input => (this.name = input)}
            style={{
              marginTop: 25,
              paddingVertical: 15,
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              borderRadius: 25,
              paddingHorizontal: 15,
              fontSize: Constants.FONT_SIZE.L,
              color: Constants.COLOR.BLACK_COLOR,
            }}
            placeholder={'Name'}
            value={this.state.name}
            onChangeText={name => {
              this.setState({name});
            }}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            autoCapitalize={'none'}
            returnKeyType={'next'}
          /> */}
          <TextInput
            ref={input => (this.firstName = input)}
            style={[
              styles.formTextInput,
              (this.state.isSearchDone) ? {} : styles.readOnlyInputStyle
            ]}
            placeholder={'First Name'}
            value={this.state.firstName ? String(this.state.firstName) : ''}
            onChangeText={firstName => {
              this.setState({ firstName: firstName ? String(firstName) : '' });
            }}
            editable={this.state.isSearchDone}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            blurOnSubmit={false}
            onSubmitEditing={() => {
              this.lastName.focus();
            }}
            autoCapitalize={'none'}
            returnKeyType={'next'}
          />
          <TextInput
            ref={input => (this.lastName = input)}
            style={[
              styles.formTextInput,
              (this.state.isSearchDone) ? {} : styles.readOnlyInputStyle
            ]}
            placeholder={'Middle Name'}
            editable={this.state.isSearchDone}
            value={this.state.lastName ? String(this.state.lastName) : ''}
            onChangeText={lastName => {
              this.setState({ lastName: lastName ? String(lastName) : '' });
            }}
            blurOnSubmit={false}
            onSubmitEditing={() => {
              this.surName.focus();
            }}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            autoCapitalize={'none'}
            returnKeyType={'next'}
          />
          <TextInput
            ref={input => (this.surName = input)}
            style={[
              styles.formTextInput,
              (this.state.isSearchDone) ? {} : styles.readOnlyInputStyle
            ]}
            editable={this.state.isSearchDone}
            placeholder={'Sur Name'}
            value={this.state.surName ? String(this.state.surName) : ''}
            onChangeText={surName => {
              this.setState({ surName: surName ? String(surName) : '' });
            }}
            blurOnSubmit={false}
            onSubmitEditing={() => {
              this.nationalIdCard.focus();
            }}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            autoCapitalize={'none'}
            returnKeyType={'next'}
          />
          <TextInput
            ref={input => (this.nationalIdCard = input)}
            style={[
              styles.formTextInput,
              (this.state.isSearchDone) ? {} : styles.readOnlyInputStyle
            ]}
            placeholder={'National ID Card'}
            editable={this.state.isSearchDone}
            value={this.state.nationalIdCard ? String(this.state.nationalIdCard) : ''}
            onChangeText={nationalIdCard => {
              this.setState({ nationalIdCard: nationalIdCard ? String(nationalIdCard) : '' });
            }}
            blurOnSubmit={false}
            onSubmitEditing={() => {
              this.passportNumber.focus();
            }}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            autoCapitalize={'none'}
            returnKeyType={'next'}
          />
          <TextInput
            ref={input => (this.passportNumber = input)}
            style={[
              styles.formTextInput,
              (this.state.isSearchDone) ? {} : styles.readOnlyInputStyle
            ]}
            placeholder={'Passport Number'}
            editable={this.state.isSearchDone}
            value={this.state.passportNumber ? String(this.state.passportNumber) : ''}
            onChangeText={passportNumber => {
              this.setState({ passportNumber: passportNumber ? String(passportNumber) : '' });
            }}
            blurOnSubmit={false}
            onSubmitEditing={() => {
              // if (this.state.refCode === "" && this.state.refType === "") {
              if (this.state.isSearchDone) {
                this.medicalAIDName.focus();
              }
            }}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            autoCapitalize={'none'}
            returnKeyType={'next'}
          />
          {/* {
            // this.state.medicalAIDName === null ?
            // && this.state.medicalAIDName === null 
            this.state.refCode === "" && this.state.refType === "" ?
              <View>
                <TextInput
                  ref={input => (this.medicalAIDName = input)}
                  style={[
                    styles.formTextInput,
                    (this.state.isSearchDone) ? {} : styles.readOnlyInputStyle
                  ]}
                  placeholder={'Medical AID Name'}
                  editable={this.state.isSearchDone}
                  value={this.state.medicalAIDName ? String(this.state.medicalAIDName) : ''}
                  onChangeText={medicalAIDName => {
                    console.log("medicalAIDName:", medicalAIDName);
                    // console.log("userG:", this.props.userArrGuarantorRefererInfo);
                    this.setState({ medicalAIDName: medicalAIDName ? String(medicalAIDName) : '' });
                    if (medicalAIDName?.length >= 2) {
                      this.props.getGuarntorDetails(medicalAIDName, 'G', "AddUserScreen");
                    }

                  }}
                  blurOnSubmit={false}
                  onSubmitEditing={() => {
                    this.medicalAIDNumber.focus();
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
                borderRadius: 16,
                overflow: 'hidden',
                marginTop: 16,
              }}>
                <TextInput
                  // maxLength={30}
                  // numberOfLines={1}
                  // ellipsizeMode="tail"
                  selection={{ start: 0 }}
                  // style={{
                  //   marginTop: 25,
                  //   paddingVertical: 15,
                  //   backgroundColor: Constants.COLOR.WHITE_COLOR,
                  //   // borderRadius: 25,
                  //   paddingHorizontal: 15,
                  //   fontSize: Constants.FONT_SIZE.M,
                  //   color: Constants.COLOR.BLACK_COLOR,
                  //   borderTopLeftRadius: 25,
                  //   borderBottomLeftRadius: 25,
                  //   borderRightWidth: 1,
                  //   borderRightColor: '#cccccc',
                  //   flex: 2,
                  // }}
                  style={[
                    styles.readyOnlyInputStyle,
                    { marginTop: 0 }
                  ]}
                  editable={false}
                  selectTextOnFocus={false}
                  value={this.state.medicalAIDName ? String(this.state.medicalAIDName) : ''}
                  placeholder="Selected Value"
                />
                <Icon
                  style={[
                    styles.clearButtonStyle,
                    { marginTop: 0 },
                    Platform.OS === 'ios'
                    ? {
                      padding: 16,
                      overflow: 'hidden',
                      borderRadius: 16,
                    }
                    : {}
                  ]}
                  size={30}
                  name='close'
                  type='font-awesome'
                  color='#000'
                  onPress={() =>
                    this.setState({
                      medicalAIDName: null,
                      medicalAIDNumber: null,
                      refCode: "",
                      refType: "",
                      // medicalAIDNumber: null
                    }, () => {
                      this.medicalAIDName.focus();
                    })
                  } />

              </View>
          } */}
          <View
            style={[{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: 'white',
              borderRadius: 16,
              overflow: 'hidden',
              marginTop: 16,
              padding: 0,
              borderWidth: 0,
            },
            // (this.state.refCode === "" && this.state.refType === "")
            (this.state.isSearchDone)
              ? {
                backgroundColor: 'white',
                borderColor: 'white',
              }
              : {
                backgroundColor: '#22222212',
                borderRightColor: '#cccccc',
                borderRightWidth: 1
              }
          ]}
          >
            <TextInput
              ref={(input) => this.medicalAIDName = input}
              style={[
                styles.formTextInput,
                // (this.state.refCode === "" && this.state.refType === "")
                (this.state.isSearchDone)
                  ? {
                    backgroundColor: 'white'
                  }
                  : styles.readOnlyInputStyle,
                {
                  marginTop: 0,
                  borderRadius: 0,
                  borderWidth: 0,
                  flex: 1,
                },
              ]}
              placeholder={'Medical AID Name'}
              editable={
                // (this.state.refCode === "" && this.state.refType === "")
                (this.state.isSearchDone)
              }
              value={
                this.state.medicalAIDName
              }
              onChangeText={(medicalAIDName) => {
                this.setState({
                  medicalAIDName,
                });
                if (medicalAIDName?.length >= 2) {
                  this.props.getGuarntorDetails(medicalAIDName, 'G', 'AddUserScreen');
                }
              }}
              blurOnSubmit={false}
              onSubmitEditing={() => {
                this.medicalAIDNumber.focus();
              }}
              placeholderTextColor={Constants.COLOR.FONT_HINT}
              autoCapitalize={'none'}
              returnKeyType={'next'}
            />
            {
              // Show close icon only when field is editable and has text
              (this.state.isSearchDone && this.state.medicalAIDName && this.state.medicalAIDName.length > 0)
                ? <>
                  <Icon
                    style={[
                      styles.clearButtonStyle,
                      Platform.OS === 'ios'
                      ? {
                        padding: 14,
                        overflow: 'hidden',
                      }
                      : {},
                      {
                        backgroundColor: 'white'
                      },
                      { marginTop: 0, borderWidth: 0 },
                    ]}
                    size={30}
                    name='close'
                    type='font-awesome'
                    color='#000'
                    onPress={() => {
                      this.setState({
                        medicalAIDName: null,
                        medicalAIDNumber: null,
                        refCode: '',
                        refType: '',
                        validationFields: {
                          medicalAIDName: false,
                        }
                      }, () => {
                        this._clearGuarantorRefList(); // Clear guarantor list after state update
                        this.medicalAIDName.focus();
                      });
                    }}
                  />
                </>
                : <></>
            }
          </View>
          <View
            style={{ flexDirection: 'row', marginVertical: 0, marginRight: 10 }}>
            {
              this._renderRefererListContents()
            }
          </View>
          <View>
            {
              this._renderRefererDetailContents()
            }
          </View>
          <TextInput
            ref={input => (this.medicalAIDNumber = input)}
            style={[
              styles.formTextInput,
              (this.state.refCode !== '' && this.state.refType !== '') ? {} : styles.readOnlyInputStyle
            ]}
            editable={this.state.medicalAIDName !== '' && this.state.medicalAIDName !== null}
            placeholder={'Medical AID Number'}
            value={this.state.medicalAIDNumber ? String(this.state.medicalAIDNumber) : ''}
            onChangeText={medicalAIDNumber => {
              this.setState({ medicalAIDNumber: medicalAIDNumber ? String(medicalAIDNumber) : '' });
            }}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            autoCapitalize={'none'}
            returnKeyType={'next'}
          />
          {/* {
            Platform.OS === 'android'
            && <> */}
            <View>
              <Pressable
                // style={{
                //   // backgroundColor: 'green'
                // }}
                onPress={() => {
                  // console.log('press ');
                  if (Platform.OS === 'android') {
                    this._openDateTimePicker();
                  }
                }}
              >
                <TextInput
                  // style={{
                  //   paddingVertical: 5,
                  //   backgroundColor: Constants.COLOR.WHITE_COLOR,
                  //   borderRadius: 16,
                  //   marginTop: 16,
                  //   width: deviceWidth - 40,
                  // }}
                  style={[
                    styles.formTextInput,
                  ]}
                  onPressOut={() => {
                    if (Platform.OS === 'ios') {
                      this._openDateTimePicker();
                    }
                  }}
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
                  
                />
              </Pressable>
            </View>
            {/* </>
          } */}
            <DatePicker
              modal
              theme='light'
              open={this.state.isDatePickerOpen}
              date={
                (this.state.dob !== '' && this.state.dob !== 'Invalid date')
                ? new Date(moment(this.state.dob, ['DD/MM/YYYY']).format('YYYY-MM-DD'))
                : new Date()
              }
              mode={'date'}
              onConfirm={(date) => {
                const dt = moment(date).format('DD/MM/YYYY');
                this.setState({
                  isDatePickerOpen: false,
                  dob: dt,
                });
              }}
              onCancel={() => {
                this.setState({
                  isDatePickerOpen: false,
                })
              }}
            />

          {/* {
            (() => {
              const d = moment(this.state.dob, ['DD/MM/YYYY']).format('YYYY-MM-DD');
              const datt = moment(this.state.dob, [
                'DD/MM/YYYY'
              ]).format('YYYY-MM-DD');
              console.log('dob >><<', this.state.dob, d, new Date(d), '--:--', datt, new Date(datt))
              const ca = new Date('2020-04-03').toDateString();
              console.log('datt <<>>', ca)
            })()
          } */}
          {/* {
              Platform.OS === 'ios'
              && <>
              <View>
                <DatePicker
                  style={{
                    paddingVertical: 5,
                    backgroundColor: Constants.COLOR.WHITE_COLOR,
                    borderRadius: 16,
                    marginTop: 16,
                    // width: deviceWidth - 40,
                    // flex: 1,
                    // width: '100%',
                    height: 50
                  }}
                  accentColor={Constants.COLOR.THEME_COLOR}
                  // date={this.state.dob}
                  // value={
                  //   // this.state.dob !== 'Invalid date' && this.state.dob !== ''
                  //   //   ? new Date(moment(this.state.dob, ['DD/MM/YYYY']).format('YYYY-MM-DD'))
                  //   //   : new Date()
                  //     new Date()
                  // }
                  value={new Date()}
                  mode={'date'}
                  placeholderText={'Select DOB'}
                  dateFormat={'DD/MM/YYYY'}
                  // onChange={(e, date) => {
                  //   if (e.type === 'set') {
                  //     const ndate = moment(date).format('DD/MM/YYYY');
                  //     this.setState({
                  //       dob: ndate,
                  //     });
                  //   }
                  // }}
                  maximumDate={new Date()}
                  placeholder={'Enter the Date of Birth'}
                  placeholderTextColor={Constants.COLOR.FONT_HINT}
                  format={'DD/MM/YYYY'}
                  confirmBtnText={'Done'}
                  cancelBtnText={'Cancel'}
                  onDateChange={dob => {
                    this.setState({dob});
                  }}
                  display={'spinner'}
                />
              </View>
              </>
            } */}

          {/* <DatePicker
            ref={input => (this.dob = input)}
            style={{
              paddingVertical: 5,
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              borderRadius: 16,
              marginTop: 16,
              width: deviceWidth - 40,
            }}
            date={this.state.dob !== 'Invalid date' ? this.state.dob : ''}
            mode={'date'}
            maxDate={new Date()}
            placeholder={'Select DOB'}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            format={'DD/MM/YYYY'}
            confirmBtnText={'Done'}
            cancelBtnText={'Cancel'}
            onDateChange={dob => {
              this.setState({ dob });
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
                paddingHorizontal: 12,
                alignItems: 'flex-start',
              },
              dateIcon: { width: 25, height: 25, marginTop: -2, right: 10 },
            }}
          /> */}

          <Dropdown
            // containerStyle={{
            //   backgroundColor: Constants.COLOR.WHITE_COLOR,
            //   borderRadius: 25,
            //   marginTop: 25,
            // }}
            ref={input => (this.gender = input)}
            label='Sex'
            style={styles.dropdown}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            itemTextStyle={styles.dropdownItem}
            maxHeight={300}
            data={this.props.genderList}
            value={this.state.gender}
            labelField="Gender_Desc"
            valueField="Gender_Desc"
            placeholder="Sex"
            // searchPlaceholder="Search Packages..."                        
            onChange={(data) => [
              console.log(data),
              this.setState({ gender: data.Gender_Desc }),
              this.setState({ gender_code: data.Gender_Code }),
            ]}
          />

          {/* <Dropdown
            containerStyle={{
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              borderRadius: 25,
              marginTop: 25,
            }}
            lineWidth={0}
            value={this.state.gender}
            inputContainerStyle={{
              paddingVertical: 15,
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              borderRadius: 25,
              paddingHorizontal: 15,
              marginTop: 10,
            }}
            placeholder="Sex"
            dropdownPosition={-4.6}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            data={this.props.genderList}
            fontSize={Constants.FONT_SIZE.M}
            valueExtractor={({Gender_Desc}) => Gender_Desc}
            dropdownOffset={{top: 0, left: 0}}
            pickerStyle={{
              position: 'absolute',
              borderRadius: 10,
              width: deviceWidth - 40,
              left: 20,
            }}
            selectedItemColor={
              this.state.gender == ''
                ? Constants.COLOR.FONT_HINT
                : Constants.COLOR.THEME_COLOR
            }
            onChangeText={(Gender_Desc, index, data) => [
              this.setState({gender: Gender_Desc}),
              this.setState({gender_code: data[index].Gender_Code}),
            ]}
          /> */}

          <Dropdown
            // containerStyle={{
            //   backgroundColor: Constants.COLOR.WHITE_COLOR,
            //   borderRadius: 25,
            //   marginTop: 25,
            // }}
            label='Patient Relation'
            style={styles.dropdown}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            itemTextStyle={styles.dropdownItem}
            maxHeight={300}
            data={this.props.relationList}
            value={this.state.relation}
            labelField="RelationShip_Desc"
            valueField="RelationShip_Desc"
            placeholder="Patient Relation"
            // searchPlaceholder="Search Packages..."                        
            onChange={(data) => [
              console.log(data),
              this.setState({ relation: data.RelationShip_Desc }),
              this.setState({ relationship_code: data.RelationShip_Code }),
              this.setState({ relation_sex_code: data.Sex_Code }),
            ]}
          />

          {/* <Dropdown
            icon='chevron-down'
            iconColor='#E1E1E1'
            containerStyle={{
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              borderRadius: 25,
              marginTop: 25,
            }}
            lineWidth={0}
            value={this.state.relation}
            inputContainerStyle={{
              paddingVertical: 15,
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              borderRadius: 25,
              paddingHorizontal: 15,
              marginTop: 10,
            }}
            dropdownPosition={1}
            placeholder="Patient Relation"
            pickerStyle={{
              position: 'absolute',
              borderRadius: 10,
              width: deviceWidth - 40,
              left: 20,
            }}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            data={this.props.relationList}
            fontSize={Constants.FONT_SIZE.M}
            valueExtractor={({RelationShip_Desc}) => RelationShip_Desc}
            dropdownOffset={{top: 0, left: 0}}
            rippleInsets={{top: 10, bottom: 10, right: 0, left: 0}}
            selectedItemColor={
              this.state.relation == ''
                ? Constants.COLOR.FONT_HINT
                : Constants.COLOR.THEME_COLOR
            }
            onChangeText={(RelationShip_Desc, index, data) => [
              this.setState({relation: RelationShip_Desc}),
              this.setState({relationship_code: data[index].RelationShip_Code}),
              this.setState({relation_sex_code: data[index].Sex_Code}),
            ]}
          /> */}

          {!this.state.isDisableMobileNumber ? this._renderOtpSection() : null}
          <TouchableOpacity
            style={{
              // backgroundColor: Constants.COLOR.BUTTON_BG,
              backgroundColor: Constants.COLOR.THEME_COLOR,
              borderRadius: 50,
              paddingHorizontal: 10,
              marginTop: 30,
              marginBottom: 150,
              justifyContent: 'center',
              alignItems: 'center',
              paddingVertical: 11,
            }}
            onPress={() => {
              this._validateInputs();
            }}>
            <Text
              style={{
                color: Constants.COLOR.WHITE_COLOR,
                fontSize: Constants.FONT_SIZE.L,
                fontWeight: '600',
              }}>
              {this.state.isFromAdd === true ? (
                <Text>Submit</Text>
              ) : (
                <Text>Update</Text>
              )}
            </Text>
          </TouchableOpacity>
        </View>
        {this.props.linkedPatientList?.length > 0 && this.state.isFromAdd ? (
          <Modal
            animationType="slide"
            transparent={true}
            visible={this.state.isShowPopup}>
            <View style={[styles.containerModal]}>
              <View>
                <View style={styles.subContainerModal}>
                  <TouchableOpacity
                    onPress={() => {
                      this._setEmptyInput();
                      this.setState({ isShowPopup: false });
                    }}>
                    <Image
                      style={[styles.closeImageStyle]}
                      source={require('../images/black_cross.png')}
                      resizeMode="contain"
                    />
                  </TouchableOpacity>

                  {this.props.isShowPatientListLoading ? (
                    <LoadingScreen />
                  ) : (
                    <FlatList
                      data={this.props.linkedPatientList}
                      extraData={this.state.selectedItemIndex}
                      renderItem={this.patientListItem}
                      ItemSeparatorComponent={this.renderSeparator}
                    />
                  )}
                  {this.props.isShowPatientListLoading ? null : (
                    <TouchableOpacity
                      style={{
                        paddingVertical: 15,
                        backgroundColor: 'green',
                        borderRadius: 50,
                        paddingHorizontal: 10,
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginHorizontal: 30,
                        marginVertical: 10,
                      }}
                      onPress={() => {
                        if (this.state.selectedItemIndex === -1) {
                          Utility.showAlert(
                            Constants.ALERT.TITLE.ERROR,
                            Constants.VALIDATION_MSG.NO_PATIENT,
                          );
                        } else {
                          this._getPatientLinkDetails();
                        }
                      }}>
                      <Text
                        style={{
                          color: Constants.COLOR.WHITE_COLOR,
                          fontSize: Constants.FONT_SIZE.L,
                          fontWeight: '600',
                        }}>
                        Submit
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          </Modal>
        ) : null}
      </View>
    );
  }


  _renderOtpSection = () => {
    return (
      <View style={{ marginTop: 10 }}>
        <Text
          style={{
            fontSize: Constants.FONT_SIZE.L,
            color: Constants.COLOR.FONT_HINT,
            paddingVertical: 10,
            marginLeft: 8,
          }}>
          Enter Your Verification Code
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            maxLength={15}
            style={[
              styles.otpNumberStyle,
              this.state.isFromAdd
                ? {
                  borderBottomLeftRadius: 16,
                  borderTopLeftRadius: 16,
                }
                : { borderRadius: 16 },
              {
                paddingVertical: Platform.OS === 'ios' ? 12 : 12,
              },
            ]}
            placeholder={'Code'}
            editable={!this.state.isOtpVerified}
            value={this.state.userOTP ? String(this.state.userOTP) : ''}
            keyboardType="number-pad"
            onChangeText={userOTP => {
              this.setState({
                userOTP: userOTP ? userOTP.replace(/[^0-9]/g, '') : '',
              });
            }}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            autoCapitalize={'none'}
            returnKeyType={'done'}
            onSubmitEditing={() => {
              this._onOtpVerification();
            }}
          />
          {this.state.isFromAdd ? (
            <TouchableOpacity
              disabled={this.state.isOtpVerified}
              style={{
                flex: 1.5,
                backgroundColor: Constants.COLOR.WHITE_COLOR,
                paddingVertical: Platform.OS === 'ios' ? 12 : 15,
                alignItems: 'center',
                borderBottomEndRadius: 16,
                borderTopRightRadius: 16,
                borderLeftColor: '#808080',
                borderLeftWidth: 0.5,
              }}
              onPress={() => {
                if (this.state.userOTP !== '') {
                  this._onOtpVerification();
                } else {
                  Utility.showAlert(
                    Constants.ALERT.TITLE.ERROR,
                    Constants.VALIDATION_MSG.NO_OTP,
                  );
                }
              }}>
              {this.state.isOtpVerified ? (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                  <Text
                    style={{
                      color: '#008000',
                      fontWeight: 'bold',
                      fontSize: Constants.FONT_SIZE.M,
                      paddingHorizontal: 5,
                    }}>
                    Verified
                  </Text>
                  <Image
                    style={{
                      tintColor: '#008000',
                      width: deviceHeight / 38,
                      height: deviceHeight / 38,
                      paddingHorizontal: 5,
                    }}
                    source={require('../images/roundTick.png')}
                    resizeMode="contain"
                  />
                </View>
              ) : (
                <Text
                  style={{
                    color: '#808080',
                    fontWeight: 'bold',
                    fontSize: Constants.FONT_SIZE.M,
                    // paddingVertical: Platform.OS === 'ios' ? 12 : 0,
                  }}>
                  Verify
                </Text>
              )}
            </TouchableOpacity>
          ) : null}
        </View>
        {!this.state.isOtpVerified ? (
          <TouchableOpacity
            style={styles.otpButton}
            onPress={() => {
              this._onSendOTP();
            }}>
            <Text style={styles.otpText}>{this.state.otpText}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };
  patientListItem = ({ item, index }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          this._onClickPatient(item, index);
        }}>
        <View style={{ flexDirection: 'row' }}>
          <View style={styles.patientContentView}>
            <Text style={{ padding: 2, fontSize: Constants.FONT_SIZE.M }}>
              {/* {item.Pt_First_Name + ' ' + item.Pt_Middle_Name + ' '+ item.Pt_Sur_Name + */}
              { item.Pt_Name +
                ' , ' +
                item.Pt_First_Age +
                'Y' +
                ' , ' +
                item.Pt_Gender}
            </Text>
            <Text style={{ padding: 2, fontSize: Constants.FONT_SIZE.SM }}>
            </Text>
          </View>
          <View style={styles.circleContentView}>
            {this.state.selectedItemIndex === index ? (
              <View style={styles.selectedCircleShapeView} />
            ) : (
              <View style={styles.circle} />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  _onClickPatient = (item, index) => {
    this.setState({
      selectedItemIndex: index,
      selectedPatientCode: item.Pt_Code,
    });
  };
  _getPatientLinkDetails = () => {
    this.setState(
      {
        isShowPopup: false,
        isSearchDone: true,
      },
      () => {
        this.props.invokeGetPatientNonLinked(
          this.state.phoneNumber,
          this.state.selectedPatientCode,
          (isSuccess, data) => {
            if (isSuccess) {
              const currentDate = new Date();
              const date = currentDate.getDate() >= 10 ? currentDate.getDate() : `0${currentDate.getDate()}`;
              const month = currentDate.getMonth() >= 9 ? currentDate.getMonth() + 1 : `0${currentDate.getMonth() + 1}`;
              const formattedDate = `${date}/${month}/${currentDate.getFullYear()}`;
              let dob = formattedDate;
              if (data.DOB) {
                dob = moment(data.DOB, 'YYYY/MM/DD').format('DD/MM/YYYY')
              }
              this.setState({
                name: data.Patient_Name,
                firstName: data?.First_Name,
                lastName: data?.Middle_Name,
                surName: data?.Sur_Name,
                nationalIdCard: data?.National_Id,
                passportNumber: data?.Passport_No,
                medicalAIDName: data?.Medical_Aid_Name,
                refCode: data?.Ref_Code,
                refType: data?.Ref_Type,
                medicalAIDNumber: data.Medical_Aid_No,
                // dob: moment(data.DOB, 'YYYY/MM/DD').format('DD/MM/YYYY'),
                dob,
                gender: data?.Gender,
                relation: '',
                userPhoneNumber: data?.Mobile_No,
                gender_code: data?.Gender_Code,
                relationship_code: '',
                relation_sex_code: '',
                patientTitle: data?.Title_Desc,
                titleCode: data?.Title_Code,
                selectedPatientCode: data?.Patient_Code,
                isDisableMobileNumber: false,
              });

              // const keyMaps = {
              //   'firstName': 'First_Name',
              //   'lastName': 'Middle_Name',
              //   'surName': 'Sur_Name',
              //   'nationalIdCard': 'National_Id'
              // };

              // setTimeout(() => {
              //   Object.keys(keyMaps).forEach((key) => {
              //     if (
              //       typeof data[keyMaps[key]] !== 'undefined'
              //       && data[keyMaps[key]] === ""
              //     ) {
              //       console.log('mapstate ', this.state[key])
              //       // ?.focus();
              //       if (this.state[key]) {
              //         this.state[key].focus();
              //       }
              //       console.log('mapkey ', key);
              //       return;
              //     }
              //   });
              // }, 1000);
            } else {
              this._setEmptyInput();
            }
          },
        );
      },
    );
  };


  _renderOtpSection = () => {
    return (
      <View style={{ marginTop: 10 }}>
        <Text
          style={{
            fontSize: Constants.FONT_SIZE.L,
            color: Constants.COLOR.FONT_HINT,
            paddingVertical: 10,
            marginLeft: 8,
          }}>
          Enter Your Verification Code
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            maxLength={15}
            style={[
              styles.otpNumberStyle,
              this.state.isFromAdd
                ? {
                  borderBottomLeftRadius: 16,
                  borderTopLeftRadius: 16,
                }
                : { borderRadius: 16 },
              {
                paddingVertical: Platform.OS === 'ios' ? 12 : 12,
              },
            ]}
            placeholder={'Code'}
            editable={!this.state.isOtpVerified}
            value={this.state.userOTP ? String(this.state.userOTP) : ''}
            keyboardType="number-pad"
            onChangeText={userOTP => {
              this.setState({
                userOTP: userOTP ? userOTP.replace(/[^0-9]/g, '') : '',
              });
            }}
            placeholderTextColor={Constants.COLOR.FONT_HINT}
            autoCapitalize={'none'}
            returnKeyType={'done'}
            onSubmitEditing={() => {
              this._onOtpVerification();
            }}
          />
          {this.state.isFromAdd ? (
            <TouchableOpacity
              disabled={this.state.isOtpVerified}
              style={{
                flex: 1.5,
                backgroundColor: Constants.COLOR.WHITE_COLOR,
                paddingVertical: Platform.OS === 'ios' ? 12 : 15,
                alignItems: 'center',
                borderBottomEndRadius: 16,
                borderTopRightRadius: 16,
                borderLeftColor: '#808080',
                borderLeftWidth: 0.5,
              }}
              onPress={() => {
                if (this.state.userOTP !== '') {
                  this._onOtpVerification();
                } else {
                  Utility.showAlert(
                    Constants.ALERT.TITLE.ERROR,
                    Constants.VALIDATION_MSG.NO_OTP,
                  );
                }
              }}>
              {this.state.isOtpVerified ? (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                  <Text
                    style={{
                      color: '#008000',
                      fontWeight: 'bold',
                      fontSize: Constants.FONT_SIZE.M,
                      paddingHorizontal: 5,
                      // paddingVertical: Platform.OS === 'ios' ? 12 : 14,
                    }}>
                    Verified
                  </Text>
                  <Image
                    style={{
                      tintColor: '#008000',
                      width: deviceHeight / 38,
                      height: deviceHeight / 38,
                      paddingHorizontal: 5,
                    }}
                    source={require('../images/roundTick.png')}
                    resizeMode="contain"
                  />
                </View>
              ) : (
                <Text
                  style={{
                    color: '#808080',
                    fontWeight: 'bold',
                    fontSize: Constants.FONT_SIZE.M,
                    // paddingVertical: Platform.OS === 'ios' ? 12 : 16,
                  }}>
                  Verify
                </Text>
              )}
            </TouchableOpacity>
          ) : null}
        </View>
        {!this.state.isOtpVerified ? (
          <TouchableOpacity
            style={styles.otpButton}
            onPress={() => {
              this._onSendOTP();
            }}>
            <Text style={styles.otpText}>{this.state.otpText}</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };
  _onSendOTP = () => {
    this.props.invokeSendOtpPatientLink(
      this.state.phoneNumber,
      this.state.selectedPatientCode,
      this.state.userPhoneNumber,
      isSuccess => {
        if (isSuccess) {
          this.setState({ otpText: 'Resend OTP' });
        }
      },
    );
  };
  _onOtpVerification = () => {
    this.props.invokeVerifyOtpPatientLink(
      this.state.phoneNumber,
      this.state.selectedPatientCode,
      this.state.userOTP,
      isSuccess => {
        if (isSuccess) {
          this.setState({ isOtpVerified: true });
        }
      },
    );
  };
  _setEmptyInput = () => {
    const currentDate = new Date();
    const date = currentDate.getDate() >= 10 ? currentDate.getDate() : `0${currentDate.getDate()}`;
    const month = currentDate.getMonth() >= 9 ? currentDate.getMonth() + 1 : `0${currentDate.getMonth() + 1}`;
    const formattedDate = `${date}/${month}/${currentDate.getFullYear()}`;

    this.setState({
      firstName: '',
      lastName: '',
      surName: '',
      nationalIdCard: '',
      passportNumber: '',
      medicalAIDName: null,
      refType: "",
      refCode: "",
      medicalAIDNumber: null,
      dob: formattedDate,
      gender: '',
      relation: '',
      userPhoneNumber: '',
      gender_code: '',
      relationship_code: '',
      relation_sex_code: '',
      patientTitle: '',
      titleCode: '',
      selectedPatientCode: '',
      isDisableMobileNumber: true,
      selectedItemIndex: -1,
      userOTP: '',
      otpText: 'Send OTP',
      isOtpVerified: false,
    }, () => {
      // Clear guarantor ref list after clearing all inputs
      this._clearGuarantorRefList();
    });
  };
  renderSeparator = () => {
    return (
      <View
        style={{
          height: 2,
          backgroundColor: 'white',
        }}
      />
    );
  };

  _onPhoneNumberSubmit = () => {
    this.props.invokeGetPatientList(
      this.state.phoneNumber,
      this.state.userPhoneNumber,
      isSuccess => {
        if (isSuccess) {
          this.setState({
            isShowPopup: true,
            isSearchDone: true,
          });
        } else {
          Utility.showToast('No user found');
          const currentDate = new Date();
          const date = currentDate.getDate() >= 10 ? currentDate.getDate() : `0${currentDate.getDate()}`;
          const month = currentDate.getMonth() >= 9 ? currentDate.getMonth() + 1 : `0${currentDate.getMonth() + 1}`;
          const formattedDate = `${date}/${month}/${currentDate.getFullYear()}`;

          this.setState({
            name: '',
            dob: formattedDate,
            gender: '',
            relation: '',
            gender_code: '',
            relationship_code: '',
            relation_sex_code: '',
            patientTitle: '',
            titleCode: '',
            isSearchDone: true,
          });
          // this.firstName.focus();
          // this.patientTitle.open();
        }
      },
    );
  };

  _renderAddPatientView = () => {
    return (
      <View style={styles.mainContainer}>
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps={'handled'}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{flexGrow: 1}}
            extraScrollHeight={Platform.OS === 'android' ? 150 : 20}
            enableOnAndroid={true}
            enableAutomaticScroll={true}
        >
          <View
            style={{
              flexDirection: 'row',
              marginTop: 25,
              justifyContent: 'space-between',
            }}>
            <Text
              style={{
                fontSize: Constants.FONT_SIZE.L,
                margin: 16,
                color: Constants.COLOR.FONT_HINT,
                fontWeight: '600',
              }}>
              {this.state.title}
            </Text>
            <TouchableOpacity
              disabled={this.state.closeUserBtnDisabled}
              onPress={() => {
                this.setState({
                  closeUserBtnDisabled: true,
                });
                this._closeClick();
                setTimeout(() => {
                  this.setState({
                    closeUserBtnDisabled: false,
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
          {this._renderContentView()}
        </KeyboardAwareScrollView>
      </View>
    );
  };

  render() {
    if (this.props.isSubmitPatientLoading) {
      return this._screenLoading();
    } else {
      return this._renderAddPatientView();
    }
  }

  _screenLoading = () => {
    return <LoadingScreen />;
  };
}

// const styles = StyleSheet.create({
//   mainContainer: {
//     flex: 1,
//     backgroundColor: Constants.COLOR.LAB_SEARCH_SCREEN_BG,
//   },
//   closeImageStyle: {
//     alignSelf: 'flex-end',
//     margin: 16,
//     width: deviceHeight / 35,
//     height: deviceHeight / 35,
//   },
//   loginText: {
//     color: 'white',
//     fontSize: Constants.FONT_SIZE.L,
//   },
//   textinput: {
//     flex: 1,
//     color: Constants.COLOR.THEME_COLOR_2,
//     padding: 5,
//     fontSize: Constants.FONT_SIZE.L,
//   },
//   formTextInput: {
//     marginTop: 16,
//     paddingVertical: 12,
//     backgroundColor: Constants.COLOR.WHITE_COLOR,
//     borderRadius: 16,
//     paddingHorizontal: 12,
//     fontSize: Constants.FONT_SIZE.M,
//     color: Constants.COLOR.BLACK_COLOR,
//   },
//   circle: {
//     width: 18,
//     height: 18,
//     borderRadius: 18 / 2,
//     backgroundColor: Constants.COLOR.WHITE_COLOR,
//     alignSelf: 'center',
//     marginHorizontal: 8,
//     marginVertical: 16,
//     borderColor: '#ACACAC',
//     borderWidth: 5,
//   },
//   selectedCircleShapeView: {
//     width: 18,
//     height: 18,
//     borderRadius: 18 / 2,
//     backgroundColor: Constants.COLOR.WHITE_COLOR,
//     alignSelf: 'center',
//     marginHorizontal: 8,
//     marginVertical: 16,
//     borderColor: Constants.COLOR.LAB_CHOOSE_BG,
//     borderWidth: 5,
//   },
//   patientContentView: {
//     flex: 5,
//     backgroundColor: '#F7F7F7',
//     padding: 5,
//     justifyContent: 'space-between',
//     alignSelf: 'center',
//   },
//   circleContentView: {
//     flex: 1,
//     backgroundColor: '#F7F7F7',
//     margin: 0,
//     flexDirection: 'row-reverse',
//   },
//   containerModal: {
//     flex: 1,
//     flexDirection: 'column',
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   subContainerModal: {
//     width: deviceWidth - 40,
//     height: deviceHeight - 80,
//     backgroundColor: Constants.COLOR.WHITE_COLOR,
//     borderColor: Constants.COLOR.WHITE_COLOR,
//     elevation: 2,
//   },
//   linkImageStyle: {
//     alignSelf: 'flex-end',
//     width: deviceHeight / 35,
//     height: deviceHeight / 35,
//     position: 'absolute',
//     right: 20,
//   },
//   inputNumberStyle: {
//     marginTop: 16,
//     paddingVertical: 12,
//     backgroundColor: Constants.COLOR.WHITE_COLOR,
//     paddingHorizontal: 12,
//     fontSize: Constants.FONT_SIZE.M,
//     color: Constants.COLOR.BLACK_COLOR,
//     flex: 2,
//   },
//   otpNumberStyle: {
//     backgroundColor: Constants.COLOR.WHITE_COLOR,
//     paddingHorizontal: 12,
//     fontSize: Constants.FONT_SIZE.M,
//     color: Constants.COLOR.BLACK_COLOR,
//     flex: 2,
//   },
//   otpButton: {
//     width: deviceWidth - 40,
//     alignItems: 'center',
//     borderRadius: 30,
//     marginTop: 20,
//     alignSelf: 'flex-end',
//     borderTopWidth: 1,
//     borderBottomWidth: 1,
//     borderRightWidth: 2,
//     borderLeftWidth: 2,
//     borderColor: '#58afff',
//   },
//   otpText: {
//     color: '#58afff',
//     fontSize: Constants.FONT_SIZE.M,
//     textAlign: 'center',
//     paddingVertical: 11,
//   },
//   dropdown: {
//     height: 50,
//     borderColor: 'white',
//     borderWidth: 0.5,
//     borderRadius: 16,
//     paddingHorizontal: 8,
//     backgroundColor: 'white',
//     marginTop: 16,
//   },
//   icon: {
//     marginRight: 5,
//   },
//   label: {
//     position: 'absolute',
//     backgroundColor: 'white',
//     left: 22,
//     top: 8,
//     zIndex: 999,
//     paddingHorizontal: 8,
//     fontSize: 14,
//   },
//   placeholderStyle: {
//     fontSize: 16,
//   },
//   selectedTextStyle: {
//     fontSize: 16,
//   },
//   iconStyle: {
//     width: 20,
//     height: 20,
//   },
//   inputSearchStyle: {
//     height: 40,
//     fontSize: 16,
//   },
//   // inputNumberStyle: {
//   //   marginTop: 10,
//   //   paddingVertical: 15,
//   //   backgroundColor: Constants.COLOR.WHITE_COLOR,
//   //   paddingHorizontal: 15,
//   //   fontSize: Constants.FONT_SIZE.M,
//   //   color: Constants.COLOR.BLACK_COLOR,
//   //   flex: 2,
//   // },
//   readyOnlyInputStyle: {
//     justifyContent: "center",
//     marginTop: 16,
//     paddingVertical: 12, 
//     // borderRadius: 25,
//     borderTopLeftRadius: 16,
//     borderBottomLeftRadius: 16,
//     backgroundColor: Constants.COLOR.WHITE_COLOR,
//     paddingHorizontal: 12,
//     borderRightWidth: 1,
//     borderRightColor: '#cccccc',
//     // backgroundColor: '#dddddd',
//     fontSize: Constants.FONT_SIZE.M,
//     color: Constants.COLOR.BLACK_COLOR,
//     flex: 2,
//     // width: 100,
//   },
//   readOnlyInputStyle: {
//     justifyContent: "center",
//     marginTop: 16,
//     paddingVertical: 12,    
//     // borderRadius: 25,
//     borderTopLeftRadius: 16,
//     borderBottomLeftRadius: 16,
//     backgroundColor: '#22222212',
//     paddingHorizontal: 12,
//     borderRightWidth: 1,
//     borderRightColor: '#cccccc',
//     // backgroundColor: '#dddddd',
//     fontSize: Constants.FONT_SIZE.M,
//     color: Constants.COLOR.BLACK_COLOR,
//     flex: 2,
//     // width: 100,
//   },
//   clearButtonStyle: {
//     marginTop: 16,
//     // paddingVertical: 15,
//     backgroundColor: Constants.COLOR.WHITE_COLOR,
//     // paddingHorizontal: 15,
//     padding: 18,
//     fontSize: Constants.FONT_SIZE.M,
//     color: Constants.COLOR.BLACK_COLOR,
//     borderTopRightRadius: 16,
//     borderBottomRightRadius: 16,
//     // flex: 1,
//   },
//   searchListView: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     // borderColor: 'gray',
//     borderBottomColor: 'grey',
//     borderBottomWidth: 1,
//     // borderWidth: 0.5,
//     // borderRadius: 20,
//     // width: '100%',
//     padding: 10,
//     // marginHorizontal: 10,
//     // backgroundColor: 'white',
//   },
//   dropdownItem: {
//     padding: 0,
//     margin: -10,
//   }
// });
const mapStateToProps = (state, props) => {
  const {
    genderState: { genderList, isSubmitPatientLoading },
    relationState: { relationList, linkedPatientList, isShowPatientListLoading },
    patientTitleState: { titleList },
    patientInfoState: { userArrGuarantorRefererInfo, userArrGuarntorRefererDetails },
  } = state;

  return {
    genderList,
    relationList,
    isSubmitPatientLoading,
    titleList,
    linkedPatientList,
    isShowPatientListLoading,
    userArrGuarantorRefererInfo,
    userArrGuarntorRefererDetails,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      invokeGetGender,
      invokeGetRelationShip,
      invokeAddPatient,
      invokeUpdatePatient,
      invokeGetTitle,
      invokeGetPatientList,
      invokeGetPatientNonLinked,
      invokeSendOtpPatientLink,
      invokeVerifyOtpPatientLink,
      getGuarntorDetails,
      getGuarntorRefererDetails,
      setSelectedUserGuraantorRefList,
    },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(AddUsersScreen);
