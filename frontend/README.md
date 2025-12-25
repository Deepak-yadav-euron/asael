# Asael Talent Platform - Frontend

React Native mobile application for the Asael Talent Locator Platform. Built with TypeScript, React Navigation, and NativeWind (Tailwind CSS).

## 📱 Overview

Cross-platform mobile application (Android & iOS) that provides a seamless experience for:
- Discovering and showcasing talent
- Posting and applying for jobs
- Managing profiles and applications
- Real-time notifications

## 🛠️ Tech Stack

- **React Native** 0.82.1
- **TypeScript** 5.8.3
- **React Navigation** 7.x
- **NativeWind** 4.2.1 (Tailwind CSS)
- **Lucide React Native** - Icons
- **React Native Image Picker** - Media selection
- **AsyncStorage** - Local storage
- **React Native Bootsplash** - Splash screen

## 📋 Prerequisites

- Node.js >= 20
- npm or yarn
- Android Studio (for Android development)
- Xcode 14+ (for iOS development, macOS only)
- React Native development environment set up

## 🚀 Getting Started

### Installation

```bash
# Install dependencies
npm install

# For iOS (macOS only)
cd ios && pod install && cd ..
```

### Running the App

**Start Metro Bundler:**
```bash
npm start
```

**Run on Android:**
```bash
npm run android
```

**Run on iOS (macOS only):**
```bash
npm run ios
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/      # Reusable UI components
│   ├── screens/         # Screen components
│   ├── navigation/      # Navigation configuration
│   ├── context/         # React Context providers
│   ├── hooks/           # Custom React hooks
│   ├── utils/           # Utility functions
│   ├── theme/           # Theme configuration
│   └── types/           # TypeScript type definitions
├── android/             # Android native code
├── ios/                 # iOS native code
├── assets/              # Images, fonts, etc.
└── design/              # Design reference files
```

## 🎨 Key Components

### Screens
- **SplashScreen** - App launch screen
- **OnboardingScreen** - First-time user introduction
- **LoginScreen** / **SignupScreen** - Authentication
- **OTPVerificationScreen** - Email verification
- **ProfileCreationScreen** - User profile setup
- **HomeScreen** - Main feed
- **SearchScreen** - Discover talent and jobs
- **ProfileScreen** - User profile
- **SettingsScreen** - App settings
- **TalentShowcaseScreen** - Create talent posts
- **CreateJobScreen** - Post job opportunities
- **JobDetailScreen** - Job details and application
- **JobsListScreen** - Browse all jobs
- **NotificationsScreen** - User notifications
- **ChatScreen** - Messaging
- **ScreeningScreen** - Application screening

### Components
- **BottomTabs** - Bottom navigation bar
- **TopBar** - Header component
- **InitialsAvatar** - Avatar with initials
- **TalentCard** - Talent post card
- **JobCard** - Job listing card
- **MediaCarousel** - Image/video carousel
- **AppButton** - Custom button component
- **AppText** - Themed text component

## 🎯 Features

### Authentication
- Email/password registration
- OTP email verification
- Secure login with JWT
- Profile creation flow

### Talent Showcase
- Create posts with multiple media (images/videos)
- Add captions and categories
- Set availability status
- Location tagging

### Job Management
- Browse and search jobs
- Filter by category, location, etc.
- Apply to jobs
- Bookmark favorite jobs
- Track application status

### Profile
- View and edit profile
- Manage posts
- View statistics
- Quick actions (Post Job, Analytics, etc.)

### Notifications
- Real-time updates
- Filter by type
- Grouped notifications
- Mark as read/unread

## 🎨 Theming

The app uses a centralized theme system located in `src/theme/theme.ts`. The theme includes:
- Colors (primary, secondary, background, text, etc.)
- Typography (font sizes, weights)
- Spacing
- Shadows
- Border radius

Theme can be switched between light and dark modes using `ThemeContext`.

## 🔧 Configuration

### App Configuration

Edit `app.json` for app metadata:
```json
{
  "name": "frontend",
  "displayName": "Asael Talent Platform"
}
```

### Android Configuration

- **Build Configuration**: `android/app/build.gradle`
- **Gradle Properties**: `android/gradle.properties`
- **Manifest**: `android/app/src/main/AndroidManifest.xml`

### iOS Configuration

- **Podfile**: `ios/Podfile`
- **Info.plist**: `ios/frontend/Info.plist`

## 📦 Building for Production

### Android APK

```bash
cd android
./gradlew assembleRelease
```

APK location: `android/app/build/outputs/apk/release/app-release.apk`

For detailed installation instructions, see [APK_INSTALLATION_GUIDE.md](./APK_INSTALLATION_GUIDE.md).

### Android AAB (App Bundle)

```bash
cd android
./gradlew bundleRelease
```

### iOS Build

```bash
cd ios
pod install
# Open in Xcode and archive
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm test -- --watch
```

## 🐛 Debugging

### React Native Debugger
- Shake device or press `Cmd+D` (iOS) / `Ctrl+M` (Android)
- Select "Debug"

### Chrome DevTools
- Open Chrome and navigate to `chrome://inspect`
- Select your device

### Logs
```bash
# Android
adb logcat *:S ReactNative:V ReactNativeJS:V

# iOS
# View logs in Xcode console
```

## 📱 Platform-Specific Code

Use platform-specific extensions:
- `Component.android.tsx` - Android-specific
- `Component.ios.tsx` - iOS-specific
- `Platform.OS === 'android'` - Runtime checks

## 🔐 Security Notes

- API keys should be stored securely
- Never commit sensitive data
- Use environment variables for configuration
- Validate all user inputs

## 📚 Additional Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [React Navigation](https://reactnavigation.org/)
- [NativeWind Documentation](https://www.nativewind.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 🚨 Troubleshooting

### Metro Bundler Issues
```bash
npm start -- --reset-cache
```

### Android Build Issues
```bash
cd android
./gradlew clean
cd ..
npm run android
```

### iOS Build Issues
```bash
cd ios
pod deintegrate
pod install
cd ..
npm run ios
```

### Node Modules Issues
```bash
rm -rf node_modules
npm install
```

## 📝 Scripts

- `npm start` - Start Metro bundler
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm test` - Run tests
- `npm run lint` - Run ESLint
- `npm run generate-bootsplash` - Generate splash screen assets

