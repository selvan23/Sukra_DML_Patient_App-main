import React, { useState, useRef, useEffect } from 'react';
import {NavigationContainer} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import {Text, BackHandler, ToastAndroid} from 'react-native';

import TabIcon from './util/TabIcon';

import SplashScreen from './components/SplashScreen';
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import VerificationScreen from './components/VerificationScreen';
import SetPasswordScreen from './components/SetPasswordScreen';
import PromotionScreen from './components/dashboard/PromotionScreen';
import OfferScreen from './components/dashboard/OfferScreen';
import TipsScreen from './components/dashboard/TipsScreen';
import BookingsScreen from './components/bookings/BookingsScreen';
import LabTestScreen from './components/lab_test/LabTestScreen';
import TrendsScreen from './components/test_trends/TrendsScreen';
import SettingsScreen from './components/settings/SettingsScreen';
import BookingDetailsScreen from './components/bookings/BookingDetailsScreen';

import NavBar from './components/common/NavigationBar';
import ManageUsersScreen from './components/settings/ManageUsersScreen';
import LabTestSummary from './components/lab_test/LabTestSummary';
import LabTestSearch from './components/lab_test/LabTestSearch';
import DashboardTabBar from './components/dashboard/DashboardTabBar';
import AddUsersScreen from './components/AddUsersScreen';
import LabTestPaymentDetails from './components/lab_test/LabTestPaymentDetails';
import OnlinePaymentSuccess from './components/payment/OnlinePaymentSucess';
import CashPaymentSuccess from './components/payment/CashPaymentSuccess';
import QRScanner from './components/bookings/QRScanner';

import ManageAddressScreen from './components/settings/ManageAddressScreen';
import AddAddressScreen from './components/AddAddressScreen';
import PatientInfo from './components/lab_test/PatientInfo';
import calender from './components/lab_test/Calender';

import ContactUsScreen from './components/settings/ContactUsScreen';
import ProfileScreen from './components/navigation_bar/ProfileScreen';
import SOSScreen from './components/navigation_bar/SOSScreen';
import NotificationScreen from './components/navigation_bar/NotificationScreen';
import UploadPrescriptionScreen from './components/lab_test/UploadPrescriptionScreen';
import LocationScreen from './components/LocationScreen';
import AboutScreen from './components/settings/AboutScreen';
import TipsListRow from './components/dashboard/TipsListRow';
import ManageBranchScreen from './components/settings/ManageBranchScreen';

import OfflineNotice from '../app/components/common/OfflineNotice';

import FullChart from './components/test_trends/Fullchart';
import TableTestReport from './components/test_trends/TableTestReport';
import PdfReport from './components/bookings/PdfReport';
import PaymentWebView from './components/payment/PaymentWebView';
import PaymentFailure from './components/payment/PaymentFailure';
import TermsAndConditionScreen from './components/TermsAndConditionScreen';
import ZoomImageScreen from './components/bookings/ZoomImageScreen';
import BottomBar from './components/common/BottomBar';
import {SafeAreaView} from 'react-native-safe-area-context';
import {View} from 'react-native';
import {navigationRef} from './rootNavigation';
import Constants from './util/Constants';

import bookingTabIcon from './images/bottomTabIcons/bookings_0.png';
import bookingTabIconActive from './images/bottomTabIcons/bookings_1.png';
import dashBoardTabIcon from './images/bottomTabIcons/dashboard_0.png';
import dashBoardTabIconActive from './images/bottomTabIcons/dashboard_1.png';
import labTabIcon from './images/bottomTabIcons/lab_0.png';
import labTabIconActive from './images/bottomTabIcons/lab_1.png';
import testTrendsTabIcon from './images/bottomTabIcons/trends_0.png';
import testTrendsTabIconActive from './images/bottomTabIcons/trends_1.png';
import settingsTabIcon from './images/bottomTabIcons/settings_0.png';
import settingsTabIconActive from './images/bottomTabIcons/settings_1.png';

import offerTabIcon from './images/offerWhite.png';
import offerTabIconActive from './images/offerBlack.png';
import promotionTabIcon from './images/promotionWhite.png';
import promotionTabIconActive from './images/promotionBlack.png';
import tipsTabIcon from './images/tipsWhite.png';
import tipsTabIconActive from './images/tipsBlack.png';

const Stack = createNativeStackNavigator();
const BottomTab = createBottomTabNavigator();
const TopTab = createMaterialTopTabNavigator();

const PromotionTabComponent = () => (
  <>
    <Stack.Navigator
      initialRouteName="promotionScreen"
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
      }}>
      <Stack.Screen
        key={'promotionScreen'}
        name="promotionScreen"
        component={PromotionScreen}
      />
    </Stack.Navigator>
  </>
);

const dashboardTabArray = [
  {
    name: 'Package Offer',
    component: OfferScreen,
    image: offerTabIcon,
    activeImage: offerTabIconActive,
    id: 'offerTab',
    isShowNavBar: false,
  },
  {
    name: 'Promotion',
    component: PromotionScreen,
    // component: PromotionTabComponent,
    id: 'promotionTab',
    image: promotionTabIcon,
    activeImage: promotionTabIconActive,
    isShowNavBar: false,
  },
  {
    name: 'Health Tips',
    component: TipsScreen,
    id: 'tipsTab',
    image: promotionTabIcon,
    activeImage: promotionTabIconActive,
    isShowNavBar: false,
  },
];

const DashboardGroupScreen = props => {
  return (
    <>
      <TopTab.Navigator
        initialRouteName="offerTab"
        {...props}
        tabBar={props => <DashboardTabBar {...props} />}
        tabBarPosition={'top'}
        screenOptions={{
          lazy: true,
        }}>
        {dashboardTabArray.map((item, index) => (
          <TopTab.Screen
            key={index}
            name={item.id}
            component={item.component}
          />
        ))}
      </TopTab.Navigator>
    </>
  );
};

const homeTabArray = [
  {
    name: 'Bookings',
    component: BookingsScreen,
    image: bookingTabIcon,
    activeImage: bookingTabIconActive,
    id: 'bookingsTab',
    isShowNavBar: true,
    // isShowLocation: true,
  },
  {
    name: 'Lab Test',
    component: PatientInfo,
    image: labTabIcon,
    activeImage: labTabIconActive,
    id: 'labTestTab',
    isShowNavBar: true,
    isShowLocation: true,
  },
  {
    name: 'Dashboard',
    // component: () => <><Text>Dashboard</Text></>,
    component: DashboardGroupScreen,
    image: dashBoardTabIcon,
    activeImage: dashBoardTabIconActive,
    id: 'homeScreenTab',
    isShowNavBar: true,
  },
  {
    name: 'Test Trends',
    // component: () => <><Text>Test Trends</Text></>,
    component: TrendsScreen,
    image: testTrendsTabIcon,
    activeImage: testTrendsTabIconActive,
    id: 'trendsTab',
    isShowNavBar: true,
    isShowLocation: true,
  },
  {
    name: 'Settings',
    // component: () => <><Text>Settings</Text></>,
    // component: SettingsGroupScreen,
    component: SettingsScreen,
    image: settingsTabIcon,
    activeImage: settingsTabIconActive,
    id: 'SettingsTab',
    isShowNavBar: true,
    isShowLocation: true,
  },
];

const HomeTabBarNestedRoutes = props => (
  <>
    <BottomTab.Navigator
      initialRouteName="labTestTab"
      {...props}
      tabBar={props => (
        <BottomBar
          {...props}
          activeTintColor={Constants.COLOR.THEME_COLOR}
          inactiveTintColor={'#000000'}
          activeBackgroundColor={'white'}
          inactiveBackgroundColor={'white'}
          showLabel={true}
        />
      )}
      screenOptions={{
        lazy: true,
      }}>
      {/* <BottomTab.Group> */}
      {homeTabArray.map((item, index) => (
        <BottomTab.Screen
          key={index}
          name={item.id}
          {...props}
          component={item.component}
          options={{
            header: props => (
              <NavBar
                {...props}
                isShowNavBar={item.isShowNavBar}
                isShowLocation={item.isShowLocation}
                title={item.name}
              />
            ),
          }}
        />
      ))}
      {/* </BottomTab.Group> */}
    </BottomTab.Navigator>
  </>
);

// Old useGlobalBackHandler function removed - using useBackHandler hook instead








    //     // If we can't go back in React Navigation, let native Android handle it
    //     // The native MainActivity.kt will show "Tap once again to exit" and handle app exit
    //     console.log('� BackHandler: At root screen, letting native handler take over');
    //     return false; // Let native handler deal with double-tap to exit
    //   } catch (error) {
    //     console.log('🔴 BackHandler error:', error);
    //     return false; // Let native handler deal with it
    //   }
    // };





const App = () => {
  // Global back handler for proper navigation
  const backPressCountRef = useRef(0);
  
  useEffect(() => {
    console.log('🟢 Setting up global BackHandler for Android hardware back button');
    console.log('🔧 NavigationRef available:', !!navigationRef);
    console.log('🔧 NavigationRef isReady:', navigationRef?.isReady?.());
    console.log('🔧 BackHandler available:', !!BackHandler);
    console.log('🔧 BackHandler.addEventListener available:', typeof BackHandler.addEventListener);
    
    const onBackPress = () => {
      console.log('🔴 === ANDROID HARDWARE BACK BUTTON PRESSED ===');
      console.log('⏰ Timestamp:', new Date().toLocaleTimeString());
      console.log('🔧 NavigationRef available:', !!navigationRef);
      console.log('🔧 NavigationRef isReady:', navigationRef?.isReady?.());
      
      // Always return true to prevent default behavior initially
      // We'll handle the logic and decide whether to exit or not
      
      if (navigationRef && navigationRef.isReady()) {
        const currentRoute = navigationRef.getCurrentRoute();
        console.log('📍 Current route:', currentRoute?.name);
        console.log('🔙 Can go back?', navigationRef.canGoBack());
        
        // Check if we can go back in the navigation stack
        if (navigationRef.canGoBack()) {
          console.log('⬅️ Going back in navigation stack');
          navigationRef.goBack();
          return true; // Prevent default behavior
        } else {
          // We're at the root screen - handle double tap to exit
          console.log('🏠 At root screen - handling double tap to exit');
          console.log('🔢 Current back press count:', backPressCountRef.current);
          
          if (backPressCountRef.current === 0) {
            backPressCountRef.current += 1;
            console.log('1️⃣ First back press - showing toast and starting timer');
            ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);

            setTimeout(() => {
              console.log('⏰ Timer expired - resetting back press count to 0');
              backPressCountRef.current = 0;
            }, 2000);

            return true; // Prevent exit on first press
          } else {
            console.log('2️⃣ Second back press - exiting app now');
            BackHandler.exitApp();
            return true;
          }
        }
      } else {
        console.log('❌ Navigation not ready yet - preventing default behavior anyway');
        // Even if navigation isn't ready, prevent the default exit behavior
        // and show a toast to let user know we're handling it
        ToastAndroid.show('App is loading, please wait...', ToastAndroid.SHORT);
        return true; // Prevent default behavior
      }
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    console.log('✅ BackHandler registered successfully:', !!backHandler);
    
    return () => {
      console.log('🧹 Removing global BackHandler');
      if (backHandler) {
        backHandler.remove();
      }
    };
  }, [navigationRef]);

  // Simple test BackHandler to verify it's working
  useEffect(() => {
    console.log('🧪 Setting up TEST BackHandler');
    const testHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      console.log('🧪 TEST: Back button pressed!');
      return false; // Let the main handler take over
    });
    
    return () => {
      console.log('🧪 Removing TEST BackHandler');
      testHandler.remove();
    };
  }, []);

  return (
    <>
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: 'white',
        }}>
        <NavigationContainer ref={navigationRef}> 
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              gestureEnabled: true,
              fullScreenGestureEnabled: true,
            }}>
            <Stack.Screen name="splashScreen" component={SplashScreen} />
            <Stack.Screen name="LoginScreen" component={LoginScreen} />
            <Stack.Screen name="RegisterScreen" component={RegisterScreen} />
            <Stack.Screen name={'Calender'} component={calender} />
            <Stack.Screen
              name={'verificationScreen'}
              component={VerificationScreen}
            />
            <Stack.Screen
              name={'SetPasswordScreen'}
              component={SetPasswordScreen}
            />
            <Stack.Screen
              name={'addUsersScreen'}
              component={AddUsersScreen}
              options={{
                headerShown: true,
                header: props => <NavBar {...props} isShowNavBar={true} />,
              }}
              isShowLocation={false}
            />

            <Stack.Screen
              name={'addAddressScreen'}
              component={AddAddressScreen}
              options={{
                headerShown: true,
                header: props => <NavBar {...props} isShowNavBar={true} />,
              }}
              isShowLocation={false}
            />

            <Stack.Screen
              name={'ProfileScreen'}
              component={ProfileScreen}
              hideNavBar={true}
              isShowNavBar={false}
            />
            <Stack.Screen
              name={'SOSScreen'}
              component={SOSScreen}
              options={{
                headerShown: true,
                header: props => <NavBar {...props} isShowNavBar={true} />,
              }}
              isShowLocation={false}
            />
            <Stack.Screen
              name={'TipsListRow'}
              component={TipsListRow}
              options={{
                headerShown: true,
                header: props => <NavBar {...props} isShowNavBar={true} />,
              }}
              isShowLocation={false}
            />
            <Stack.Screen
              name={'manageBranchScreen'}
              component={ManageBranchScreen}
              options={{
                headerShown: true,
                header: props => (
                  <NavBar
                    {...props}
                    isShowNavBar={true}
                    title={'Manage Branch'}
                  />
                ),
              }}
              isShowLocation={false}
            />
            <Stack.Screen
              name={'manageBranchScreenLogin'}
              component={ManageBranchScreen}
              options={{
                headerShown: true,
                header: props => (
                  <NavBar
                    {...props}
                    isShowNavBar={true}
                    title={'Manage Branch'}
                  />
                ),
              }}
              isShowLocation={false}
              isHideImages={true}
              // type={ActionConst.RESET}
            />

            <Stack.Screen
              name={'uploadPrescriptionScreen'}
              component={UploadPrescriptionScreen}
              options={{
                headerShown: true,
                header: props => <NavBar {...props} isShowNavBar={true} />,
              }}
              isShowLocation={false}
            />

            <Stack.Screen
              name={'NotificationScreen'}
              component={NotificationScreen}
              options={{
                headerShown: true,
                header: props => (
                  <NavBar
                    {...props}
                    isShowLocation={false}
                    isShowNavBar={true}
                  />
                ),
              }}
            />
            <Stack.Screen
              name={'cashPaymentSuccess'}
              component={CashPaymentSuccess}
              options={{
                headerShown: true,
                header: props => (
                  <NavBar
                    {...props}
                    isShowLocation={true}
                    isShowNavBar={true}
                    title={'Payment'}
                  />
                ),
              }}
              // type={ActionConst.RESET}
            />
            <Stack.Screen
              name={'paymentFailure'}
              component={PaymentFailure}
              title={'Payment Failure'}
              options={{
                headerShown: true,
                header: props => (
                  <NavBar
                    {...props}
                    isShowNavBar={true}
                    title={'Payment Failure'}
                  />
                ),
              }}
              isShowLocation={false}
              // type={ActionConst.RESET}
            />
            <Stack.Screen
              name={'onlinePaymentSuccess'}
              component={OnlinePaymentSuccess}
              title={'Payment'}
              options={{
                headerShown: true,
                header: props => (
                  <NavBar
                    {...props}
                    isShowNavBar={true}
                    title={'Payment'}
                    isShowLocation={true}
                  />
                ),
              }}
              // type={ActionConst.RESET}
            />
            <Stack.Screen
              name={'paymentWebView'}
              component={PaymentWebView}
              options={{
                headerShown: true,
                header: props => <NavBar {...props} isShowNavBar={true} />,
              }}
              isShowLocation={false}
              panHandlers={null}
            />
            <Stack.Screen
              name={'PatientInfo'}
              component={PatientInfo}
              options={{
                headerShown: true,
                header: props => (
                  <NavBar
                    {...props}
                    isShowNavBar={true}
                    isShowLocation={true}
                  />
                ),
              }}
            />
            <Stack.Screen
              name={'BookingDetailsScreen'}
              component={BookingDetailsScreen}
              options={{
                headerShown: true,
                header: props => (
                  <NavBar
                    {...props}
                    title={props.route.params?.title}
                    isShowNavBar={true}
                  />
                ),
              }}
              isShowLocation={false}
            />
            <Stack.Screen
              name={'promotionScreen'}
              component={PromotionScreen}
              options={{
                headerShown: true,
                header: props => (
                  <NavBar {...props} title={'Promotion'} isShowNavBar={true} />
                ),
              }}
            />
            <Stack.Screen name={'QRScanner'} component={QRScanner} hideNavBar />
            <Stack.Screen
              name={'LabTestSearch'}
              component={LabTestSearch}
              options={{
                headerShown: true,
                header: props => <NavBar {...props} isShowNavBar={true} />,
              }}
              isShowLocation={false}
            />
            <Stack.Screen
              name={'LocationScreen'}
              component={LocationScreen}
              options={{
                headerShown: true,
                header: props => <NavBar {...props} isShowNavBar={true} />,
              }}
              isShowLocation={false}
            />
            <Stack.Screen
              name={'TermsAndCondition'}
              component={TermsAndConditionScreen}
              title="Terms And Conditions"
              options={{
                headerShown: true,
                header: props => (
                  <NavBar
                    {...props}
                    isShowNavBar={true}
                    title={'Terms And Conditions'}
                  />
                ),
              }}
              isHideImages={true}
              isShowLocation={false}
            />
            <Stack.Screen
              name={'ZoomImageScreen'}
              component={ZoomImageScreen}
              options={{
                headerShown: true,
                header: props => <NavBar {...props} isShowNavBar={true} />,
              }}
              isShowLocation={false}
            />
            <Stack.Screen name={'PdfReport'} component={PdfReport} />
            <Stack.Screen
              name={'homeTabBar'}
              // type={ActionConst.RESET}
              tabs={true}
              tabBarPosition={'bottom'}
              activeTintColor={Constants.COLOR.THEME_COLOR}
              inactiveTintColor={'#000000'}
              activeBackgroundColor={'white'}
              inactiveBackgroundColor={'white'}
              showLabel={true}
              tabBarComponent={BottomBar}
              // hideNavBar={false}
            >
              {/* {
                            () => <>
                                <Stack.Screen
                                    name={'bookingsTab'}
                                    icon={TabIcon}
                                    tabBarLabel={'Bookings'}
                                    title={'Bookings'}
                                    hideNavBar={false}
                                // isShowLocation={true}
                                >
                                    {
                                        () => <>
                                            <Stack.Screen name={'bookingsScreen'} component={BookingsScreen} />
                                        </>
                                    }
                                </Stack.Screen>
                                <Stack.Screen
                                    name={'labTestTab'}
                                    icon={TabIcon}
                                    tabBarLabel={'Lab Test'}
                                    title={'Lab Test'}
                                    hideNavBar={false}
                                    isShowLocation={true}>
                                    {
                                        () => <>
                                            <Stack.Screen name={'PatientInfo'} component={PatientInfo} />
                                            <Stack.Screen name={'labTestScreen'} component={LabTestScreen} />
                                            <Stack.Screen name={'LabTestSummary'} component={LabTestSummary} />
                                            <Stack.Screen
                                                name={'labTestPaymentDetails'}
                                                component={LabTestPaymentDetails}
                                            />
                                        </>
                                    }
                                </Stack.Screen>
                                <Stack.Screen
                                    // tabBarOnPress={() => {
                                    //   Actions.jump('nearbyScreenTab');
                                    // }}
                                    name={'homeScreenTab'}
                                    icon={TabIcon}
                                    tabBarLabel={'Dashboard'}>
                                    {
                                        () => <>
                                            <Stack.Screen
                                                name={'dashboardTabBar'}
                                                // type={ActionConst.RESET}
                                                tabs={true}
                                                tabBarPosition={'bottom'}
                                                // tabBarPosition={'bottom'}
                                                activeTintColor={'white'}
                                                inactiveTintColor={'#000000'}
                                                activeBackgroundColor={'white'}
                                                inactiveBackgroundColor={'white'}
                                                tabBarStyle={{ backgroundColor: Constants.COLOR.THEME_COLOR }}
                                                cardStyle={{ backgroundColor: Constants.COLOR.THEME_COLOR }}
                                                showLabel={true}
                                                title={'Dashboard'}
                                                tabBarComponent={DashboardTabBar}
                                                // tabBarComponent={BottomBar}
                                                hideNavBar={false}
                                                isShowLocation={false}>
                                                {
                                                    () => <>
                                                        <Stack.Screen
                                                            name={'offerTab'}
                                                            icon={TabIcon}
                                                            tabBarLabel={'Package Offer'}
                                                            hideNavBar>
                                                            {
                                                                () => <>
                                                                    <Stack.Screen name={'offerScreen'} component={OfferScreen} />
                                                                </>
                                                            }
                                                        </Stack.Screen>
                                                        <Stack.Screen
                                                            name={'promotionTab'}
                                                            icon={TabIcon}
                                                            tabBarLabel={'Promotion'}
                                                            hideNavBar>{
                                                                () => <>
                                                                    <Stack.Screen
                                                                        name={'promotionScreen'}
                                                                        component={PromotionScreen}
                                                                    />
                                                                </>
                                                            }
                                                        </Stack.Screen>
                                                        <Stack.Screen
                                                            name={'tipsTab'}
                                                            icon={TabIcon}
                                                            tabBarLabel={'Health Tips'}
                                                            hideNavBar>
                                                            {
                                                                () => <>
                                                                    <Stack.Screen name={'tipsScreen'} component={TipsScreen} />
                                                                </>
                                                            }
                                                        </Stack.Screen>
                                                    </>
                                                }
                                            </Stack.Screen>
                                        </>
                                    }
                                </Stack.Screen>
                                <Stack.Screen
                                    name={'trendsTab'}
                                    icon={TabIcon}
                                    tabBarLabel={'Test Trends'}
                                    title={'Test Trends'}
                                    hideNavBar={false}
                                    isShowLocation={true}>
                                    {
                                        () => <>
                                            <Stack.Screen name={'trendsScreen'} component={TrendsScreen} />
                                            <Stack.Screen
                                                name={'fullChart'}
                                                component={FullChart}
                                                hideNavBar={true}
                                                hideTabBar={true}
                                                isShowNavBar={false}
                                            />
                                            <Stack.Screen
                                                name={'tableTestReport'}
                                                component={TableTestReport}
                                                hideNavBar={true}
                                                hideTabBar={true}
                                                isShowNavBar={false}
                                            />
                                        </>
                                    }
                                </Stack.Screen>
                                <Stack.Screen
                                    name={'SettingsTab'}
                                    icon={TabIcon}
                                    tabBarLabel={'Settings'}
                                    hideNavBar={false}
                                    isShowLocation={true}>
                                    {
                                        () => <>
                                            <Stack.Screen
                                                name={'settingsScreen'}
                                                component={SettingsScreen}
                                                hideNavBar={false}
                                                isShowNavBar={true}
                                                title="Settings"
                                                navBar={NavBar}
                                            />

                                            <Stack.Screen
                                                name={'manageUsersScreen'}
                                                component={ManageUsersScreen}
                                                hideNavBar={false}
                                                isShowNavBar={true}
                                                title="Manage Members"
                                                navBar={NavBar}
                                            />
                                            <Stack.Screen
                                                name={'manageAddressScreen'}
                                                component={ManageAddressScreen}
                                                hideNavBar={false}
                                                isShowNavBar={true}
                                                title="Manage Address"
                                                navBar={NavBar}
                                            />
                                            <Stack.Screen
                                                name={'contactUsScreen'}
                                                component={ContactUsScreen}
                                                hideNavBar={false}
                                                isShowNavBar={true}
                                                title="Contact Us"
                                                navBar={NavBar}
                                            />
                                            <Stack.Screen
                                                name={'aboutScreen'}
                                                component={AboutScreen}
                                                hideNavBar={false}
                                                isShowNavBar={true}
                                                title="About"
                                                navBar={NavBar}
                                            />
                                        </>
                                    }
                                </Stack.Screen>
                            </>
                        } */}
              {props => HomeTabBarNestedRoutes(props)}
            </Stack.Screen>

            <Stack.Group
              screenOptions={{
                headerShown: true,
                header: props => (
                  <NavBar
                    {...props}
                    isShowNavBar={true}
                    title={'Lab Test'}
                    isShowLocation={false}
                  />
                ),
              }}>
              {/* <Stack.Screen name={'PatientInfo'} component={PatientInfo} /> */}
              <Stack.Screen name={'labTestScreen'} component={LabTestScreen} />
              <Stack.Screen
                name={'LabTestSummary'}
                component={LabTestSummary}
              />
              <Stack.Screen
                name={'labTestPaymentDetails'}
                component={LabTestPaymentDetails}
              />
            </Stack.Group>
            <Stack.Group>
              <Stack.Screen name={'trendsScreen'} component={TrendsScreen} />
              <Stack.Screen
                name={'fullChart'}
                component={FullChart}
                hideNavBar={true}
                hideTabBar={true}
                isShowNavBar={false}
              />
              <Stack.Screen
                name={'tableTestReport'}
                component={TableTestReport}
                hideNavBar={true}
                hideTabBar={true}
                isShowNavBar={false}
              />
            </Stack.Group>
            <Stack.Group>
              {/* <Stack.Screen
                        name={'settingsScreen'}
                        component={SettingsScreen}
                        hideNavBar={false}
                        isShowNavBar={true}
                        title="Settings"
                        navBar={NavBar}
                    /> */}
              <Stack.Screen
                name={'manageUsersScreen'}
                component={ManageUsersScreen}
                options={{
                  headerShown: true,
                  header: props => (
                    <NavBar
                      {...props}
                      isShowNavBar={true}
                      title={'Manage Members'}
                    />
                  ),
                }}
              />
              <Stack.Screen
                name={'manageAddressScreen'}
                component={ManageAddressScreen}
                options={{
                  headerShown: true,
                  header: props => (
                    <NavBar
                      {...props}
                      isShowNavBar={true}
                      title={'Manage Address'}
                    />
                  ),
                }}
              />
              <Stack.Screen
                name={'contactUsScreen'}
                component={ContactUsScreen}
                options={{
                  headerShown: true,
                  header: props => (
                    <NavBar
                      {...props}
                      isShowNavBar={true}
                      title={'Contact Us'}
                    />
                  ),
                }}
              />
              <Stack.Screen
                name={'aboutScreen'}
                component={AboutScreen}
                options={{
                  headerShown: true,
                  header: props => (
                    <NavBar {...props} isShowNavBar={true} title={'About'} />
                  ),
                }}
              />
            </Stack.Group>
          </Stack.Navigator>
        </NavigationContainer>
        <View style={{position: 'absolute', top: 0, left: 0, right: 0}}>
          <OfflineNotice />
        </View>
        
      </SafeAreaView>
    </>
  );
};

// export default App;
export default App;

