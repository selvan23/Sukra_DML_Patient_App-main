/*************************************************
 * SukraasLIS
 * @exports
 * @class PatientInfo.js
 * @extends Component
 * Created by Shiva Sankar on 01/07/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, {Component} from 'react';
import {
  Text,
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Constants from '../../util/Constants';
// import {Dropdown} from 'react-native-material-dropdown-v2';
import {Dropdown} from 'react-native-element-dropdown';
import Utility from '../../util/Utility';
import ButtonNext from '../common/ButtonNext';
import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
import PropTypes from 'prop-types';
import {
  invokeGetBranchDetail,
  invokeUserVsDefaultBranch,
} from '../../actions/ManageBranchAction';
import {
  setFirmName,
  setFirmNo,
  setBranchLatitude,
  setBranchLongitude,
} from '../../actions/ConfigAction';
import LoadingScreen from '../common/LoadingScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import {Actions} from 'react-native-router-flux';
import ButtonBack from '../common/ButtonBack';
import store from '../../store';
import { nativationPop, navigate } from '../../rootNavigation';

const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;

class ManageBranchScreen extends Component {
  static propTypes = {
    invokeGetBranchDetail: PropTypes.func,
    isBranchLoading: PropTypes.bool,
    branchList: PropTypes.array,
    defaultBranch: PropTypes.object,
  };
  constructor(props) {
    super(props);
    console.log('manage branch screen construction', this.props);
    this.state = {
      branchName: '',
      firm_no: '',
      userName: '',
      selectedItem: [],
      btnBackDisabled: false,
      defaultBranchName: '',
      emptyBranch: [
        {
          Branch_Name: 'Select Branch',
          City_Name: '',
          Country_Name: '',
          Firm_Name: '',
          Firm_No: '',
          Latitude: '',
          Longitude: '',
          Pin_Code: '',
          Place_Name: '',
          State_Name: '',
          Street: '',
        },
      ],
    };
  }
  

  internetAlert(Message) {
    Alert.alert(
      Constants.ALERT.TITLE.FAILED,
      Message,
      [
        {
          text: Constants.ALERT.BTN.OK,
          onPress: () => {
            if (this.props?.route?.params?.isFromSettings) {
              // Actions.pop();
              nativationPop();
            }
          },
        },
      ],
      {cancelable: false},
    );
  }

  componentDidMount() {
    if (store.getState().deviceState.isNetworkConnectivityAvailable) {
      AsyncStorage.getItem(Constants.ASYNC.ASYNC_PHONE_NUMBER)
        .then(value => {
          this.setState({userName: value});
        });
      
      // Load default branch name from AsyncStorage
      AsyncStorage.getItem(Constants.ASYNC.ASYNC_DEFAULT_BRANCH_NAME)
        .then(branchName => {
          if (branchName) {
            this.setState({defaultBranchName: branchName});
          }
        });
      
      this.props.invokeGetBranchDetail();
    } else {
      this.internetAlert(Constants.VALIDATION_MSG.NO_INTERNET);
    }
  }
  render() {
    console.log('render', this.props.branchList, this.state);
    return this._renderScreens();
  }
  _renderScreens = () => {
    if (this.props.isBranchLoading) {
      return this._screenLoading();
    } else {
      return this._renderBranch();
    }
  };
  _screenLoading = () => {
    return <LoadingScreen />;
  };

  onNextPress = () => {
    if (store.getState().deviceState.isNetworkConnectivityAvailable) {
      const {firm_no} = this.state;
      const {isFromSettings} = this.props?.route?.params || {};
      if (isFromSettings) {
        // Actions.pop();
        nativationPop();
      } else {
        if (firm_no.trim() === '') {
          Utility.showAlert(
            Constants.ALERT.TITLE.ERROR,
            Constants.VALIDATION_MSG.NO_BRANCH,
          );
        } else {
          // Actions.homeTabBar();
          navigate('homeTabBar');
        }
      }
    } else {
      this.internetAlert(Constants.VALIDATION_MSG.NO_INTERNET);
    }
  };

  _callDefaultBranch = () => {
    const {userName, firm_no, branchName} = this.state;
    const {isFromSettings} = this.props?.route?.params || {};
    if (firm_no.trim() === '') {
      Utility.showAlert(
        Constants.ALERT.TITLE.ERROR,
        Constants.VALIDATION_MSG.NO_BRANCH,
      );
    } else {
      this.props.invokeUserVsDefaultBranch(
        userName,
        firm_no,
        isFromSettings,
        branchName,
        (isSuccess, response) => {
          if (isSuccess === true) {
            if (response.Default_Firm_No != null) {
              this.props.setFirmName(response.Branch_Name);
              this.props.setFirmNo(response.Default_Firm_No);
              AsyncStorage.setItem(
                Constants.ASYNC.ASYNC_DEFAULT_BRANCH_NAME,
                response.Branch_Name,
              );
              AsyncStorage.setItem(
                Constants.ASYNC.ASYNC_DEFAULT_FIRM_NO,
                response.Default_Firm_No,
              );
              this.props.setBranchLatitude(parseFloat(response.Branch_Latitude))
              this.props.setBranchLongitude(parseFloat(response.Branch_Longitude))
              AsyncStorage.setItem(
                Constants.ASYNC.ASYNC_BRANCH_LATITUDE,
                response.Branch_Latitude,
              );
              AsyncStorage.setItem(
                Constants.ASYNC.ASYNC_BRANCH_LONGITUDE,
                response.Branch_Longitude,
              );
            }
          }
        },
      );
    }
  };
  // _branchSelected = (Branch_Name, index, data) => {
  //   if (store.getState().deviceState.isNetworkConnectivityAvailable) {
  //     this.setState(
  //       {
  //         branchName: Branch_Name,
  //         firm_no: data[index].Firm_No,
  //         selectedItem: data[index],
  //       },
  //       () => {
  //         this._callDefaultBranch();
  //       },
  //     );
  //   } else {
  //     this.internetAlert(Constants.VALIDATION_MSG.NO_INTERNET);
  //   }
  // };
  _branchSelected = (Branch_Name, data) => {
    console.log('branchSelected', Branch_Name, data);
    if (store.getState().deviceState.isNetworkConnectivityAvailable) {
      this.setState(
        {
          branchName: Branch_Name,
          firm_no: data.Firm_No,
          selectedItem: data,
          defaultBranchName: Branch_Name,
        },
        () => {
          this._callDefaultBranch();
        },
      );
    } else {
      this.internetAlert(Constants.VALIDATION_MSG.NO_INTERNET);
    }
  };

  _showNextButton = () => {
    if (this.props?.route?.params?.isFromSettings) {
      return <View />;
    } else {
      return (
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            this.onNextPress();
          }}>
          <ButtonNext />
        </TouchableOpacity>
      );
    }
  };
  _showBackButton = () => {
    if (this.props?.route?.params?.isFromSettings) {
      return (
        <TouchableOpacity
          style={{position: 'absolute', bottom: 30, left: 12}}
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
      );
    } else {
      return <View />;
    }
  };

  _renderBranch = () => {
    return (
      <View style={styles.container}>
        <View style={styles.subContainer}>
          <Text style={styles.headerText}>Select Branch</Text>
          <Dropdown
            containerStyle={{
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              // borderRadius: 25,
              // marginTop: 25,
              padding: 0
            }} 
            // maxHeight={30}
            label='Select Branch'
            style={styles.dropdown}
            itemContainerStyle={styles.itemContainerStyle}
            // itemTextStyle={styles.itemContainerStyle}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            iconStyle={styles.iconStyle}
            itemTextStyle={styles.dropdownItem}
            // maxHeight={300}
            data={
              this.props.isNetworkConnectivityAvailable
                ? this.props.branchList
                : this.state.emptyBranch
            }
            value={this.state.defaultBranchName}
            labelField="Branch_Name"
            valueField="Branch_Name"
            placeholder="Select Branch"
            onChange={(data) => [
              console.log(data),
              this.props.isNetworkConnectivityAvailable
              ? this._branchSelected(data.Branch_Name, data)
              : null
            ]}
          />


          {/* <Dropdown
            containerStyle={{
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              borderColor: Constants.COLOR.LAB_SUMMARY_TEXT,
              borderWidth: 1,
            }}
            lineWidth={0}
            value={this.state.branchName}
            inputContainerStyle={{
              paddingVertical: 15,
              backgroundColor: Constants.COLOR.WHITE_COLOR,
              borderRadius: 25,
              paddingHorizontal: 15,
              marginTop: 10,
            }}
            placeholder="Select Branch"
            dropdownPosition={-4.6}
            placeholderTextColor={Constants.COLOR.BLACK_COLOR}
            data={
              this.props.isNetworkConnectivityAvailable
                ? this.props.branchList
                : this.state.emptyBranch
            }
            fontSize={Constants.FONT_SIZE.L}
            valueExtractor={({Branch_Name}) => Branch_Name}
            dropdownOffset={{top: 0, left: 0}}
            pickerStyle={{
              borderRadius: 10,
              width: deviceWidth - 40,
              left: 20,
            }}
            selectedItemColor={
              this.state.city === ''
                ? Constants.COLOR.FONT_HINT
                : Constants.COLOR.THEME_COLOR
            }
            onChangeText={(Branch_Name, index, data) => {
              this.props.isNetworkConnectivityAvailable
                ? this._branchSelected(Branch_Name, index, data)
                : null;
            }}
          /> */}
          {this._showNextButton()}
        </View>
        {this._showBackButton()}
      </View>
    );
  };
}
const mapStateToProps = (state, ownProps) => {
  const {
    branchState: {branchList, isBranchLoading, defaultBranch},
    deviceState: {isNetworkConnectivityAvailable},
  } = state;
  return {
    branchList,
    isBranchLoading,
    defaultBranch,
    isNetworkConnectivityAvailable,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      invokeGetBranchDetail,
      invokeUserVsDefaultBranch,
      setFirmName,
      setFirmNo,
      setBranchLatitude,
      setBranchLongitude,
    },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(ManageBranchScreen);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F6FD',
  },
  subContainer: {
    marginHorizontal: 16,
    marginVertical: 16,
  },
  headerText: {
    fontSize: Constants.FONT_SIZE.L,
    paddingVertical: 16,
    color: '#747577',
  },
  button: {
    marginVertical: 16,
  },
  dropdown: {
    height: 50,
    borderColor: 'white',
    borderWidth: 0.5,
    borderRadius: 20,
    paddingHorizontal: 8,
    backgroundColor: 'white',
    marginTop: 5,
  },
  containerStyle: {
    height: 30,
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
  itemContainerStyle: {
    padding: 0,
    margin: 0,
    // backgroundColor: "#ccc"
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
    // fontSize:14,
    // paddingVertical: 10, // Adjust the padding as needed
    // paddingHorizontal: 20, // Adjust the padding as needed
    // borderBottomWidth: 10,
    // borderBottomColor: '',
    // backgroundColor:"red"
  }
});
