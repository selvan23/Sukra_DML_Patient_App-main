#!/bin/bash

# Script to rebuild the app after react-native-maps upgrade
# Usage: ./rebuild-after-maps-upgrade.sh [ios|android|both]

set -e  # Exit on error

PLATFORM=${1:-both}

echo "🚀 Starting rebuild process for react-native-maps upgrade..."
echo "Platform: $PLATFORM"
echo ""

# Function to clean Metro cache
clean_metro() {
    echo "🧹 Cleaning Metro bundler cache..."
    rm -rf /tmp/metro-* 2>/dev/null || true
    rm -rf /tmp/haste-* 2>/dev/null || true
    echo "✅ Metro cache cleaned"
    echo ""
}

# Function to rebuild iOS
rebuild_ios() {
    echo "📱 Rebuilding iOS..."
    
    echo "  - Cleaning iOS build folder..."
    rm -rf ios/build
    
    echo "  - Reinstalling pods..."
    cd ios
    export LANG=en_US.UTF-8
    pod deintegrate 2>/dev/null || true
    pod install
    cd ..
    
    echo "✅ iOS rebuild complete"
    echo ""
}

# Function to rebuild Android
rebuild_android() {
    echo "🤖 Rebuilding Android..."
    
    echo "  - Cleaning Android build..."
    cd android
    ./gradlew clean
    cd ..
    
    echo "✅ Android rebuild complete"
    echo ""
}

# Main execution
clean_metro

if [ "$PLATFORM" = "ios" ] || [ "$PLATFORM" = "both" ]; then
    rebuild_ios
fi

if [ "$PLATFORM" = "android" ] || [ "$PLATFORM" = "both" ]; then
    rebuild_android
fi

echo "✨ All done! You can now run the app with:"
echo ""

if [ "$PLATFORM" = "ios" ] || [ "$PLATFORM" = "both" ]; then
    echo "  iOS:     yarn ios"
fi

if [ "$PLATFORM" = "android" ] || [ "$PLATFORM" = "both" ]; then
    echo "  Android: yarn android"
fi

echo ""
echo "💡 If you encounter any issues, try:"
echo "   - Reset Metro cache: yarn start --reset-cache"
echo "   - Reinstall node_modules: rm -rf node_modules && yarn install"
echo ""

