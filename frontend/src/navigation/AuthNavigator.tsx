/**
 * Main navigator (stack)
 * Handles the entire app flow without authentication (CURRENTLY)
 * Includes: Splash, Onboarding, and all main app screens
 *
 * TO RESTORE AUTH:
 * - Comment out the imports and screens marked "WITHOUT AUTH"
 * - Uncomment the code marked "WITH AUTH ONLY"
 * - Update the type definition to remove extra screens
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/LoginScreen';
import { SignupScreen } from '../screens/SignupScreen';
import { OTPVerificationScreen } from '../screens/OTPVerificationScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { SplashScreen } from '../screens/SplashScreen';
// ==================== WITHOUT AUTH: Additional imports ====================
import { BottomTabs } from '../components/BottomTabs';
import { ProfileCreationScreen } from '../screens/ProfileCreationScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { LogoutScreen } from '../screens/LogoutScreen';
// SearchScreen is handled by BottomTabs, no need to import it here
import { CreateJobScreen } from '../screens/CreateJobScreen';
import { JobsListScreen } from '../screens/JobsListScreen';
import { JobDetailScreen } from '../screens/JobDetailScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { TalentShowcaseScreen } from '../screens/TalentShowcaseScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
// ==================== END WITHOUT AUTH ====================

// ==================== WITHOUT AUTH: Extended type definition ====================
export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Signup: undefined;
  OTPVerification: { email: string };
  MainTabs: undefined;
  ProfileCreation: undefined;
  Profile: undefined;
  Logout: undefined;
  // Search is handled by BottomTabs, not as a separate screen
  CreateJob: undefined;
  JobsList: undefined;
  JobDetail: { jobId: string };
  Chat: { enquiryId: string };
  Notifications: undefined;
  CreatePost: undefined;
  Settings: undefined;
};
// ==================== END WITHOUT AUTH ====================

/* ==================== WITH AUTH ONLY: Original type definition (COMMENTED OUT) ====================
export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Signup: undefined;
  OTPVerification: { email: string };
};
==================== END WITH AUTH ONLY ==================== */

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName="Splash"
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />

      {/* ==================== WITHOUT AUTH: Main app screens ==================== */}
      <Stack.Screen name="MainTabs" component={BottomTabs} />
      <Stack.Screen
        name="ProfileCreation"
        component={ProfileCreationScreen}
        options={{
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="Logout"
        component={LogoutScreen}
        options={{
          presentation: 'modal',
        }}
      />
      {/* Search is handled by BottomTabs, no need to register it here */}
      <Stack.Screen
        name="CreateJob"
        component={CreateJobScreen}
        options={{
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="JobsList"
        component={JobsListScreen}
        options={{
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="JobDetail"
        component={JobDetailScreen}
        options={{
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="Chat"
        component={ChatScreen}
        options={{
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="CreatePost"
        component={TalentShowcaseScreen}
        options={{
          presentation: 'card',
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          presentation: 'card',
        }}
      />
      {/* ==================== END WITHOUT AUTH ==================== */}
    </Stack.Navigator>
  );
};
