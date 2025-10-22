# Sukra DML Patient App - Project Documentation

## Overview
This documentation provides a comprehensive overview of the React Native application including screen changes, package dependencies, and native modules.

**App Details:**
- **App Name:** LISPatient (Sukra DML Patient App)
- **Version:** 0.0.1
- **React Native Version:** 0.79.0
- **React Version:** 19.0.0
- **Package Name:** com.diagnofirm.patient

---

## 📱 Screen Components List

### Main Level Screens (Root Components)
1. **AddAddressScreen.js** - Add new address functionality
2. **AddUsersScreen.js** - Add new users to the system
3. **LocationScreen.js** - Location selection and management
4. **LoginScreen.js** - User authentication login
5. **OptionsScreen.js** - General options and settings
6. **RegisterScreen.js** - New user registration
7. **SetPasswordScreen.js** - Password setup functionality
8. **SignInScreen.js** - Alternative sign-in method
9. **SignUpScreen.js** - User signup process
10. **SplashScreen.js** - App launch screen
11. **TermsAndConditionScreen.js** - Terms and conditions display
12. **VerificationScreen.js** - Account verification

### Navigation Bar Screens
13. **NotificationScreen.js** - Push notifications management
14. **ProfileScreen.js** - User profile management
15. **SOSScreen.js** - Emergency SOS functionality

### Settings Screens
16. **AboutScreen.js** - About app information
17. **ContactUsScreen.js** - Contact support functionality
18. **ManageAddressScreen.js** - Address management
19. **ManageBranchScreen.js** - Branch/location management
20. **ManageUsersScreen.js** - User management for admins
21. **SettingsScreen.js** - Main settings screen

### Lab Test Screens
22. **LabTestScreen.js** - Main lab test interface
23. **LabTestSummary.js** - Lab test summary and results
24. **UploadPrescriptionScreen.js** - Upload medical prescriptions

### Booking Screens
25. **BookingScreen.js** - Appointment booking
26. **BookingDetailScreen.js** - Booking details view
27. **BookingStatusScreen.js** - Track booking status

### Payment Screens
28. **CashPaymentScreen.js** - Cash payment processing
29. **OnlinePaymentScreen.js** - Online payment gateway
30. **PaymentDetailScreen.js** - Payment history and details
31. **PaymentSummaryScreen.js** - Payment confirmation

### Dashboard Screens
32. **DashboardScreen.js** - Main dashboard
33. **HomeScreen.js** - Home page interface

### Test Trends Screens
34. **TrendsScreen.js** - Medical test trends and analytics

### Common Components
35. **AppNavigator.js** - Navigation configuration
36. **Header.js** - Common header component
37. **Footer.js** - Common footer component
38. **CustomButton.js** - Reusable button component
39. **LoadingScreen.js** - Loading indicator

**Total Screen Count: 39+ screens**

---

## 📦 Package Dependencies

### Production Dependencies (68 packages)

#### Core React Native & Navigation
- **react:** 19.0.0
- **react-native:** ^0.79.0
- **@react-navigation/native:** ^6.1.9
- **@react-navigation/native-stack:** ^6.9.17
- **@react-navigation/bottom-tabs:** ^6.5.11
- **@react-navigation/material-top-tabs:** ^6.6.5

#### State Management
- **react-redux:** ^8.1.3
- **redux:** ^4.2.1
- **redux-logger:** ^3.0.6
- **redux-thunk:** ^2.4.2

#### Storage & Data
- **@react-native-async-storage/async-storage:** ^1.21.0
- **axios:** ^1.6.2
- **lodash:** ^4.17.21

#### UI Components & Styling
- **react-native-elements:** ^3.4.3
- **react-native-paper:** ^5.11.3
- **react-native-vector-icons:** ^10.0.2
- **react-native-linear-gradient:** ^2.8.3
- **react-native-svg:** 15.14.0
- **react-native-svg-charts:** ^5.4.0

#### Form & Input Components
- **react-native-calendars:** ^1.1302.0
- **react-native-date-picker:** ^4.3.5
- **react-native-datepicker:** ^1.7.2
- **react-native-element-dropdown:** ^2.10.0
- **react-native-material-dropdown:** ^0.11.1
- **react-native-material-dropdown-v2:** ^0.12.0
- **react-native-material-dropdown-v2-fixed:** ^0.11.3
- **react-native-picker-select:** ^9.0.0
- **react-native-check-box:** ^2.1.7

#### Media & Camera
- **react-native-camera:** ^4.2.1
- **react-native-image-picker:** ^7.0.3
- **react-native-image-pan-zoom:** ^2.1.12
- **@react-native-documents/picker:** ^10.1.7

#### Maps & Location
- **react-native-maps:** ^1.13.2
- **@react-native-community/geolocation:** ^3.1.0
- **react-native-geocoding:** ^0.5.0
- **geolib:** ^3.3.4
- **react-native-android-location-enabler:** ^2.0.1

#### Firebase & Analytics
- **@react-native-firebase/app:** ^14.5.0
- **@react-native-firebase/analytics:** ^14.5.0
- **@react-native-firebase/crashlytics:** ^14.5.0

#### Push Notifications
- **react-native-onesignal:** ^5.0.4

#### Charts & Visualization
- **react-native-chart-kit:** ^6.12.0
- **react-native-svg-charts:** ^5.4.0

#### Device & System
- **react-native-device-info:** ^10.12.0
- **@react-native-community/netinfo:** ^11.1.1
- **react-native-permissions:** ^4.0.0
- **react-native-orientation-locker:** ^1.7.0

#### File System & Sharing
- **react-native-fs:** ^2.20.0
- **react-native-blob-util:** ^0.13.18
- **react-native-share:** ^12.2.0
- **react-native-pdf:** ^6.7.3

#### UI Interaction & Animation
- **react-native-gesture-handler:** ^2.14.0
- **react-native-reanimated:** ^3.6.0
- **react-native-screens:** ^3.29.0
- **react-native-safe-area-context:** ^5.6.1
- **react-native-collapsible:** ^1.6.1
- **react-native-collapsible-list:** ^2.2.2

#### Utilities
- **moment:** ^2.29.4
- **html-entities:** ^2.5.2
- **patch-package:** ^8.0.0
- **@logicwind/react-native-exit-app:** ^0.2.0

### Development Dependencies (25 packages)

#### Babel & Build Tools
- **@babel/core:** ^7.25.2
- **@babel/preset-env:** ^7.25.3
- **@babel/runtime:** ^7.25.0
- **@react-native/babel-preset:** 0.79.0
- **@react-native/metro-config:** 0.79.0

#### React Native CLI
- **@react-native-community/cli:** 18.0.0
- **@react-native-community/cli-platform-android:** 18.0.0
- **@react-native-community/cli-platform-ios:** 18.0.0

#### TypeScript Support
- **typescript:** 5.0.4
- **@types/react:** ^19.0.0
- **@types/jest:** ^29.5.13
- **@tsconfig/react-native:** ^3.0.0

#### Testing
- **jest:** ^29.6.3
- **@types/react-test-renderer:** ^19.0.0
- **react-test-renderer:** 19.0.0

#### Development Tools
- **reactotron-react-native:** ^5.0.4
- **react-native-flipper:** ^0.164.0
- **eslint:** ^8.19.0
- **prettier:** 2.8.8

---

## 🔧 Native Modules & Integrations

### iOS Native Modules (Podfile)
- **Firebase SDK** - Analytics and Crashlytics
- **React Native auto-linking** - Automatic native module linking
- **Minimum iOS Version:** As specified in React Native 0.79.0 requirements

### Android Native Modules

#### Gradle Plugins
- **OneSignal Android SDK** - Push notifications
- **Google Services** - Firebase integration
- **Firebase Crashlytics** - Crash reporting

#### Native Dependencies
- **Firebase BOM:** 31.5.0
- **Firebase Crashlytics** - Error tracking
- **Flipper** - Development debugging (debug builds only)
- **Hermes Engine** - JavaScript engine (optional)

#### Android Configuration
- **Package Name:** com.diagnofirm.patient
- **Min SDK Version:** As defined in project
- **Target SDK Version:** As defined in project
- **Application ID:** com.diagnofirm.patient

### Key Native Features Enabled
1. **Camera Access** - Photo capture and document scanning
2. **Location Services** - GPS and geolocation
3. **Push Notifications** - OneSignal integration
4. **File System Access** - Document storage and retrieval
5. **Maps Integration** - Google Maps for location services
6. **Firebase Services** - Analytics and crash reporting
7. **Biometric Authentication** - Device security features
8. **Background Processing** - Location and notification services

### Permissions Required
- Camera access
- Location (fine and coarse)
- File system read/write
- Network access
- Push notification permissions
- Phone state access
- External storage access

---

## 🚀 Build & Configuration

### Build Scripts
- **android:** `react-native run-android`
- **ios:** `react-native run-ios`
- **start:** `react-native start`
- **test:** `jest`
- **lint:** `eslint .`
- **postinstall:** `patch-package`

### Platform Support
- **iOS:** Minimum version as per React Native 0.79.0
- **Android:** Minimum SDK as configured
- **Node.js:** >=18

### Special Configurations
- **Patch Package:** Used for fixing third-party library issues
- **Vector Icons:** Integrated for consistent iconography
- **Auto-linking:** Enabled for automatic native module integration
- **Hermes:** Optional JavaScript engine for Android

---

*Last Updated: October 16, 2025*