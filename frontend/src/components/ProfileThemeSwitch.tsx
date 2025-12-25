/**
 * Profile Theme Switch Component
 * Switch for toggling between light/dark theme in Profile screen
 */

import React from 'react';
import { View, Switch, StyleSheet, Platform } from 'react-native';
import { AppText } from './AppText';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';

interface ProfileThemeSwitchProps {
  label?: string;
}

export const ProfileThemeSwitch: React.FC<ProfileThemeSwitchProps> = ({
  label = 'App theme',
}) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.labelContainer}>
          <AppText variant="body" style={styles.label}>
            {label}
          </AppText>
          <AppText variant="caption" color={theme.colors.textSecondary} style={styles.subtitle}>
            {isDark ? 'Dark theme enabled' : 'Light theme enabled'}
          </AppText>
        </View>
        <Switch
          value={isDark}
          onValueChange={toggleTheme}
          trackColor={{
            false: theme.colors.border,
            true: theme.colors.primary + '80',
          }}
          thumbColor={isDark ? theme.colors.primary : '#FFFFFF'}
          ios_backgroundColor={theme.colors.border}
          style={styles.switch}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
  },
  labelContainer: {
    flex: 1,
  },
  label: {
    fontWeight: '600',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  switch: {
    ...Platform.select({
      ios: {
        transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
      },
    }),
  },
});

