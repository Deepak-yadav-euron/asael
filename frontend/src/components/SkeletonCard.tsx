/**
 * Skeleton Card Component
 * Loading placeholder for talent cards
 */

import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_PADDING = theme.spacing.md * 2;
const CARD_WIDTH = SCREEN_WIDTH - CARD_PADDING;

export const SkeletonCard: React.FC = () => {
  const { isDark } = useTheme();
  const bgColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const shimmerColor = isDark ? '#2C2C2E' : theme.colors.surface;

  return (
    <View style={[styles.card, { backgroundColor: bgColor }]}>
      {/* Header Skeleton */}
      <View style={styles.header}>
        <View style={styles.userSection}>
          <View style={[styles.avatarSkeleton, { backgroundColor: shimmerColor }]} />
          <View style={styles.userInfoSkeleton}>
            <View style={[styles.lineSkeleton, { backgroundColor: shimmerColor, width: 100 }]} />
            <View style={[styles.lineSkeleton, { backgroundColor: shimmerColor, width: 80, marginTop: 8 }]} />
          </View>
        </View>
        <View style={[styles.badgeSkeleton, { backgroundColor: shimmerColor }]} />
      </View>

      {/* Media Skeleton */}
      <View style={[styles.mediaSkeleton, { backgroundColor: shimmerColor }]} />

      {/* Actions Skeleton */}
      <View style={styles.actionsRow}>
        <View style={[styles.actionSkeleton, { backgroundColor: shimmerColor }]} />
        <View style={[styles.categorySkeleton, { backgroundColor: shimmerColor }]} />
      </View>

      {/* Metadata Skeleton */}
      <View style={styles.metadataRow}>
        <View style={[styles.metadataSkeleton, { backgroundColor: shimmerColor, width: 100 }]} />
        <View style={[styles.metadataSkeleton, { backgroundColor: shimmerColor, width: 60 }]} />
      </View>

      {/* Button Skeleton */}
      <View style={[styles.buttonSkeleton, { backgroundColor: shimmerColor }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    borderRadius: 12,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarSkeleton: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  userInfoSkeleton: {
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  lineSkeleton: {
    height: 14,
    borderRadius: 4,
  },
  badgeSkeleton: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  mediaSkeleton: {
    width: '100%',
    height: 240,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xs,
  },
  actionSkeleton: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  categorySkeleton: {
    width: 60,
    height: 24,
    borderRadius: theme.borderRadius.md,
  },
  metadataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
    paddingTop: theme.spacing.xs,
  },
  metadataSkeleton: {
    height: 12,
    borderRadius: 4,
  },
  buttonSkeleton: {
    width: '100%',
    height: 44,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.xs,
  },
});

