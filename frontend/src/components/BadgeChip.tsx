/**
 * Badge chip component for talent post badges
 * Displays Diamond, Gold, Silver, or Bronze badges with styling
 * As per BRD 4.2 - Badge System Rules
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppText } from './AppText';
import { theme } from '../theme/theme';
import { Gem, Award, Medal, Trophy } from 'lucide-react-native';

type BadgeType = 'diamond' | 'gold' | 'silver' | 'bronze';

interface BadgeChipProps {
  type?: BadgeType;
  badge?: BadgeType | null; // Alternative prop name for compatibility
  size?: 'sm' | 'md' | 'lg' | 'large';
  showLabel?: boolean;
  iconOnly?: boolean;
}

const badgeConfig: Record<BadgeType, { label: string; icon: React.ComponentType<any>; color: string; bgColor: string }> = {
  diamond: { label: 'Diamond', icon: Gem, color: '#B9F2FF', bgColor: '#0EA5E9' },
  gold: { label: 'Gold', icon: Award, color: '#FFD700', bgColor: '#F59E0B' },
  silver: { label: 'Silver', icon: Medal, color: '#C0C0C0', bgColor: '#6B7280' },
  bronze: { label: 'Bronze', icon: Trophy, color: '#CD7F32', bgColor: '#B45309' },
};

export const BadgeChip: React.FC<BadgeChipProps> = ({ 
  type, 
  badge, 
  size = 'md', 
  showLabel = true,
  iconOnly = false,
}) => {
  // Support both 'type' and 'badge' props
  const badgeType = type || badge;
  if (!badgeType) return null;
  
  const config = badgeConfig[badgeType];
  if (!config) return null;

  // Normalize 'large' to 'lg'
  const normalizedSize = size === 'large' ? 'lg' : size;
  
  const sizeStyles = {
    sm: { padding: 4, paddingHorizontal: 8, fontSize: 10, iconSize: 12 },
    md: { padding: 6, paddingHorizontal: 10, fontSize: 12, iconSize: 14 },
    lg: { padding: 8, paddingHorizontal: 14, fontSize: 14, iconSize: 18 },
  };

  const currentSize = sizeStyles[normalizedSize];
  const IconComponent = config.icon;
  
  if (iconOnly) {
    return (
      <View style={[styles.iconOnlyBadge, { backgroundColor: config.bgColor }]}>
        <IconComponent size={currentSize.iconSize} color={config.color} />
      </View>
    );
  }
  
  return (
    <View
      style={[
        styles.badge,
        { 
          backgroundColor: config.bgColor,
          paddingVertical: currentSize.padding,
          paddingHorizontal: currentSize.paddingHorizontal,
        },
      ]}
    >
      <View style={styles.badgeContent}>
        <IconComponent 
          size={currentSize.iconSize} 
          color={config.color} 
          style={showLabel ? { marginRight: 6 } : undefined} 
        />
        {showLabel && (
          <AppText
            variant="caption"
            style={[
              styles.badgeText,
              { fontSize: currentSize.fontSize, color: '#FFFFFF' },
            ]}
          >
            {config.label}
          </AppText>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  badgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeText: {
    fontWeight: '700',
  },
  iconOnlyBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

