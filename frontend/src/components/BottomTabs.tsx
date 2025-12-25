/**
 * Bottom Navigation Component
 * Modern, Slim & Compact Design with smooth animations
 */

import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform, Animated } from 'react-native';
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

// Custom Tab Bar with modern slim design
const CustomTabBar = ({
  state,
  descriptors: _descriptors,
  navigation,
}: any) => {
  const insets = useSafeAreaInsets();
  const [animations] = React.useState(
    state.routes.map(() => new Animated.Value(0))
  );

  React.useEffect(() => {
    animations.forEach((anim, index) => {
      Animated.spring(anim, {
        toValue: state.index === index ? 1 : 0,
        useNativeDriver: true,
        tension: 60,
        friction: 8,
      }).start();
    });
  }, [state.index, animations]);

  const renderTab = (route: any, index: number) => {
    const isFocused = state.index === index;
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

    const scale = animations[index].interpolate({
      inputRange: [0, 1],
      outputRange: [0.85, 1],
    });

    const translateY = animations[index].interpolate({
      inputRange: [0, 1],
      outputRange: [0, -2],
    });

    const getIcon = () => {
      const color = isFocused ? theme.colors.secondary : '#9CA3AF';
      const iconSize = 22;

      switch (routeName) {
        case 'Home':
          return (
            <Home
              size={iconSize}
              color={color}
              fill={isFocused ? color : 'transparent'}
              strokeWidth={isFocused ? 2.5 : 2}
            />
          );
        case 'Search':
          return (
            <Search
              size={iconSize}
              color={color}
              fill={isFocused ? color : 'transparent'}
              strokeWidth={isFocused ? 2.5 : 2}
            />
          );
        case 'Create':
          return (
            <View style={styles.createButton}>
              <Plus size={20} color="#FFFFFF" strokeWidth={3} />
            </View>
          );
        case 'Profile':
          return (
            <User
              size={iconSize}
              color={color}
              fill={isFocused ? color : 'transparent'}
              strokeWidth={isFocused ? 2.5 : 2}
            />
          );
        case 'Jobs':
          return (
            <Briefcase
              size={iconSize}
              color={color}
              fill={isFocused ? color : 'transparent'}
              strokeWidth={isFocused ? 2.5 : 2}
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
          return '';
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
          style={styles.createTabContainer}
          activeOpacity={0.7}
        >
          <Animated.View
            style={[
              styles.createAnimatedContainer,
              {
                transform: [{ scale }],
              },
            ]}
          >
            {getIcon()}
          </Animated.View>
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
        <Animated.View
          style={[
            styles.tabContent,
            {
              transform: [{ scale }, { translateY }],
            },
          ]}
        >
          {getIcon()}
          {isFocused && getLabel() && (
            <View style={styles.activeIndicator} />
          )}
        </Animated.View>
        {getLabel() && (
          <AppText
            style={[
              styles.tabLabel,
              isFocused && styles.tabLabelActive,
            ]}
          >
            {getLabel()}
          </AppText>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          paddingBottom: Math.max(insets.bottom, 4),
        },
      ]}
    >
      <View style={styles.tabBarInner}>
        {state.routes.map((route: any, index: number) => renderTab(route, index))}
      </View>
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
    backgroundColor: theme.colors.panel,
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(0, 0, 0, 0.06)',
    paddingTop: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 12,
      },
    }),
  },
  tabBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    minHeight: 56,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '500',
    marginTop: 4,
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    color: theme.colors.secondary,
    fontWeight: '700',
  },
  activeIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.colors.secondary,
    marginTop: 2,
  },
  createTabContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  createAnimatedContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -24,
    borderWidth: 4,
    borderColor: theme.colors.panel,
    ...Platform.select({
      ios: {
        shadowColor: theme.colors.secondary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
      },
      android: {
        elevation: 10,
      },
    }),
  },
});
