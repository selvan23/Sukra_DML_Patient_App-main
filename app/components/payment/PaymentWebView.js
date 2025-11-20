/*************************************************
 * SukraasLIS
 * @exports
 * @class PaymentWebView.js
 * @extends Component
 * Created by Shankar on 15/09/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, { Component } from 'react';
import {
  Text,
  View,
  Dimensions,
  Platform,
  StyleSheet,
  ActivityIndicator,
  Alert,
  BackHandler,
} from 'react-native';
import Constants from '../../util/Constants';
import Utility from '../../util/Utility';
import { WebView } from 'react-native-webview';
import LoadingScreen from '../common/LoadingScreen';
// import { Actions } from 'react-native-router-flux';
import GestureRecognizer, { swipeDirections } from 'react-native-swipe-gestures';
import { navigate } from '../../rootNavigation';

const INJECTED_JAVASCRIPT = `(function() {
    // window.ReactNativeWebView.postMessage('Success');
    window.postMessage = function(data) {
      window.ReactNativeWebView.postMessage(data);
    };
})();`;

let url = '';
let amount = '';
class PaymentWebView extends Component {
  constructor(props) {
    super(props);
    const params = this.props.route.params;
    
    // Safety check for paymentDetails
    let paymentDetails = params.paymentDetails || [];
    if (!Array.isArray(paymentDetails)) {
      paymentDetails = [];
    }
    
    this.state = {
      sent: false,
      isPaymentSuccess: false,
      paymentDetails: paymentDetails,
      isPayNow: params.isPayNow,
      url: params.url,
      Amount_Payable: params.Amount_Payable,
      InvoiceNumber: params.InvoiceNumber,
      orderData: params.orderData,
      postBodyData: params.postBodyData,
    };
    this.backHandlerSubscription = null;
  }

  componentWillMount() {
    // Disabled individual BackHandler to use global navigation handler
    // this.backHandlerSubscription = BackHandler.addEventListener('hardwareBackPress', this.handleBackPress);
    // this.calculateAmount();
  }

  // android back button press
  handleBackPress = () => {
    Alert.alert(
      Constants.ALERT.TITLE.INFO,
      Constants.ALERT.MESSAGE.CANCEL_ONLINE_PAYMENT,
      [
        {
          text: Constants.ALERT.BTN.YES,
          onPress: () => {
            // Actions.paymentFailure({ isPayNow: this.props.isPayNow });
            navigate('paymentFailure', { isPayNow: this.state.isPayNow })
          },
        },
        { text: Constants.ALERT.BTN.NO, onPress: () => { } },
      ],
      { cancelable: false },
    );
    return true;
  };

  // Convert 12 Digit value Of Amount
  calculateAmount = () => {
    console.log('this.props.url', this.state.url);
    url = this.state.url + 'amount=';
    let paise = 0;
    console.log('URlss  ', url);
    const { orderData } = this.state;
    if (this.state.isPayNow) {
      paise = orderData.Due_Amount * 100;
    } else {
      paise = this.state.Amount_Payable * 100;
    }
    amount = '';
    for (let i = 0; i < 12 - paise.toString().length; i++) {
      amount = amount.concat('0');
    }
    amount = amount.concat(paise);
  };

  componentWillUnmount() {
    if (this.backHandlerSubscription) {
      this.backHandlerSubscription.remove();
    }
  }

  // render Payment Webview Screen
  render() {
    return (
      <View style={{ flex: 1 }}>
        {/* {Platform.OS === 'ios' ? this._renderIosView() : this._renderWebView()} */}
        {this._renderWebView()}
      </View>
    );
  }

  // render IOS swipe Gesture
  _renderIosView = () => {
    const config = {
      velocityThreshold: 0.3,
      directionalOffsetThreshold: 80,
    };
    return (
      <GestureRecognizer
        onSwipe={direction => this.onSwipe(direction)}
        config={config}
        style={{ flex: 1 }}>
        {this._renderWebView()}
      </GestureRecognizer>
    );
  };

  // on SWIPING LEFT to RIGHT  -----iOS
  onSwipe = directions => {
    if (directions === 'SWIPE_RIGHT') {
      this.handleBackPress();
    }
  };

  //render WebView
  _renderWebView = () => {
    // Safety check for paymentDetails and redirectUrl
    const paymentDetails = this.state.paymentDetails || [];
    const hasValidPaymentDetails = Array.isArray(paymentDetails) && 
                                   paymentDetails.length > 0 && 
                                   paymentDetails[0] && 
                                   paymentDetails[0].redirectUrl;
    
    if (!hasValidPaymentDetails) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, color: 'red', textAlign: 'center', padding: 20 }}>
            Payment URL not available. Please try again.
          </Text>
        </View>
      );
    }
    
    return (
      <View style={{ flex: 1 }}>
        <WebView
          style={{ overflow: 'scroll' }}
          source={{ uri: paymentDetails[0].redirectUrl }}
          // source={{
          //   uri: `${url}${amount}${'&InvoiceNo='}${
          //     this.state.InvoiceNumber
          //   }${'&type='}${'R'}`,
          // }}

          // source={{uri:'file:///android_asset/page.html'}}
          // source={{
          //   html: `<body style="display:flex; justify-content:center;flex-direction:column;align-items:center">
          //    <h2>React native webview</h2>
          //    <h2>React native webview data transfer between webview to native</h2>
          //    <button style="color:green; height:100;width:300;font-size:30px"
          //    onclick="myFunction()">Send data to Native</button>
          //    <p id="demo"></p>
          //    <script>
          //    const data = [
          //    'Javascript',
          //    'React',
          //    'React Native',
          //    'graphql',
          //    'Typescript',
          //    'Webpack',
          //    'Node js',
          //    ];
          //    function myFunction() {
          //    window.ReactNativeWebView.postMessage("this is a test message by SANKAR")
          //    }
          //    var i, len, text;
          //    for (i = 0, len = data.length, text = ""; i < len; i++) {
          //    text += data[i] + "<br>";
          //    }
          //    document.getElementById("demo").innerHTML = text;
          //    </script>
          //    </body>`,
          //    }}
          javaScriptEnabled={true}
          ref={ref => (this.webview = ref)}
          onMessage={this.onMessage}
          onError={error => this.handleError(error)}
          // onLoadEnd={() => this.passValues()}
          onNavigationStateChange={event => this.handleNavigation(event)}
          thirdPartyCookiesEnabled={true}
          scrollEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          allowUniversalAccessFromFileURLs={true}
          injectedJavaScript={INJECTED_JAVASCRIPT}
          ignoreSslError={true}
          scalesPageToFit={true}
        />
      </View>
    );
  };

  // Pass Data to RN to Webview
  passValues = () => {
    console.log("passValues", this.state);
    const { orderData } = this.state;
    let data = {};
    if (this.state.isPayNow) {
      data = {
        InvoiceNumber: this.state.InvoiceNumber,
        UserName: orderData.UserName,
        TotalAmount: orderData.Due_Amount.toString(),
      };
    } else {
      data = {
        InvoiceNumber: this.state.InvoiceNumber,
        UserName: orderData.UserName,
        // TotalAmount: orderData.Due_Amount.toString(),
        TotalAmount: orderData.Service_Reg_Data[0].Service_Amount.toString(),
      };
    }
    console.log('RANDOM NUMBER------>', data.InvoiceNumber);
    if (!this.state.sent) {
      this.webview.postMessage(JSON.stringify(data));
      this.setState({ sent: true });
    }
  };

  //Handle Any Error Occur
  handleError = error => {
    console.log('Payment Gateway Errorr ', error);
  };

  parseQuery(queryString) {
    var query = {};
    var pairs = (queryString[0] === '?' ? queryString.substr(1) : queryString).split('&');
    for (var i = 0; i < pairs.length; i++) {
      var pair = pairs[i].split('=');
      query[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1] || '');
    }
    return query;
  }

  //Handle Navigation Event
  handleNavigation = async event => {
    console.log("**************");
    console.log("*******handleNavigation*******");
    console.log("**************");
    // console.log('Navigation Event title', event.title);
    // console.log('Navigation Event url', event.url);
    console.log('Navigation Event', event);
    // console.log("navigation probs", this.props);
    console.log('Navigation Event Url :', event.url);
    if (event.url.includes('TransactionToken') && !this.state.isPaymentSuccess) {
      this.setState({ isPaymentSuccess: true });      
      await fetch(event.url)
        .then(response => response.json())
        .then(data => {
          console.log("************Payment webview Response*************");
          console.log("Payment webview Response", data);
          console.log(event.url);
          console.log("************Payment webview Response*************");
          if (data.SuccessFlag === "true") {
            const trans_id = data.Message.tran_id;
            if (this.state.isPayNow) {
              let bodyData = this.state.postBodyData;
              bodyData.tranRef = trans_id;
              bodyData.Pay_Ref_No = trans_id;
              bodyData.Paid_Amount = this.state.Amount_Payable;
              bodyData.Zero_Payment = false;
              bodyData.Due_Amount = 0;
              console.log("bodyData web view:", bodyData);
              // Actions.onlinePaymentSuccess({
              //   isPayNow: this.props.isPayNow,
              //   postBodyData: bodyData,
              // });
              navigate('onlinePaymentSuccess', {
                isPayNow: this.state.isPayNow,
                postBodyData: bodyData,
              });
            } else {
              this.state.postBodyData.append('tranRef', trans_id);
              this.state.postBodyData.append('Pay_Ref_No', trans_id);
              this.state.postBodyData.append('Paid_Amount', this.state.Amount_Payable);
              this.state.postBodyData.append('Zero_Payment', false);
              this.state.postBodyData.append('Due_Amount', 0);
              console.log("bodyData web view else:", this.state.postBodyData);
              // Actions.onlinePaymentSuccess({
              //   isPayNow: this.props.isPayNow,
              //   postBodyData: this.props.postBodyData,
              // });
              navigate('onlinePaymentSuccess', {
                isPayNow: this.state.isPayNow,
                postBodyData: this.state.postBodyData,
              });
            }
          } else if (data.SuccessFlag === "false") {
            console.log("************Payment webview payment failure*************");
            console.log(event.url);
            console.log("************Payment webview payment failure end*************");
            // Actions.paymentFailure({ isPayNow: this.props.isPayNow });
            navigate('paymentFailure', { isPayNow: this.state.isPayNow });
          } else {
            console.log("************Payment webview payment failure rare case*************");

            // Actions.paymentFailure({ isPayNow: this.props.isPayNow });
            navigate('paymentFailure', { isPayNow: this.state.isPayNow });
          }
        })
        .catch(err => console.error(err));
    }

    // if (event.url.includes('TransactionToken')) {
    //   if (event.url.includes('TransactionToken')) {
    //     console.log('Navigation Event url', event.url);
    //     console.log('Navigation Event response su', 'Payment check --');
    //     var strUrl = event.url;


    //     // Old Payment Process
    //     // var strSplitUrl = strUrl.split('=')[3];
    //     // let getTranRef = strSplitUrl.split('%')[0]; // Transaction Reference Number

    //     //  New Payment Process
    //     // let questStringObject = {};
    //     // let stringUrlQuesryString = strUrl.split("?");
    //     // if (stringUrlQuesryString.length === 2) {
    //     //   questStringObject = this.parseQuery(stringUrlQuesryString[1]);
    //     // }
    //     // let getTranRef = questStringObject.TransactionToken;
    //     // console.log(' Transaction Number', getTranRef);
    //     // if (this.props.isPayNow) {
    //     //   let bodyData = this.props.postBodyData;
    //     //   bodyData.tranRef = getTranRef;
    //     //   bodyData.Pay_Ref_No = getTranRef;
    //     //   Actions.onlinePaymentSuccess({
    //     //     isPayNow: this.props.isPayNow,
    //     //     postBodyData: bodyData,
    //     //   });
    //     // } else {
    //     //   this.props.postBodyData.append('tranRef', getTranRef);
    //     //   this.props.postBodyData.append('Pay_Ref_No', getTranRef);
    //     //   Actions.onlinePaymentSuccess({
    //     //     isPayNow: this.props.isPayNow,
    //     //     postBodyData: this.props.postBodyData,
    //     //   });
    //     // }
    //   } else {
    //     console.log('Navigation Event response fail', event);
    //     Actions.paymentFailure({ isPayNow: this.props.isPayNow });
    //     // if (this.props.isPayNow) {
    //     //   let bodyData = this.props.postBodyData
    //     //   bodyData.tranRef = 'tytytyty'
    //     //   bodyData.Pay_Ref_No = 'tytytyty'
    //     //   Actions.onlinePaymentSuccess({
    //     //     isPayNow: this.props.isPayNow,
    //     //     postBodyData: bodyData,
    //     //   });
    //     // }
    //   }
    // }
  };

  //Cancel online payment
  _renderCancelOnlinePayment = () => {
    Alert.alert(
      Constants.ALERT.TITLE.INFO,
      Constants.ALERT.MESSAGE.CANCEL_ONLINE_PAYMENT,
      [
        {
          text: Constants.ALERT.BTN.YES,
          onPress: () => {
            // Actions.paymentFailure({ isPayNow: this.props.isPayNow });
            navigate('paymentFailure', { isPayNow: this.state.isPayNow });
          },
        },
        {
          text: Constants.ALERT.BTN.NO,
          onPress: () => { },
        },
      ],
      { cancelable: false },
    );
  };

  //Receive message from Webview to RN
  onMessage = event => {
    // console.log("message event", event);
    const { data } = event.nativeEvent;
    console.log('Payment Gateway API onMessage ::--- ', data);
  };

  // Show Customize Loading
  showLoading = () => {
    return <LoadingScreen />;
  };
}

export default PaymentWebView;
