# iOS TestFlight / App Store Release

The app cannot be installed on other people's iPhones from an unsigned build.
Apple requires an Apple Developer Program membership and a signing identity.

## Before uploading

1. Enroll in the Apple Developer Program:
   https://developer.apple.com/programs/enroll/
2. Sign in with the same Apple ID in Xcode:
   `Xcode -> Settings -> Accounts`.
3. Open the prepared workspace:

   ```bash
   open ios/App/App.xcworkspace
   ```

4. Select the `App` target, open `Signing & Capabilities`, enable automatic
   signing and select the development team.
5. Register the bundle identifier `com.mutou888.salarycalculator` if Xcode asks.
6. Version `0.2.1` and build `3` are already configured.

## Upload to TestFlight

1. Select `Any iOS Device (arm64)`.
2. Choose `Product -> Archive`.
3. In Organizer, choose `Distribute App -> App Store Connect -> Upload`.
4. Wait for Apple processing to finish in App Store Connect.
5. Create an external TestFlight group, add test information and submit the
   first external build for Beta App Review.
6. Share the public TestFlight link. External TestFlight builds expire after
   90 days.

## App Store release

Complete these App Store Connect fields before submitting for review:

- App name, subtitle, description and category.
- Support URL and privacy policy URL.
- Required iPhone screenshots.
- Age rating.
- App privacy: this app stores records locally and declares no collected data.
- Export compliance: the project sets `ITSAppUsesNonExemptEncryption` to false
  because it only uses standard system/HTTPS encryption.

Submit the build for App Store Review. Public availability starts after Apple
approves the app.
