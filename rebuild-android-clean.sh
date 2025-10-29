#!/bin/bash

echo "🧹 Starting COMPLETE Android clean rebuild..."
echo ""

# Stop any running Metro bundler
echo "1️⃣ Stopping Metro bundler..."
lsof -ti:8081 | xargs kill -9 2>/dev/null || true

# Clean Android build
echo "2️⃣ Cleaning Android build..."
cd android
./gradlew clean
./gradlew cleanBuildCache
cd ..

# Clear Metro cache
echo "3️⃣ Clearing Metro cache..."
rm -rf $TMPDIR/react-*
rm -rf $TMPDIR/metro-*

# Clear watchman
echo "4️⃣ Clearing Watchman..."
watchman watch-del-all 2>/dev/null || true

echo ""
echo "✅ Clean complete! Now rebuilding..."
echo ""
echo "5️⃣ Building and running Android app..."
npx react-native run-android

echo ""
echo "✅ Done! Check if markers appear now."

