import React, {Component} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Image,
  Dimensions,
} from 'react-native';
import PropTypes from 'prop-types';
// import {Actions} from 'react-native-router-flux';
import Constants from '../../util/Constants';
import Utility from '../../util/Utility';
import {getNotificationCount} from '../../actions/NotificationActions';
import {
  getPromotionDetails,
  getOfferDetails,
} from '../../actions/DashboardAction';
import {getTipsDetails} from '../../actions/TipsAction';

import {bindActionCreators} from 'redux';
import {connect} from 'react-redux';
// import { dashboardTabBarStyles as styles } from '../../styles';
import { navigate } from '../../rootNavigation';

const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;

class DashboardTabBar extends Component {
  static propTypes = {
    getNotificationCount: PropTypes.func,
    mobileNo: PropTypes.string,
  };
  constructor(props) {
    super(props);
  }

  componentDidMount() {
    this.getNotificationCountAPI();

    if (this.timer === undefined) {
      this.timer = setInterval(() => this.getNotificationCountAPI(), 1000 * 30);
    } else {
      clearInterval(this.timer);
    }
  }

  async getNotificationCountAPI() {
    this.props.getNotificationCount(this.props.mobileNo);
  }

  componentWillUnmount() {
    clearInterval(this.timer);
  }

  render() {
    const state = this.props.navigation.getState();
    const activeTabIndex = state.index;

    return (
      <View style={styles.mainContainer}>
        <TouchableOpacity
          style={styles.bodyContainer}
          onPress={() => {
            // Actions.offerTab({updatePackage: true});
            navigate('offerTab', {
              updatePackage: true,
            });
          }}>
          <View
            style={[
              styles.imageBackground,
              activeTabIndex === 0
                // ? {backgroundColor: '#D58303'}
                ? { backgroundColor: Constants.COLOR.TAB_ACTIVE_COLOR }
                : {backgroundColor: Constants.COLOR.TAB_INACTIVE_COLOR},
            ]}>
            {this._displayOfferImage(activeTabIndex)}
          </View>

          <Text style={styles.label}>Package Offer</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bodyContainer}
          onPress={() => {
            this.props.getPromotionDetails();
            // Actions.promotionTab();
            navigate('promotionTab');
          }}>
          <View
            style={[
              styles.imageBackground,
              activeTabIndex === 1
                // ? {backgroundColor: '#D58303'}
                ? { backgroundColor: Constants.COLOR.TAB_ACTIVE_COLOR }
                : {backgroundColor: Constants.COLOR.TAB_INACTIVE_COLOR},
            ]}>
            {this._displayPromotionImage(activeTabIndex)}
          </View>
          <Text style={styles.label}>Promotion</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bodyContainer}
          onPress={() => {
            this.props.getTipsDetails(callback => {});
            // Actions.tipsTab();
            navigate('tipsTab');
          }}>
          <View
            style={[
              styles.imageBackground,
              activeTabIndex === 2
                // ? {backgroundColor: '#D58303'}
                ? { backgroundColor: Constants.COLOR.TAB_ACTIVE_COLOR }
                : {backgroundColor: Constants.COLOR.TAB_INACTIVE_COLOR},
            ]}>
            {this._displayTipsImage(activeTabIndex)}
          </View>
          <Text style={styles.label}>Health Tips</Text>
        </TouchableOpacity>
      </View>
    );
  }
  _displayOfferImage = index => {
    return index === 0 ? (
      <Image
        style={[styles.avatar, {}]}
        resizeMode="contain"
        source={require('../../images/offerWhite.png')}
      />
    ) : (
      <Image
        style={[styles.avatar, {}]}
        resizeMode="contain"
        source={require('../../images/offerBlack.png')}
      />
    );
  };
  _displayPromotionImage = index => {
    return index === 1 ? (
      <Image
        style={[styles.avatar, {}]}
        resizeMode="contain"
        source={require('../../images/promotionWhite.png')}
      />
    ) : (
      <Image
        style={[styles.avatar, {}]}
        resizeMode="contain"
        source={require('../../images/promotionBlack.png')}
      />
    );
  };
  _displayTipsImage = index => {
    return index === 2 ? (
      <Image
        style={[styles.avatar, {}]}
        resizeMode="contain"
        source={require('../../images/tipsWhite.png')}
      />
    ) : (
      <Image
        style={[styles.avatar, {}]}
        resizeMode="contain"
        source={require('../../images/tipsBlack.png')}
      />
    );
  };
}

const mapStateToProps = (state, props) => {
  //props can be called as ownProps
  const {
    configState: {mobileNo},
  } = state;

  return {
    mobileNo,
  };
};

const mapDispatchToProps = dispatch => {
  return bindActionCreators(
    {
      getNotificationCount,
      getPromotionDetails,
      getTipsDetails,
      getOfferDetails,
    },
    dispatch,
  );
};

export default connect(
  mapStateToProps,
  mapDispatchToProps,
)(DashboardTabBar);

const styles = StyleSheet.create({
  mainContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: `${Constants.COLOR.THEME_COLOR}`,
  },
  bodyContainer: {
    // borderTopColor: `${Constants.COLOR.THEME_COLOR}00`,
    borderTopColor: '#00000020',
    borderTopWidth: 1,
    backgroundColor: Constants.COLOR.THEME_COLOR,
    flex: 1,
    justifyContent: 'center',
    paddingTop: 30,
  },
  imageBackground: {
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 5,
    alignSelf: 'center',
  },
  avatar: {
    width: deviceHeight / 25,
    height: deviceHeight / 25,
  },
  label: {
    alignSelf: 'center',
    color: 'white',
    paddingVertical: 8,
    fontSize: 14,
  },
});
