/**
 * Job Detail Screen
 * Full job details with apply button and actions
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { TopBar } from '../components/TopBar';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { ApplyJobModal } from '../components/ApplyJobModal';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { Job } from '../types/job';
import { Star, MapPin, Paperclip, Check } from 'lucide-react-native';
import { jobsApi } from '../utils/api';

type JobDetailRouteParams = {
  jobId: string;
};

export const JobDetailScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<{ params: JobDetailRouteParams }, 'params'>>();
  const { isDark } = useTheme();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const bgColor = isDark ? '#000000' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : theme.colors.surface;
  const textColor = isDark ? '#FFFFFF' : theme.colors.text;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.textSecondary;
  const borderColor = isDark ? '#38383A' : theme.colors.border;

  React.useEffect(() => {
    const loadJob = async () => {
      try {
        const jobData = await jobsApi.getJob(route.params.jobId);
        setJob(jobData);
        setIsBookmarked(jobData.isBookmarked || false);
      } catch (error) {
        console.error('Error loading job:', error);
        Alert.alert('Error', 'Failed to load job details');
      } finally {
        setLoading(false);
      }
    };

    loadJob();
  }, [route.params.jobId]);

  const handleApply = useCallback(() => {
    if (job) {
      setShowApplyModal(true);
    }
  }, [job]);

  const handleSubmitApplication = useCallback(async (jobId: string, message?: string) => {
    try {
      const { applicationsApi } = await import('../utils/api');
      await applicationsApi.applyToJob(jobId, message);
      
      if (job) {
        setJob({ ...job, hasApplied: true, applicationsCount: (job.applicationsCount || 0) + 1 });
      }
      Alert.alert('Success', 'Application submitted successfully!');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit application');
    }
  }, [job]);

  const handleBookmark = useCallback(async () => {
    if (!job) return;
    
    try {
      const { jobsApi } = await import('../utils/api');
      const response = await jobsApi.bookmarkJob(job.id);
      setIsBookmarked(response.bookmarked);
    } catch (error: any) {
      // Revert on error
      setIsBookmarked(!isBookmarked);
      Alert.alert('Error', error.message || 'Failed to update bookmark');
    }
  }, [isBookmarked, job]);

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

  if (loading || !job) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
        <TopBar
          canGoBack={true}
          title="Job Details"
          showSearch={false}
          showBell={false}
          showAvatar={true}
        />
        <View style={styles.loadingContainer}>
          <AppText variant="body" color={textSecondaryColor}>
            Loading...
          </AppText>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <TopBar
        canGoBack={true}
        title="Job Details"
        showSearch={false}
        showBell={false}
        showAvatar={true}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.posterInfo}>
            <InitialsAvatar
              name={job.postedBy.name}
              size={50}
            />
            <View style={styles.posterDetails}>
              <AppText variant="body" style={[styles.posterName, { color: textColor }]}>
                {job.postedBy.name}
              </AppText>
              <AppText variant="caption" color={textSecondaryColor}>
                Posted {formatTimeAgo(job.postedAt)}
              </AppText>
            </View>
          </View>
          <TouchableOpacity onPress={handleBookmark} style={styles.bookmarkButton}>
            <Star 
              size={28} 
              color={isBookmarked ? theme.colors.warning : textSecondaryColor}
              fill={isBookmarked ? theme.colors.warning : 'transparent'}
            />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <AppText variant="h1" style={[styles.title, { color: textColor }]}>
          {job.title}
        </AppText>

        {/* Meta Tags */}
        <View style={styles.metaRow}>
          <View style={[styles.tag, { backgroundColor: theme.colors.primary + '20' }]}>
            <AppText variant="bodySmall" color={theme.colors.primary} style={styles.tagText}>
              {job.category}
            </AppText>
          </View>
          <View style={[styles.tag, { backgroundColor: surfaceColor }]}>
            <AppText variant="bodySmall" color={textColor} style={styles.tagText}>
              {job.type.replace('-', ' ')}
            </AppText>
          </View>
          {job.isRemote && (
            <View style={[styles.tag, { backgroundColor: theme.colors.success + '20' }]}>
              <AppText variant="bodySmall" color={theme.colors.success} style={styles.tagText}>
                Remote
              </AppText>
            </View>
          )}
        </View>

        {/* Location & Applications */}
        <View style={styles.infoRow}>
          <View style={styles.locationRow}>
            <MapPin size={16} color={textSecondaryColor} style={{ marginRight: 4 }} />
            <AppText variant="body" color={textSecondaryColor}>
              {job.isRemote ? 'Remote' : job.location}
            </AppText>
          </View>
          {job.applicationsCount !== undefined && (
            <AppText variant="body" color={textSecondaryColor}>
              • {job.applicationsCount} applications
            </AppText>
          )}
        </View>

        {/* Compensation */}
        {job.compensation && (
          <View style={[styles.compensationBox, { backgroundColor: theme.colors.success + '20', borderColor }]}>
            <AppText variant="body" style={[styles.compensationText, { color: theme.colors.success }]}>
              {job.compensation}
            </AppText>
          </View>
        )}

        {/* Dates */}
        {(job.startDate || job.endDate) && (
          <View style={styles.datesRow}>
            {job.startDate && (
              <View style={styles.dateBox}>
                <AppText variant="caption" color={textSecondaryColor}>Start Date</AppText>
                <AppText variant="bodySmall" color={textColor}>
                  {new Date(job.startDate).toLocaleDateString()}
                </AppText>
              </View>
            )}
            {job.endDate && (
              <View style={styles.dateBox}>
                <AppText variant="caption" color={textSecondaryColor}>End Date</AppText>
                <AppText variant="bodySmall" color={textColor}>
                  {new Date(job.endDate).toLocaleDateString()}
                </AppText>
              </View>
            )}
          </View>
        )}

        {/* Description */}
        <View style={styles.section}>
          <AppText variant="h3" style={[styles.sectionTitle, { color: textColor }]}>
            Description
          </AppText>
          <AppText variant="body" color={textColor} style={styles.description}>
            {job.description}
          </AppText>
        </View>

        {/* Attachments */}
        {job.attachments && job.attachments.length > 0 && (
          <View style={styles.section}>
            <AppText variant="h3" style={[styles.sectionTitle, { color: textColor }]}>
              Attachments
            </AppText>
            {job.attachments.map((attachment) => (
              <TouchableOpacity
                key={attachment.id}
                style={[styles.attachmentItem, { backgroundColor: surfaceColor, borderColor }]}
                onPress={() => Linking.openURL(attachment.url)}
              >
                <View style={styles.attachmentContent}>
                  <Paperclip size={16} color={textColor} style={{ marginRight: 8 }} />
                  <AppText variant="bodySmall" color={textColor}>
                    {attachment.fileName}
                  </AppText>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Apply Button */}
        <View style={styles.applySection}>
          {job.hasApplied ? (
            <View style={[styles.appliedBadge, { backgroundColor: theme.colors.success + '20' }]}>
              <View style={styles.appliedContent}>
                <Check size={20} color={theme.colors.success} style={{ marginRight: 8 }} />
                <AppText variant="body" color={theme.colors.success} style={styles.appliedText}>
                  You have applied for this job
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
      </ScrollView>

      {/* Apply Modal */}
      <ApplyJobModal
        visible={showApplyModal}
        jobId={job.id}
        jobTitle={job.title}
        onClose={() => setShowApplyModal(false)}
        onSubmit={handleSubmitApplication}
        onMessagePoster={() => {
          setShowApplyModal(false);
          navigation.navigate('Screening');
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  posterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  posterDetails: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  posterName: {
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  bookmarkButton: {
    padding: theme.spacing.xs,
  },
  title: {
    fontWeight: '700',
    marginBottom: theme.spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  tag: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  tagText: {
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  compensationBox: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.md,
  },
  compensationText: {
    fontWeight: '700',
  },
  datesRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  dateBox: {
    flex: 1,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
  },
  section: {
    marginBottom: theme.spacing.xl,
  },
  sectionTitle: {
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
  },
  description: {
    lineHeight: 24,
  },
  attachmentItem: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.sm,
  },
  applySection: {
    marginTop: theme.spacing.xl,
    paddingTop: theme.spacing.xl,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  applyButton: {
    width: '100%',
  },
  appliedBadge: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attachmentContent: {
    flexDirection: 'row',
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

