'use strict';
import _ from 'lodash';
import Constants from '../util/Constants';
import HttpBaseClient from '../util/HttpBaseClient';
import Utility from '../util/Utility';
import {handleError} from './NetworkAction';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OneSignal } from 'react-native-onesignal';

export const loginOnSubmit = (dicLoginInfo, callback) => {
  return (dispatch, getState) => {
    dispatch(showLoginLoading());
    setTimeout(function() {
      HttpBaseClient.post(AsyncStorage.configUri.us_lo, dicLoginInfo, 0)
        .then(response => {
          if (response.Code === Constants.HTTP_CODE.SUCCESS) {
            dispatch(hideLoginLoading());
            callback(true, response.Message[0]);
            OneSignal.login(dicLoginInfo.username);
            // OneSignal.setExternalUserId(dicLoginInfo.username);
          } else {
            dispatch(hideLoginLoading());
            Utility.showAlert(
              Constants.ALERT.TITLE.INFO,
              Constants.VALIDATION_MSG.INPUT_VALIDATION_ERROR,
            );
          }
        })
        .catch(error => {
          dispatch(handleError(error));
        });
    }, 500);
  };
};

export const showLoginLoading = () => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.LOGIN_SHOW_LOADING,
    });
  };
};

export const hideLoginLoading = () => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.LOGIN_HIDE_LOADING,
    });
  };
};

export const showForgetPasswordLoading = () => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.FORGET_PWD_SHOW_LOADING,
    });
  };
};

export const hideForgetPasswordLoading = () => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.FORGET_PWD_HIDE_LOADING,
    });
  };
};
