/**
 * Main navigator (stack)
 * Handles authenticated app navigation including profile creation
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomTabs } from '../components/BottomTabs';
import { ProfileCreationScreen } from '../screens/ProfileCreationScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { LogoutScreen } from '../screens/LogoutScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { CreateJobScreen } from '../screens/CreateJobScreen';
import { JobsListScreen } from '../screens/JobsListScreen';
import { JobDetailScreen } from '../screens/JobDetailScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { TalentShowcaseScreen } from '../screens/TalentShowcaseScreen';
import { TalentPostDetailScreen } from '../screens/TalentPostDetailScreen';

export type MainStackParamList = {
  MainTabs: undefined;
  ProfileCreation: undefined;
  Profile: undefined;
  Logout: undefined;
  Search: undefined;
  CreateJob: undefined;
  JobsList: undefined;
  JobDetail: { jobId: string };
  TalentPostDetail: { postId: string };
  Chat: { enquiryId: string };
  Notifications: undefined;
  CreatePost: undefined;
};

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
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
      <Stack.Screen
        name="Search"
        component={SearchScreen}
        options={{
          presentation: 'card',
        }}
      />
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
        name="TalentPostDetail"
        component={TalentPostDetailScreen}
        options={{
          presentation: 'card',
        }}
      />
    </Stack.Navigator>
  );
};

