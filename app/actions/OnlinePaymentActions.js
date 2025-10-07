'use strict';

import _ from 'lodash';
// import {Actions} from 'react-native-router-flux';
import Constants from '../util/Constants';
import Utility from '../util/Utility';
import HttpBaseClient from '../util/HttpBaseClient';
import {Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {handleError} from './NetworkAction';

export const getOnlinepaymentDetails = (phoneNumber, password, callback) => {
  return dispatch => {
    dispatch(showOnlinepaymentLoading());
    setTimeout(function() {
      HttpBaseClient.post(
        AsyncStorage.configUri.us_vi,
        {Username: phoneNumber, Password: password},
        0,
      )
        .then(response => {
          dispatch(hideOnlinepaymentLoading());
          if (response.Code === Constants.HTTP_CODE.SUCCESS) {
            callback(true);
            return dispatch({
              type: Constants.ACTIONS.GET_ONLINEPAYMENT_DETAILS,
              payload: JSON.stringify(response.Message[0]),
            });
          } else {
            if (response.Message[0].Message != null) {
              Utility.showAlert(
                Constants.ALERT.TITLE.ERROR,
                response.Message[0].Message,
              );
            } else {
              Utility.showAlert(
                Constants.ALERT.TITLE.ERROR,
                Constants.VALIDATION_MSG.NO_DATA_FOUND,
              );
            }
          }
        })

        .catch(error => {
          dispatch(hideOnlinepaymentLoading());
          dispatch(handleError(error));
        });
    }, 500);
  };
};

export const showOnlinepaymentLoading = () => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.SHOW_ONLINEPAYMENT_LOADING,
    });
  };
};

export const hideOnlinepaymentLoading = () => {
  return dispatch => {
    dispatch({
      type: Constants.ACTIONS.HIDE_ONLINEPAYMENT_LOADING,
    });
  };
};
