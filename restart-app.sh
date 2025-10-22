#!/bin/bash

# Fresh restart script for React Native app
echo "🧹 Cleaning up..."

# Kill Metro if running
lsof -ti:8081 | xargs kill -9 2>/dev/null || true

# Clean React Native cache
echo "🗑️ Clearing React Native cache..."
npx react-native start --reset-cache &
METRO_PID=$!

# Wait for Metro to start
echo "⏳ Waiting for Metro to start..."
sleep 10

# Build and run iOS
echo "📱 Building and launching iOS app..."
cd ios
xcodebuild -workspace Sukraa_DML_Patient_App.xcworkspace \
           -scheme Sukraa_DML_Patient_App \
           -configuration Debug \
           -destination 'platform=iOS Simulator,name=iPhone 16,OS=18.3.1' \
           build

# Install and launch
xcrun simctl install booted "$(find ~/Library/Developer/Xcode/DerivedData -name "Sukraa_DML_Patient_App.app" | head -1)"
xcrun simctl launch booted com.diagnofirm.patient

echo "🎉 App should now be running!"
echo "📱 Check iOS Simulator"
echo "🌐 Metro running at http://localhost:8081"