/*************************************************
 * SukraasLIS
 * @exports
 * @class TrendsScreen.js
 * @extends Component
 * Created by Kishore on 10/07/2020
 * Copyright © 2020 SukraasLIS. All rights reserved.
 *************************************************/
'use strict';
import React, {Component} from 'react';
import {
  Text,
  View,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import Constants from '../../util/Constants';
import Utility from '../../util/Utility';
import {LineChart} from 'react-native-chart-kit';
// import {Actions} from 'react-native-router-flux';
import ButtonBack from '../common/ButtonBack';
import PropTypes from 'prop-types';
import Orientation from 'react-native-orientation-locker';
import {Rect, Text as TextSVG, Svg} from 'react-native-svg';
import {nativationPop} from '../../rootNavigation';
const arrdata = {
  labels: [],

  datasets: [
    {
      data: [],
    },
    {
      data: [],
      strokeWidth: 2,
      color: (opacity = 1) => 'rgba(34,139,34, 1)',
      withDots: false,
    },
    {
      data: [],
      strokeWidth: 2,
      color: (opacity = 1) => 'rgba(255,0,0, 1)',
      withDots: false,
    },
  ],
};
const chartConfig = {
  backgroundColor: 'black ',
  backgroundGradientFrom: 'white',
  backgroundGradientTo: 'white',
  decimalPlaces: 1,
  fontSize: 6,

  color: (opacity = 2) => `rgba(0, 0, 0, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  propsForDots: {
    r: '2',
    strokeWidth: '8',
    stroke: 'blue',
  },
};
const deviceHeight = Utility.isiPhoneX()
  ? Constants.SCREEN_SIZE.PLUS_SIZE
  : Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;

export default class FullChart extends Component {
  static PropTypes = {
    Data: PropTypes.object,
    ChartConfig: PropTypes.object,
    decimalDigits: PropTypes.object,
  };
  constructor(props) {
    super(props);
    this.state = {
      backbtnPressed: false,
      tooltipPos: {
        x: 0,
        y: 0,
        visible: false,
        value: 0,
      },
      dimensions: Dimensions.get('window'),
    };
    this.dimensionsChangeHandler = null;
  }
  componentWillMount() {
    // Add dimensions change listener for orientation changes
    this.dimensionsChangeHandler = Dimensions.addEventListener(
      'change',
      ({window}) => {
        this.setState({dimensions: window});
      },
    );

    Orientation.getOrientation((orientation) => {
      if (orientation === 'PORTRAIT' || orientation === 'PORTRAITUPSIDEDOWN') {
        Orientation.lockToLandscape();
      }
    });
    Orientation.addOrientationListener(this._orientationDidChange);
  }

  _orientationDidChange = orientation => {
    if (orientation === 'LANDSCAPE-LEFT' || orientation === 'LANDSCAPE-RIGHT') {
      // Handle landscape orientation
    } else {
      // Handle portrait orientation
    }
  };

  componentWillUnmount() {
    // Remove dimensions change listener
    if (this.dimensionsChangeHandler) {
      this.dimensionsChangeHandler.remove();
    }

    Orientation.lockToPortrait();
    // Remember to remove listener
    Orientation.removeOrientationListener(this._orientationDidChange);
  }
  render() {
    arrdata.labels = this.props?.route?.params?.Data?.map(value => value.Date);
    arrdata.datasets[0].data = this.props?.route?.params?.Data?.map(
      value => value.Result,
    );
    arrdata.datasets[1].data = arrdata.datasets[0].data.map(
      value => this.props?.route?.params?.ServiceValue?.To_Value,
    );
    arrdata.datasets[2].data = arrdata.datasets[0].data.map(
      value => this.props?.route?.params?.ServiceValue.From_Value,
    );
    if (arrdata.datasets[0].data.length < 5) {
      arrdata.datasets[1].data = [
        ...arrdata.datasets[1].data,
        // this.props?.route?.params?.ServiceValue.To_Value,
        // this.props?.route?.params?.ServiceValue.To_Value,
        // this.props?.route?.params?.ServiceValue.To_Value,
        // this.props?.route?.params?.ServiceValue.To_Value,
        // this.props?.route?.params?.ServiceValue.To_Value,
      ];
      arrdata.datasets[2].data = [
        ...arrdata.datasets[2].data,
        // this.props?.route?.params?.ServiceValue.From_Value,
        // this.props?.route?.params?.ServiceValue.From_Value,
        // this.props?.route?.params?.ServiceValue.From_Value,
        // this.props?.route?.params?.ServiceValue.From_Value,
        // this.props?.route?.params?.ServiceValue.From_Value,
      ];
    }
    let maxIndex = arrdata.datasets[0].data.indexOf(
      Math.max(...arrdata.datasets[0].data),
    );
    let minIndex = arrdata.datasets[0].data.indexOf(
      Math.min(...arrdata.datasets[0].data),
    );
    let dataSets = arrdata.datasets[0].data;
    
    // Get current dimensions for responsive chart
    const currentWidth = this.state.dimensions.width;
    const currentHeight = this.state.dimensions.height;
    const chartWidth = Math.max(currentWidth, currentHeight) - 20; // Use larger dimension for landscape
    const labelOffset = -22; // Fixed spacing for landscape mode
    
    console.log('device width: ', deviceWidth);
    return (
      <View style={styles.mainContainer}>
        {arrdata.datasets[0].data.length >= 2 ? (
          <View style={{flex: 1, height: '100%', width: '100%', alignItems: 'center'}}>
            <ScrollView
              horizontal={true}
              contentContainerStyle={
                {
                  // alignItems: 'center',
                  // margin: 'auto',
                  // backgroundColor: 'green',
                }
              }>
              <LineChart
                // renderDotContent={({x, y, index}) => {
                //   return (
                //     <View key={index}>
                //       <Svg>
                //         <Rect x={x - 15} y={y + 10} width="20" height="20" />
                //         <TextSVG
                //           x={x + 10}
                //           y={y + 17}
                //           fill="black"
                //           fontSize="14"
                //           fontWeight="bold"
                //           textAnchor="middle">
                //           {dataSets[index]}
                //         </TextSVG>
                //       </Svg>
                //     </View>
                //   );
                // }}
                renderDotContent={({x, y, indexData}) => {
                  return (
                    <View
                      style={{
                        // height: 24,
                        // width: 24,
                        position: 'absolute',
                        top: y + labelOffset, // <--- Responsive spacing based on orientation
                        left: x, // <--- width / 2
                      }}>
                      <Text style={{fontWeight: 'bold'}}>{indexData}</Text>
                    </View>
                  );
                }}
                style={styles.chartStyles}
                data={arrdata}
                // width={arrdata.datasets[0].data.length * 120}
                width={chartWidth}
                height={200}
                getDotColor={(dataPoint, dataPointIndex) => {
                  return '#0936EE';
                }}
                getDotProps={(value, index) => {
                  return {
                    strokeWidth: '4',
                    r: '6',
                  };
                }}
                chartConfig={{
                  backgroundColor: 'white ',
                  backgroundGradientFrom: 'white',
                  backgroundGradientTo: 'white',
                  decimalPlaces: this.props?.route?.params?.decimalDigits,
                  fontSize: 2,
                  color: (opacity = 2) => `rgba(0, 0, 0, ${opacity})`,
                  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                  style: {marginLeft: 20},
                }}
                withDots={true}
                segments={0}
                withShadow={false}
                withInnerLines={true}
                withOuterLines={false}
                fromZero={true}
                // bezier
              />
            </ScrollView>
          </View>
        ) : (
          <View style={{alignItems: 'center', flex: 1}}>
            <LineChart
              // renderDotContent={({x, y, index}) => {
              //   return (
              //     <View>
              //       <Svg>
              //         <Rect x={x - 15} y={y + 10} width="20" height="20" />
              //         <TextSVG
              //           x={x + 10}
              //           y={y + 17}
              //           fill="black"
              //           fontSize="14"
              //           fontWeight="bold"
              //           textAnchor="middle">
              //           {dataSets[index]}
              //         </TextSVG>
              //       </Svg>
              //     </View>
              //   );
              // }}
              renderDotContent={({x, y, indexData}) => {
                return (
                  <View
                    style={{
                      // height: 24,
                      // width: 24,
                      position: 'absolute',
                      top: y + labelOffset, // <--- Responsive spacing based on orientation
                      left: x, // <--- width / 2
                    }}>
                    <Text style={{fontWeight: 'bold'}}>{indexData}</Text>
                  </View>
                );
              }}
              style={styles.chartStyles}
              data={arrdata}
              // width={arrdata.datasets[0].data.length * 120}
              // width={deviceHeight / 2}
              width={chartWidth}
              height={200}
              getDotColor={(dataPoint, dataPointIndex) => {
                return '#0936EE';
              }}
              getDotProps={(value, index) => {
                return {
                  strokeWidth: '4',
                  r: '6',
                };
              }}
              chartConfig={{
                backgroundColor: 'white ',
                backgroundGradientFrom: 'white',
                backgroundGradientTo: 'white',
                decimalPlaces: this.props?.route?.params?.decimalDigits,
                fontSize: 6,
                color: (opacity = 2) => `rgba(0, 0, 0, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                style: {marginLeft: 20},
              }}
              withDots={true}
              segments={0}
              withShadow={false}
              withInnerLines={true}
              withOuterLines={false}
              fromZero={true}

              // bezier
            />
          </View>
        )}
        <View style={styles.backButton}>
          <TouchableOpacity
            disabled={this.state.backbtnPressed}
            onPress={() => {
              this.setState({
                backbtnPressed: true,
              });
              // Actions.pop();
              nativationPop();
              setTimeout(() => {
                this.setState({
                  backbtnPressed: false,
                });
              }, 1000);
            }}>
            <ButtonBack />
          </TouchableOpacity>
        </View>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  bodyContainer: {
    flex: 1,
  },
  chartStyles: {
    marginTop: deviceHeight / 14,
    // transform: [{ rotate: '90deg' }],
    marginBottom: deviceHeight / 55,
    marginHorizontal: 'auto',
    marginVertical: 'auto',
    alignSelf: 'center',
    justifyContent: 'center',
    // alignSelf: 'center',
  },
  backButton: {
    flexDirection: 'column',
    margin: 10,
    alignSelf: 'flex-start',
  },
});
