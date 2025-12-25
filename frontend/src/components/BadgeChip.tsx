/**
 * Badge chip component for talent post badges
 * Displays Diamond, Gold, Silver, or Bronze badges with styling
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { theme } from '../theme/theme';
import { Gem, Award, Medal, Trophy } from 'lucide-react-native';

type BadgeType = 'diamond' | 'gold' | 'silver' | 'bronze';

interface BadgeChipProps {
  type: BadgeType;
  size?: 'sm' | 'md' | 'lg';
}

const badgeConfig: Record<BadgeType, { label: string; icon: React.ComponentType<any>; color: string }> = {
  diamond: { label: 'Diamond', icon: Gem, color: theme.colors.diamond },
  gold: { label: 'Gold', icon: Award, color: theme.colors.gold },
  silver: { label: 'Silver', icon: Medal, color: theme.colors.silver },
  bronze: { label: 'Bronze', icon: Trophy, color: theme.colors.bronze },
};

export const BadgeChip: React.FC<BadgeChipProps> = ({ type, size = 'md' }) => {
  const config = badgeConfig[type];
  const sizeStyles = {
    sm: { padding: theme.spacing.xs, fontSize: 10 },
    md: { padding: theme.spacing.sm, fontSize: 12 },
    lg: { padding: theme.spacing.md, fontSize: 14 },
  };

  const IconComponent = config.icon;
  const iconSize = size === 'sm' ? 10 : size === 'md' ? 12 : 14;
  
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.color },
        { padding: sizeStyles[size].padding },
      ]}
    >
      <View style={styles.badgeContent}>
        <IconComponent size={iconSize} color={theme.colors.text} style={{ marginRight: 4 }} />
        <AppText
          variant="caption"
          style={[
            styles.badgeText,
            { fontSize: sizeStyles[size].fontSize },
          ]}
        >
          {config.label}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: theme.borderRadius.full,
    alignSelf: 'flex-start',
  },
  badgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeText: {
    fontWeight: '600',
    color: theme.colors.text,
  },
});

