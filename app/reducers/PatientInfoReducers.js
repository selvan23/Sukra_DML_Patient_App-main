/*************************************************
 * SukraasLIS
 * DashboardReducer.js
 * Created by Shiva Sankar on 23/06/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

import Constants from '../util/Constants';
const { ACTIONS } = Constants;

let initialState = {
  isPatientInfoLoading: false,
  isUserAddressLoading: false,
  isGuarantorRefInfoLoading: false,
  isGuarantorRefDetailLoading: false,
  arrPatientInfo: [],
  arrUserAddress: [],
  selectedAddress: [],
  selectedPatient: [],
  selectedLoginMobileNo: '',
  selectedLoginFirmNo: '',
  arrGuarantorRefererInfo: [],
  arrGuarntorRefererDetails: [],
  selectedGuraantorRefList: [],
  arrPhysicansList: [],
  arrPhysicansDetails: [],
  refCode: '',
  coveragePercent: 0,
  selectedPackages: null,
  selectedDoctorCode: null,
  userArrGuarantorRefererInfo: [],
  userArrGuarntorRefererDetails: [],
  selectedPhysicans: null,
};

export const patientInfoState = (state = initialState, action) => {
  const {
    arrPatientInfo,
    arrUserAddress,
    selectedAddress,
    selectedPatient,
    selectedPhysicans,
    selectedLoginMobileNo,
    selectedLoginFirmNo,
    arrGuarantorRefererInfo,
    arrGuarntorRefererDetails,
    selectedGuraantorRefList,
    refCode,
    coveragePercent,
    arrPhysicansList,
    arrPhysicansDetails,
    selectedPackages,
    selectedDoctorCode,
    userArrGuarantorRefererInfo,
    userArrGuarntorRefererDetails,
  } = action;
  switch (action.type) {    
    case ACTIONS.SHOW_PATIENT_INFO_LOADING:
      return { ...state, isPatientInfoLoading: true };
    case ACTIONS.UPDATE_PATIENT_INFO_LIST:
      return { ...state, arrPatientInfo: arrPatientInfo };
    case ACTIONS.HIDE_PATIENT_INFO_LOADING:
      return { ...state, isPatientInfoLoading: false };
    case ACTIONS.SHOW_USER_ADDRESS_LOADING:
      return { ...state, isUserAddressLoading: true };
    case ACTIONS.UPDATE_USER_ADDRESS_LIST:
      return { ...state, arrUserAddress: arrUserAddress };
    case ACTIONS.SELECTED_ADDRESS:
      return { ...state, selectedAddress: selectedAddress };
    case ACTIONS.SELECTED_PATIENT:
      return { ...state, selectedPatient: selectedPatient };    
    case ACTIONS.HIDE_USER_ADDRESS_LOADING:
      return { ...state, isUserAddressLoading: false };
    case ACTIONS.LOGGINED_USER_MOBILE_NO:
      return { ...state, selectedLoginMobileNo };
    case ACTIONS.LOGGINED_USER_FIRM_NO:
      return { ...state, selectedLoginFirmNo };
    case ACTIONS.GET_REFERER_RESULT_DETAILS:
      return { ...state, arrGuarantorRefererInfo };
    case ACTIONS.GET_REFERER_DETAILS:
      return { ...state, arrGuarntorRefererDetails };
    case ACTIONS.USER_REFERER_RESULT_DETAILS:
      return { ...state, userArrGuarantorRefererInfo };
    case ACTIONS.USER_REFERER_DETAILS:
      return { ...state, userArrGuarntorRefererDetails };
    case ACTIONS.SELECTED_GUARANTOR_REF_ITEM:
      return { ...state, arrGuarantorRefererInfo: arrGuarantorRefererInfo };
    case ACTIONS.ADD_MEMBER_SCREEN_SELECTED_GUARANTOR_REF_ITEM:
      return { ...state, userArrGuarantorRefererInfo: userArrGuarantorRefererInfo };          
    case ACTIONS.GET_PHYSICANS_LIST:
      return { ...state, arrPhysicansList };
    case ACTIONS.GET_PHYSICANS_DETAILS:
      return { ...state, arrPhysicansDetails };
    case ACTIONS.SELECTED_PHYSICANS_LIST:
      return { ...state, arrPhysicansList };
    case ACTIONS.SELECTED_PHYSICANS:
      return { ...state, selectedPhysicans: selectedPhysicans };    
    case ACTIONS.CONFIG_SET_REF_CODE:
      return { ...state, refCode };
    case ACTIONS.CONFIG_SET_COVERAGE_PERCENT:
      return { ...state, coveragePercent };
    case ACTIONS.CONFIG_SET_DOCTOR_CODE:
      return { ...state, selectedDoctorCode };
    case ACTIONS.CONFIG_SET_SELECTED_PACKAGES:
      return { ...state, selectedPackages };
    default:
      return state;
  }
};
