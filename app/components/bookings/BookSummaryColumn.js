/* eslint-disable react-native/no-inline-styles */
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

class BookSummaryColumn extends Component {
  render() {
    console.log("book detail Props : ", this.props);
    console.log("probs data", this.props.data);
    if (this.props.rowData !== undefined) {
      return this._renderSubTotal();
    } else {
      return null;
    }
  }

  _renderSubTotal = () => {
    var finalTotal = 0;
    var total = this.props.collectionCharge;
    var discount = 0;
    for (var i = 0; i < this.props.rowData.length; i++) {
      total = total + this.props.rowData[i].Service_Amount;
      discount = discount + this.props.rowData[i].Service_Discount;
    }
    finalTotal = total - discount;

    return (
      <View
        style={{
          paddingVertical: 8,
          paddingHorizontal: 15,
          backgroundColor: Constants.COLOR.LAB_TOTAL_VIEW,
        }}>
        {/* {this._renderSubTotalView(discount, total)} */}
        {/* {this._renderOfferView(discount)} */}

        <View style={styles.totalView}>


          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Sub Total</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={this.props.data.bookingDetailData.Sub_Total.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>
              {this.props.data.bookingDetailData.Sub_Total.toFixed(2)}
              </Text>
            </View>
          </View>

          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Discount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={this.props.data.bookingDetailData.Discount_Amount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>{this.props.data.bookingDetailData.Discount_Amount.toFixed(2)}</Text>
            </View>
          </View>
          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Net Amount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={this.props.data.bookingDetailData.Net_Amount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>
                {this.props.data.bookingDetailData.Net_Amount.toFixed(2)}
              </Text>
            </View>
          </View>
          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>VAT Amount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html=
              /> */}
              <Text style={styles.cartItemText}>
                {this.props.data.bookingDetailData.VAT_Amount.toFixed(2)}
              </Text>
            </View>
          </View>
          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Total Bill Amount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={this.props.data.bookingDetailData.Total_Bill_Amount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>
                {this.props.data.bookingDetailData.Total_Bill_Amount.toFixed(2)}
              </Text>
            </View>
          </View>

          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Patient Amount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={this.props.data.bookingDetailData.Patient_Amount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>
                {this.props.data.bookingDetailData.Patient_Amount.toFixed(2)}
              </Text>
            </View>
          </View>



          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Medical Aid Amount</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={this.props.data.bookingDetailData.Guar_Amount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>
                {this.props.data.bookingDetailData.Guar_Amount.toFixed(2)}
              </Text>
            </View>
          </View>         
          {
            this.props.data.bookingDetailData.Offer_Amount && this.props.data.bookingDetailData.Offer_Amount > 0 ? <View style={styles.subTotalView}>
              <Text style={styles.subTotalText}>Offer</Text>
              <View style={styles.cartItemText}>
                {/* <HTML
                  baseFontStyle={styles.cartItemText}
                  html={'- ' + this.props.data.bookingDetailData.Offer_Amount.toFixed(2)}
                /> */}
                <Text style={styles.cartItemText}>
                  {'- ' + this.props.data.bookingDetailData.Offer_Amount.toFixed(2)}
                </Text>
              </View>
            </View> : null
          }

          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Amount Paid</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={this.props.currency + ' ' + this.props.data.bookingDetailData.Paid_Amount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>
                {this.props.currency + ' ' + this.props.data.bookingDetailData.Paid_Amount.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  _renderSubTotalView = (discount, total) => {
    if (
      discount !== null &&
      discount !== '' &&
      discount !== 0 &&
      discount !== '0'
    ) {
      return (
        <View style={[styles.totalView]}>
          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>SubTotal</Text>
            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={this.props.currency + ' ' + total.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>
                {this.props.currency + ' ' + total.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      );
    } else {
      return <View />;
    }
  };
  _renderOfferView = discount => {
    if (
      discount !== null &&
      discount !== '' &&
      discount !== 0 &&
      discount !== '0'
    ) {
      return (
        <View style={[styles.totalView]}>
          <View style={styles.subTotalView}>
            <Text style={styles.subTotalText}>Offer</Text>

            <View style={styles.cartItemText}>
              {/* <HTML
                baseFontStyle={styles.cartItemText}
                html={'- ' + this.props.currency + ' ' + discount.toFixed(2)}
              /> */}
              <Text style={styles.cartItemText}>{'- ' + this.props.currency + ' ' + discount.toFixed(2)}</Text>
            </View>
          </View>
        </View>
      );
    } else {
      return <View />;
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
});

export default BookSummaryColumn;
