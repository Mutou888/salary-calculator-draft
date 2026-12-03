# iOS and Android Builds

The web app is wrapped with Capacitor 5 using the application ID
`com.mutou888.salarycalculator`.

## Shared web bundle

```bash
npm install
npm run build:web
npm run sync
```

## Android

Requirements:

- Java 17
- Android SDK Platform 33
- Android Build Tools 33.0.2

Build a directly installable debug APK:

```bash
export JAVA_HOME="/path/to/jdk-17"
export ANDROID_SDK_ROOT="$HOME/Library/Android/sdk"
npm run android:debug
```

The APK is generated at:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

For Google Play, create a private upload keystore, configure a signed release
build, and upload an Android App Bundle. Do not publish a debug APK to the Play
Store.

## iOS

Requirements:

- Xcode
- CocoaPods
- An Apple Developer account for installing on physical devices or distributing
  through TestFlight / the App Store

```bash
cd ios/App
pod install
cd ../..
npm run ios:sync
open ios/App/App.xcworkspace
```

In Xcode, select the `App` target, choose the development team, set a unique
bundle identifier if needed, and run on a device or archive for distribution.

An unsigned simulator build can be validated with:

```bash
xcodebuild \
  -workspace ios/App/App.xcworkspace \
  -scheme App \
  -configuration Debug \
  -sdk iphonesimulator \
  -derivedDataPath ios/DerivedData \
  CODE_SIGNING_ALLOWED=NO \
  build
```

## Native assets

Source images are in `assets/`. Regenerate platform icons and splash screens:

```bash
npm run assets
```
