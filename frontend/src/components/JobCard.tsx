/**
 * Job Card Component
 * Modern card display for job listings
 */

import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AppText } from './AppText';
import { AppButton } from './AppButton';
import { InitialsAvatar } from './InitialsAvatar';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { Job } from '../types/job';
import { Star, MapPin, Check } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_PADDING = theme.spacing.md * 2;
const CARD_WIDTH = SCREEN_WIDTH - CARD_PADDING;

interface JobCardProps {
  job: Job;
  onApply?: (jobId: string) => void;
  onBookmark?: (jobId: string) => void;
  onPress?: (jobId: string) => void;
}

const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  return date.toLocaleDateString();
};

const getJobTypeLabel = (type: string): string => {
  switch (type) {
    case 'full-time':
      return 'Full Time';
    case 'part-time':
      return 'Part Time';
    case 'internship':
      return 'Internship';
    default:
      return type;
  }
};

export const JobCard: React.FC<JobCardProps> = ({
  job,
  onApply,
  onBookmark,
  onPress,
}) => {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();

  const bgColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : theme.colors.surface;
  const textColor = isDark ? '#FFFFFF' : theme.colors.text;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.textSecondary;
  const borderColor = isDark ? '#38383A' : theme.colors.border;

  const handlePress = () => {
    if (onPress) {
      onPress(job.id);
    } else {
      navigation.navigate('JobDetail', { jobId: job.id });
    }
  };

  const handleApply = (e?: any) => {
    e?.stopPropagation();
    onApply?.(job.id);
  };

  const handleBookmark = (e?: any) => {
    e?.stopPropagation();
    onBookmark?.(job.id);
  };

  const excerpt = job.description.length > 120
    ? job.description.substring(0, 120) + '...'
    : job.description;

  return (
    <TouchableOpacity
      activeOpacity={0.95}
      onPress={handlePress}
      style={[styles.card, { backgroundColor: bgColor, borderColor }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.posterInfo}>
          <InitialsAvatar
            name={job.postedBy.name}
            size={40}
          />
          <View style={styles.posterDetails}>
            <AppText variant="bodySmall" style={[styles.posterName, { color: textColor }]}>
              {job.postedBy.name}
            </AppText>
            <AppText variant="caption" color={textSecondaryColor}>
              {formatTimeAgo(job.postedAt)}
            </AppText>
          </View>
        </View>
        <TouchableOpacity
          onPress={handleBookmark}
          style={styles.bookmarkButton}
          activeOpacity={0.7}
        >
          <Star 
            size={24} 
            color={job.isBookmarked ? theme.colors.warning : textSecondaryColor}
            fill={job.isBookmarked ? theme.colors.warning : 'transparent'}
          />
        </TouchableOpacity>
      </View>

      {/* Title */}
      <AppText variant="h3" style={[styles.title, { color: textColor }]}>
        {job.title}
      </AppText>

      {/* Meta Tags */}
      <View style={styles.metaRow}>
        <View style={[styles.tag, { backgroundColor: surfaceColor }]}>
          <AppText variant="caption" color={theme.colors.primary} style={styles.tagText}>
            {job.category}
          </AppText>
        </View>
        <View style={[styles.tag, { backgroundColor: surfaceColor }]}>
          <AppText variant="caption" color={textSecondaryColor} style={styles.tagText}>
            {getJobTypeLabel(job.type)}
          </AppText>
        </View>
        {job.isRemote && (
          <View style={[styles.tag, { backgroundColor: theme.colors.success + '20' }]}>
            <AppText variant="caption" color={theme.colors.success} style={styles.tagText}>
              Remote
            </AppText>
          </View>
        )}
      </View>

      {/* Location */}
      <View style={styles.locationRow}>
        <MapPin size={12} color={textSecondaryColor} style={{ marginRight: 4 }} />
        <AppText variant="caption" color={textSecondaryColor}>
          {job.isRemote ? 'Remote' : job.location}
        </AppText>
        {job.applicationsCount !== undefined && (
          <AppText variant="caption" color={textSecondaryColor}>
            • {job.applicationsCount} applications
          </AppText>
        )}
      </View>

      {/* Description Excerpt */}
      <AppText
        variant="bodySmall"
        color={textSecondaryColor}
        style={styles.excerpt}
        numberOfLines={2}
      >
        {excerpt}
      </AppText>

      {/* Compensation */}
      {job.compensation && (
        <AppText variant="bodySmall" style={[styles.compensation, { color: theme.colors.success }]}>
          {job.compensation}
        </AppText>
      )}

      {/* Actions */}
      <View style={styles.actionsRow}>
        {job.hasApplied ? (
          <View style={[styles.appliedBadge, { backgroundColor: theme.colors.success + '20' }]}>
            <View style={styles.appliedContent}>
              <Check size={16} color={theme.colors.success} style={{ marginRight: 4 }} />
              <AppText variant="bodySmall" color={theme.colors.success} style={styles.appliedText}>
                Applied {job.applicationStatus && `• ${job.applicationStatus}`}
              </AppText>
            </View>
          </View>
        ) : (
          <AppButton
            title="Apply Now"
            variant="primary"
            onPress={handleApply}
            style={styles.applyButton}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    borderRadius: 12,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  posterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  posterDetails: {
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  posterName: {
    fontWeight: '600',
    marginBottom: 2,
  },
  bookmarkButton: {
    padding: theme.spacing.xs,
  },
  title: {
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  tag: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.md,
  },
  tagText: {
    fontWeight: '600',
    fontSize: 11,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
    gap: theme.spacing.xs,
  },
  excerpt: {
    marginBottom: theme.spacing.sm,
    lineHeight: 18,
  },
  compensation: {
    fontWeight: '600',
    marginBottom: theme.spacing.sm,
  },
  actionsRow: {
    marginTop: theme.spacing.xs,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  applyButton: {
    width: '100%',
  },
  appliedBadge: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  appliedContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appliedText: {
    fontWeight: '600',
  },
});

