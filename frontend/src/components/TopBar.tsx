/**
 * Modern Top Bar Component
 * AppBar with search, notifications, and avatar
 */

import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Platform,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { AppText } from './AppText';
import { InitialsAvatar } from './InitialsAvatar';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { Search } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface TopBarProps {
  canGoBack?: boolean;
  user?: {
    name?: string;
    avatarUrl?: string;
  };
  onAvatarPress?: () => void;
  onBellPress?: () => void;
  onSearchPress?: () => void;
  title?: string;
  showSearch?: boolean;
  showBell?: boolean;
  showAvatar?: boolean;
  rightAction?: React.ReactNode;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export const TopBar: React.FC<TopBarProps> = ({
  canGoBack,
  user = {},
  onAvatarPress,
  onBellPress,
  onSearchPress,
  title,
  showSearch = true,
  showBell = false,
  showAvatar = true,
  rightAction,
}) => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();

  const avatarScale = useSharedValue(1);

  const bgColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : theme.colors.surface;
  const textColor = isDark ? '#FFFFFF' : theme.colors.text;
  const borderColor = isDark ? '#38383A' : theme.colors.border;
  const placeholderColor = isDark ? '#8E8E93' : theme.colors.textSecondary;

  // Get user name from AsyncStorage if not provided
  const [userName, setUserName] = React.useState(user.name || '');
  
  React.useEffect(() => {
    if (user.name) {
      setUserName(user.name);
    } else {
      AsyncStorage.getItem('userName').then((name) => {
        if (name) setUserName(name);
      });
    }
  }, [user.name]);

  const avatarAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: avatarScale.value }],
  }));

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleAvatarPress = () => {
    avatarScale.value = withSpring(0.9, {}, () => {
      avatarScale.value = withSpring(1);
    });
    if (onAvatarPress) {
      onAvatarPress();
    } else {
      navigation.navigate('Profile');
    }
  };

  const handleSearchPress = () => {
    if (onSearchPress) {
      onSearchPress();
    } else {
      navigation.navigate('Search');
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: bgColor,
          paddingTop: Math.max(insets.top, 8),
          borderBottomColor: borderColor,
        },
      ]}
      className="bg-white dark:bg-gray-900"
    >
      <View style={styles.content}>
        {/* Left: Back Button (only shown when canGoBack is true) */}
        {canGoBack && (
          <TouchableOpacity
            onPress={handleBackPress}
            style={styles.leftButton}
            activeOpacity={0.7}
          >
            <AppText variant="h3" color={textColor}>←</AppText>
          </TouchableOpacity>
        )}

        {/* Center: Search Bar or Title */}
        {title ? (
          <View style={styles.titleContainer}>
            <AppText variant="h3" color={textColor} style={styles.title}>
              {title}
            </AppText>
          </View>
        ) : showSearch ? (
          <TouchableOpacity
            onPress={handleSearchPress}
            style={[styles.searchBar, { backgroundColor: surfaceColor }]}
            activeOpacity={0.8}
          >
            <Search size={16} color={placeholderColor} />
            <AppText
              variant="bodySmall"
              color={placeholderColor}
              style={styles.searchPlaceholder}
            >
              Search...
            </AppText>
          </TouchableOpacity>
        ) : (
          <View style={styles.centerSpacer} />
        )}

        {/* Right: Custom Action or Avatar */}
        <View style={styles.rightSection}>
          {rightAction ? (
            rightAction
          ) : showAvatar ? (
            <AnimatedTouchable
              onPress={handleAvatarPress}
              style={[styles.avatarButton, avatarAnimatedStyle]}
              activeOpacity={0.8}
            >
              <InitialsAvatar
                name={userName || user.name || 'User'}
                size={36}
              />
            </AnimatedTouchable>
          ) : null}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    height: 56,
  },
  leftButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  title: {
    fontWeight: '700',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    marginHorizontal: theme.spacing.sm,
    minHeight: 40,
  },
  searchPlaceholder: {
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  centerSpacer: {
    flex: 1,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: theme.spacing.sm,
  },
  avatarButton: {
    marginLeft: theme.spacing.xs,
  },
});

