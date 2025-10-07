/*************************************************
 * Sukraas
 * @exports
 * @class LabTestAction.js
 * Created by Shiva Sankar on 23/06/2020
 * Copyright © 2020 Sukraas. All rights reserved.
 *************************************************/

'use strict';
import _ from 'lodash';
import Constants from '../util/Constants';
import HttpBaseClient from '../util/HttpBaseClient';
import Utility from '../util/Utility';
import { handleError } from './NetworkAction';
import AsyncStorage from '@react-native-async-storage/async-storage';
export const getPhysicans = (searchName) => {
  return dispatch => {
    setTimeout(function () {
      HttpBaseClient.post(
        // AsyncStorage.configUri.ge_pa_li,
        'Get_Physicians',
        { search: searchName },
        0,
      )
        .then(response => {
          if (response.Code === 200 || response.SuccessFlag.toLowerCase() === 'true') {
            dispatch({
              type: Constants.ACTIONS.GET_PHYSICANS_LIST,
              arrPhysicansList: response.Message,
            });
          } else {
            dispatch({
              type: Constants.ACTIONS.GET_PHYSICANS_LIST,
              arrPhysicansList: [],
            });
            if (response.Message[0].Message != null) {
              // Utility.showAlert(
              //   Constants.ALERT.TITLE.ERROR,
              //   response.Message[0].Message,
              // );
            } else {
              Utility.showAlert(
                Constants.ALERT.TITLE.ERROR,
                Constants.VALIDATION_MSG.NO_DATA_FOUND,
              );
            }
          }
        })
    })

  }
}

export const getPhysicansDetails = (codeName) => {
  return dispatch => {
    setTimeout(function () {
      HttpBaseClient.post(
        // AsyncStorage.configUri.ge_pa_li,
        'Get_Physician_Detail',
        { code: codeName },
        0,
      )
        .then(response => {
          if (response.Code === 200 || response.SuccessFlag.toLowerCase() === 'true') {
            dispatch({
              type: Constants.ACTIONS.GET_PHYSICANS_DETAILS,
              arrPhysicansDetails: response.Message,
            });
          } else {
            dispatch({
              type: Constants.ACTIONS.GET_PHYSICANS_DETAILS,
              arrPhysicansDetails: [],
            });
            if (response.Message[0].Message != null) {
              // Utility.showAlert(
              //   Constants.ALERT.TITLE.ERROR,
              //   response.Message[0].Message,
              // );
            } else {
              Utility.showAlert(
                Constants.ALERT.TITLE.ERROR,
                Constants.VALIDATION_MSG.NO_DATA_FOUND,
              );
            }
          }
        })
    })

  }
}

export const getGuarntorDetails = (searchName, typeName = 'G', isFrom = "patientGuarntor") => {
  // console.log("isFrom", isFrom);
  return dispatch => {
    setTimeout(function () {
      HttpBaseClient.post(
        // AsyncStorage.configUri.ge_pa_li,
        'Get_Referrer',
        { search: searchName, type: typeName },
        0,
      )
        .then(response => {
          if (response.Code === 200 || response.SuccessFlag.toLowerCase() === 'true') {
            if (isFrom == "patientGuarntor") {
              if (searchName === 'Private' && response.Message.length > 0) {
                const codeName = response.Message[0].Ref_Code;
                dispatch(getGuarntorRefererDetails(codeName, isFrom));
              } else {
                dispatch({
                  type: Constants.ACTIONS.GET_REFERER_RESULT_DETAILS,
                  arrGuarantorRefererInfo: response.Message,
                });
              }
            } else if (isFrom == "AddUserScreen") {
              dispatch({
                type: Constants.ACTIONS.USER_REFERER_RESULT_DETAILS,
                userArrGuarantorRefererInfo: response.Message,
              });
            }

          } else {
            if (isFrom == "patientGuarntor") {
              dispatch({
                type: Constants.ACTIONS.GET_REFERER_RESULT_DETAILS,
                arrGuarantorRefererInfo: [],
              });
            }
            else if (isFrom == "AddUserScreen") {
              dispatch({
                type: Constants.ACTIONS.USER_REFERER_RESULT_DETAILS,
                userArrGuarantorRefererInfo: [],
              });
            }
            if (response.Message[0].Message != null) {
              // Utility.showAlert(
              //   Constants.ALERT.TITLE.ERROR,
              //   response.Message[0].Message,
              // );
            } else {
              Utility.showAlert(
                Constants.ALERT.TITLE.ERROR,
                Constants.VALIDATION_MSG.NO_DATA_FOUND,
              );
            }
          }
        })
    })

  }
}

export const getGuarntorRefererDetails = (codeName, isFrom = "patientGuarntor") => {
  return dispatch => {
    setTimeout(function () {
      HttpBaseClient.post(
        // AsyncStorage.configUri.ge_pa_li,
        'Get_Referrer_Detail',
        { code: codeName },
        0,
      )
        .then(response => {
          if (response.Code === 200 || response.SuccessFlag.toLowerCase() === 'true') {
            if (isFrom == "AddUserScreen") {
              dispatch({
                type: Constants.ACTIONS.USER_REFERER_DETAILS,
                userArrGuarntorRefererDetails: response.Message,
              });
            } else {
              dispatch({
                type: Constants.ACTIONS.GET_REFERER_DETAILS,
                arrGuarntorRefererDetails: response.Message,
              });
            }
            
          } else {
            if (isFrom == "AddUserScreen") {
              dispatch({
                type: Constants.ACTIONS.USER_REFERER_DETAILS,
                userArrGuarntorRefererDetails: [],
              });
            } else {
              dispatch({
                type: Constants.ACTIONS.GET_REFERER_DETAILS,
                arrGuarntorRefererDetails: [],
              });
            }

            
            if (response.Message[0].Message != null) {
              // Utility.showAlert(
              //   Constants.ALERT.TITLE.ERROR,
              //   response.Message[0].Message,
              // );
            } else {
              Utility.showAlert(
                Constants.ALERT.TITLE.ERROR,
                Constants.VALIDATION_MSG.NO_DATA_FOUND,
              );
            }
          }
        })
    })

  }
}

export const getPatientList = userName => {
  // console.log("get patient list : ", userName);
  return dispatch => {
    dispatch(showPatientInfoLoading());

    setTimeout(function () {
      HttpBaseClient.post(
        AsyncStorage.configUri.ge_pa_li,
        { Username: userName },
        0,
      )
        .then(response => {
          dispatch(hidePatientInfoLoading());
          if (response.Code === 200 || response.SuccessFlag.toLowerCase() === 'true') {
            dispatch({
              type: Constants.ACTIONS.UPDATE_PATIENT_INFO_LIST,
              arrPatientInfo: response.Message[0].Patient_Detail,
            });

            dispatch(getUserAddress(userName));
          } else {
            dispatch({
              type: Constants.ACTIONS.UPDATE_PATIENT_INFO_LIST,
              arrPatientInfo: [],
            });
            if (response.Message[0].Message != null) {
              // Utility.showAlert(
              //   Constants.ALERT.TITLE.ERROR,
              //   response.Message[0].Message,
              // );
            } else {
              Utility.showAlert(
                Constants.ALERT.TITLE.ERROR,
                Constants.VALIDATION_MSG.NO_DATA_FOUND,
              );
            }
          }
        })
        .catch(error => {
          dispatch(hidePatientInfoLoading());
          dispatch(handleError(error));
          // Utility.showAlert(
          //   Constants.ALERT.TITLE.ERROR,
          //   Constants.VALIDATION_MSG.ERROR_CATCH,
          // );
        });

      // callback(true);
    }, 2000);
  };
};

export const getUserAddress = userName => {
  return dispatch => {
    dispatch(showUserAddressLoading());
    setTimeout(function () {
      HttpBaseClient.post(
        AsyncStorage.configUri.ge_us_ad,
        { Username: userName, AddressType: '' },
        0,
      )
        .then(response => {
          dispatch(hideUserAddressLoading());
          if (response.Code === 200 || response.SuccessFlag.toLowerCase() === 'true') {
            dispatch({
              type: Constants.ACTIONS.UPDATE_USER_ADDRESS_LIST,
              arrUserAddress: response.Message[0].User_Address,
            });
          } else {
            dispatch({
              type: Constants.ACTIONS.UPDATE_USER_ADDRESS_LIST,
              arrUserAddress: [],
            });
            if (response.Message[0].Message != null) {
              // Utility.showAlert(
              //   Constants.ALERT.TITLE.ERROR,
              //   response.Message[0].Message,
              // );
            } else {
              Utility.showAlert(
                Constants.ALERT.TITLE.ERROR,
                Constants.VALIDATION_MSG.NO_DATA_FOUND,
              );
            }
          }
        })
        .catch(error => {
          dispatch(hideUserAddressLoading());
          dispatch(handleError(error));
        });
    }, 2000);
  };
};

export const setREFCode = refCode => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.CONFIG_SET_REF_CODE,
      refCode: refCode,
    });
  };
};

export const setCoveragePercent = coveragePercent => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.CONFIG_SET_COVERAGE_PERCENT,
      coveragePercent: coveragePercent,
    });
  };
};

export const setDoctorCode = doctorCode => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.CONFIG_SET_DOCTOR_CODE,
      selectedDoctorCode: doctorCode,
    });
  };
};

export const setSelectedPackages = selectedPackages => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.CONFIG_SET_SELECTED_PACKAGES,
      selectedPackages: selectedPackages,
    });
  };
};

export const setSelectedPhysicansRefList = physicansRefArray => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.SELECTED_PHYSICANS_LIST,
      arrPhysicansList: physicansRefArray,
    });
  };
};

export const setSelectedPhysicans = selectedPhysicans => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.SELECTED_PHYSICANS,
      selectedPhysicans: selectedPhysicans,
    });
  };
};

export const setSelectedGuraantorRefList = guarantorRefArray => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.SELECTED_GUARANTOR_REF_ITEM,
      arrGuarantorRefererInfo: guarantorRefArray,
    });
  };
};

export const setSelectedUserGuraantorRefList = guarantorRefArray => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.ADD_MEMBER_SCREEN_SELECTED_GUARANTOR_REF_ITEM,
      userArrGuarantorRefererInfo: guarantorRefArray,
    });
  };
};

export const setSelectedGuraantorDetailList = guarantorDetailArray => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.GET_REFERER_DETAILS,
      arrGuarntorRefererDetails: guarantorDetailArray,
    });
  };
};



export const setSelectedUserAddress = addressArray => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.SELECTED_ADDRESS,
      selectedAddress: addressArray,
    });
  };
};

export const setSelectedPatient = patientArray => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.SELECTED_PATIENT,
      selectedPatient: patientArray,
    });
  };
};

export const setLoginMobileNumber = mobileNumber => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.LOGGINED_USER_MOBILE_NO,
      selectedLoginMobileNo: mobileNumber,
    });
  };
};

export const setLoginFirmNumber = firmNumber => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.LOGGINED_USER_FIRM_NO,
      selectedLoginFirmNo: firmNumber,
    });
  };
};

export const setPhysiciansList = physicansList => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.GET_PHYSICANS_LIST,
      arrPhysicansList: physicansList,
    });
  };
};


export const showPatientInfoLoading = () => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.SHOW_PATIENT_INFO_LOADING,
    });
  };
};

export const hidePatientInfoLoading = () => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.HIDE_PATIENT_INFO_LOADING,
    });
  };
};

export const showUserAddressLoading = () => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.SHOW_USER_ADDRESS_LOADING,
    });
  };
};

export const hideUserAddressLoading = () => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.HIDE_USER_ADDRESS_LOADING,
    });
  };
};
