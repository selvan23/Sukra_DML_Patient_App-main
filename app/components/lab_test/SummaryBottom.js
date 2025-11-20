/*************************************************
 * SukraasLIS
 * @exports
 * @class CashPaymentSuccess.js
 * @extends Component
 * Created by Shiva Sankar on 01/07/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/

'use strict';
import React, { Component } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import Constants from '../../util/Constants';
// import HTML from 'react-native-render-html';

class SummaryBottom extends Component {
  render() {
    return this._renderSubTotal();
  }

  _renderSubTotal = () => {
    console.log("rendersubtotal bottom props", this.props); 
    const { cartAmount = 0, data = 0, totalVatAmount = 0, totalBillAmount = 0, totalMedicalAidAmount = 0, patientDue = 0, discountAmount = 0, netAmount = 0, source = null } = this.props;
    let size = Object.keys(data).length;
    const subTotal = parseFloat(cartAmount);
    // let payableAmount = totalBillAmount - totalMedicalAidAmount;
    let payableAmount = patientDue;

    console.log("rendersubtotal bottom ", size, payableAmount, data);

    if (size > 0) {
      const couponPercentage = data.Offer_Percentage;
      // const couponAmount = (payableAmount * couponPercentage) / 100;
      // payableAmount = payableAmount - couponAmount;
      const couponAmount = (patientDue * couponPercentage) / 100;
      payableAmount = patientDue - couponAmount.toFixed(2);
      return (
        <View>
          <View style={[styles.totalView]}>
            <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>
                SubTotal
              </Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={subTotal.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{subTotal.toFixed(2)}</Text>
              </View>
            </View>
            <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>Discount</Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={discountAmount.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{discountAmount.toFixed(2)}</Text>
              </View>
            </View>

            <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>Net Amount</Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={netAmount.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{netAmount.toFixed(2)}</Text>
              </View>
            </View>
            <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>VAT Amount</Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={totalVatAmount.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{totalVatAmount.toFixed(2)}</Text>
              </View>
            </View>
            <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>Total Bill Amount</Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={totalBillAmount.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{totalBillAmount.toFixed(2)}</Text>
              </View>
            </View>
            <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>Patient Amount</Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={patientDue.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{patientDue.toFixed(2)}</Text>
           
              </View>
            </View>

            <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>Medical Aid Amount</Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={totalMedicalAidAmount.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{totalMedicalAidAmount.toFixed(2)}</Text>
              </View>
            </View>
          </View>
          <View style={[styles.totalView]}>
            <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>
                {`${data.Coupon_Code}${'('}${data.Offer_Percentage}${'%)'}`}
              </Text>

              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={'- ' + couponAmount.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{'- ' + couponAmount.toFixed(2)}</Text>
              </View>
            </View>
          </View>
          <View style={styles.totalView}>
            <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>
                Net Payable Amount
              </Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={this.props.currency + ' ' + payableAmount.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{this.props.currency + ' ' + payableAmount.toFixed(2)}</Text>
              </View>
            </View>
          </View>

          {
            source == "onlineSuccessPage" ? <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>
                Amount Paid
              </Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={this.props.currency + ' ' + payableAmount.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{this.props.currency + ' ' + payableAmount.toFixed(2)}</Text>
              </View>
            </View> : null
          }
        </View>
      );
    } else {
      return (
        <View style={styles.totalView}>
          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Sub Total</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={subTotal.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>{subTotal.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Discount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={discountAmount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>{discountAmount.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Net Amount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={netAmount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>{netAmount.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>VAT Amount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={totalVatAmount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>{totalVatAmount.toFixed(2)}</Text>
            </View>
          </View>
          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Total Bill Amount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={totalBillAmount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>{totalBillAmount.toFixed(2)}</Text>
            </View>
          </View>
          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Patient Amount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={patientDue.toFixed(2)}
              /> */}
        
              <Text style={styles.cartItemText}>{patientDue.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Medical Aid Amount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={totalMedicalAidAmount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>{totalMedicalAidAmount.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>
              Net Payable Amount
            </Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={this.props.currency + ' ' + payableAmount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>{this.props.currency + ' ' + payableAmount.toFixed(2)}</Text>
            </View>
          </View>

          {
            source == "onlineSuccessPage" ? <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>
                Amount Paid
              </Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={this.props.currency + ' ' + payableAmount.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>{this.props.currency + ' ' + payableAmount.toFixed(2)}</Text>
              </View>
            </View> : null
          }

        </View>
      );
    }
  };
}

const styles = StyleSheet.create({
  totalView: {
    backgroundColor: Constants.COLOR.LAB_TOTAL_VIEW,
    // height: 50,
  },
  subTotalText: {
    flex: 1,
    // color: Constants.COLOR.LAB_SUB_TOTAL_FONT,
    fontSize: Constants.FONT_SIZE.M,
    alignSelf: 'flex-end',
    textAlign: 'right',
    alignContent: 'flex-end',
    alignItems: 'flex-end',
  },
  subTotalView: {
    // flex: 2,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cartItemText: {
    flex: 1,
    // width: 100,
    alignContent: 'flex-end',
    alignItems: 'flex-end',
    alignSelf: 'flex-end',
    fontSize: Constants.FONT_SIZE.M,
    color: Constants.COLOR.LAB_SUB_TOTAL_FONT,
    // color: Constants.COLOR.LAB_CART_ITEM_FONT,
  },
  // totalView: {
  //   backgroundColor: Constants.COLOR.LAB_TOTAL_VIEW,
  //   // height: 50,
  // },
  // subTotalText: {
  //   flex: 1,
  //   color: Constants.COLOR.LAB_SUB_TOTAL_FONT,
  //   fontSize: Constants.FONT_SIZE.M,
  //   alignSelf: 'flex-end',
  //   marginRight: 20,
  // },
  // subTotalView: {
  //   flex: 1,
  //   flexDirection: 'row',
  //   justifyContent: 'flex-end',
  //   // flexDirection: 'column',
  //   // justifyContent: 'flex-end',
  // },
  // cartItemText: {
  //   margin: 15,
  //   fontSize: Constants.FONT_SIZE.M,
  //   color: Constants.COLOR.LAB_CART_ITEM_FONT,
  // },
});

export default SummaryBottom;
