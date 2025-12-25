/**
 * Bottom Navigation Component
 * Matches design exactly - Screen 17
 */

import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeScreen } from '../screens/HomeScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { JobsListScreen } from '../screens/JobsListScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { useNavigation } from '@react-navigation/native';
import { AppText } from './AppText';
import { theme } from '../theme/theme';
import { Home, Search, Plus, User, Briefcase } from 'lucide-react-native';

const Tab = createBottomTabNavigator();

// Placeholder screen for Create button - navigates immediately
const CreatePlaceholderScreen = () => {
  const navigation = useNavigation<any>();
  React.useEffect(() => {
    navigation.navigate('CreatePost');
  }, [navigation]);
  return null;
};

// Custom Tab Bar matching design
const CustomTabBar = ({
  state,
  descriptors: _descriptors,
  navigation,
}: any) => {
  const insets = useSafeAreaInsets();

  const renderTab = (route: any, _index: number) => {
    const isFocused =
      state.index === state.routes.findIndex((r: any) => r.key === route.key);
    const routeName = route.name;

    const onPress = () => {
      // Special handling for Create button
      if (routeName === 'Create') {
        navigation.navigate('CreatePost');
        return;
      }

      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    const getIcon = () => {
      const color = isFocused ? theme.colors.secondary : '#9CA3AF';
      const iconSize = 24;

      switch (routeName) {
        case 'Home':
          return (
            <Home
              size={iconSize}
              color={color}
              fill={isFocused ? color : 'transparent'}
            />
          );
        case 'Search':
          return (
            <Search
              size={iconSize}
              color={color}
              fill={isFocused ? color : 'transparent'}
            />
          );
        case 'Create':
          return (
            <View style={styles.createButtonContainer}>
              <Plus size={iconSize} color="#FFFFFF" />
            </View>
          );
        case 'Profile':
          return (
            <User
              size={iconSize}
              color={color}
              fill={isFocused ? color : 'transparent'}
            />
          );
        case 'Jobs':
          return (
            <Briefcase
              size={iconSize}
              color={color}
              fill={isFocused ? color : 'transparent'}
            />
          );
        default:
          return null;
      }
    };

    const getLabel = () => {
      switch (routeName) {
        case 'Home':
          return 'Home';
        case 'Search':
          return 'Explore';
        case 'Create':
          return 'Create';
        case 'Profile':
          return 'Profile';
        case 'Jobs':
          return 'Jobs';
        default:
          return '';
      }
    };

    // Special styling for Create button
    if (routeName === 'Create') {
      return (
        <TouchableOpacity
          key={route.key}
          accessibilityRole="button"
          onPress={onPress}
          style={styles.createTabButton}
          activeOpacity={0.7}
        >
          {getIcon()}
          <AppText style={styles.createTabLabel}>{getLabel()}</AppText>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        key={route.key}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        onPress={onPress}
        style={styles.tabButton}
        activeOpacity={0.7}
      >
        {getIcon()}
        <AppText style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
          {getLabel()}
        </AppText>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      {state.routes.map((route: any, index: number) => renderTab(route, index))}
    </View>
  );
};

export const BottomTabs = () => {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Create" component={CreatePlaceholderScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen
        name="Jobs"
        component={JobsListScreen}
        options={{
          tabBarButton: () => null,
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: theme.colors.panel,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
    paddingHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '500',
    marginTop: 1,
  },
  tabLabelActive: {
    color: theme.colors.secondary,
    fontWeight: '600',
  },
  createTabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  createButtonContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: theme.colors.secondary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.39,
        shadowRadius: 14,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  createTabLabel: {
    fontSize: 10,
    color: theme.colors.secondary,
    fontWeight: '500',
    marginTop: 1,
  },
});
