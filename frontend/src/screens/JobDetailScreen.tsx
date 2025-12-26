/**
 * Job Detail Screen
 * Full job details with apply button and actions
 * UI matches design/Screen 13 exactly
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { ApplyJobModal } from '../components/ApplyJobModal';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { Job, JobType } from '../types/job';
import {
  ArrowLeft,
  Share2,
  Bookmark,
  Star,
  MapPin,
  Clock,
  Users,
  Wallet,
  Briefcase,
  CheckCircle,
  Shield,
  Calendar,
  GraduationCap,
  Trophy,
  Send,
  Circle,
  Plus,
  ChevronRight,
  Hammer,
} from 'lucide-react-native';
import { jobsApi } from '../utils/api';

type JobDetailRouteParams = {
  jobId: string;
};

const { width } = Dimensions.get('window');
const colors = {
  ...theme.colors,
  textPrimary: theme.colors.text.primary,
  greenBg: 'rgba(52, 199, 89, 0.1)',
  greenText: theme.colors.success,
  goldBadge: theme.colors.badge.gold,
};

export const JobDetailScreen = () => {
  const navigation = useNavigation<any>();
  const route =
    useRoute<RouteProp<{ params: JobDetailRouteParams }, 'params'>>();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const { isDark } = useTheme();

  React.useEffect(() => {
    const loadJob = async () => {
      try {
        const jobData: any = await jobsApi.getJob(route.params.jobId);
        // Transform API response to Job format
        const job: Job = {
          id: jobData.id,
          title: jobData.title,
          category: jobData.category || 'Other',
          location: jobData.location,
          isRemote: jobData.isRemote || false,
          type: (jobData.type?.toLowerCase().replace(' ', '-') || 'full-time') as JobType,
          description: jobData.description,
          compensation: jobData.salary || jobData.compensation,
          startDate: jobData.startDate,
          endDate: jobData.endDate,
          postedBy: jobData.postedBy || {
            id: '1',
            name: jobData.company || 'Unknown',
            avatarUrl: undefined,
          },
          postedAt: jobData.postedAt || new Date().toISOString(),
          applicationsCount: jobData.applicationsCount,
          isBookmarked: jobData.isBookmarked,
          hasApplied: jobData.hasApplied,
          status: jobData.status || 'published',
          attachments: jobData.attachments,
        };
        setJob(job);
        setIsBookmarked(job.isBookmarked || false);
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

  const handleSubmitApplication = useCallback(
    async (jobId: string, message?: string) => {
      try {
        const { applicationsApi } = await import('../utils/api');
        await applicationsApi.applyToJob(jobId, message);

        if (job) {
          setJob({
            ...job,
            hasApplied: true,
            applicationsCount: (job.applicationsCount || 0) + 1,
          });
        }
        Alert.alert('Success', 'Application submitted successfully!');
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to submit application');
      }
    },
    [job]
  );

  const handleBookmark = useCallback(async () => {
    if (!job) return;

    try {
      const response = await jobsApi.bookmarkJob(job.id);
      setIsBookmarked(response.bookmarked);
    } catch (error: any) {
      setIsBookmarked(!isBookmarked);
      Alert.alert('Error', error.message || 'Failed to update bookmark');
    }
  }, [isBookmarked, job]);

  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600)
      return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800)
      return `${Math.floor(diffInSeconds / 86400)} days ago`;
    return date.toLocaleDateString();
  };

  if (loading || !job) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.headerButton}
          >
            <ArrowLeft size={24} color={colors.primaryDark} />
          </TouchableOpacity>
          <AppText style={styles.headerTitle}>Job Details</AppText>
          <View style={styles.headerRight}>
            <View style={styles.headerButton} />
          </View>
        </View>
        <View style={styles.loadingContainer}>
          <AppText variant="body" color={colors.textSecondary}>
            Loading...
          </AppText>
        </View>
      </SafeAreaView>
    );
  }

  // Dummy data for company and additional sections
  const companyData = {
    name: 'TechCraft Solutions',
    logo: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/b546c75f8d-a07ff6401f300531fee2.png',
    industry: 'Technology & IT Services',
    rating: 4.5,
    reviews: 89,
    employees: '250+',
    projects: '500+',
    years: '15+',
    verified: true,
  };

  const skills = [
    'Custom Furniture',
    'Woodworking',
    'Blueprint Reading',
    'Interior Design',
    'Project Management',
    'Team Leadership',
    'Quality Control',
    'Safety Standards',
  ];

  const responsibilities = [
    'Lead and execute custom furniture and carpentry projects',
    'Read and interpret architectural drawings and specifications',
    'Supervise and mentor junior carpenters',
    'Ensure quality standards and safety protocols are maintained',
    'Collaborate with clients and design teams',
    'Manage project timelines and material requirements',
  ];

  const qualifications = [
    '5-8 years of professional carpentry experience',
    'Proven portfolio of completed projects',
    'Strong knowledge of woodworking tools and techniques',
    'Excellent attention to detail and craftsmanship',
    'Good communication and client interaction skills',
    'Ability to work independently and lead teams',
  ];

  const preferred = [
    'Certification in carpentry or related field',
    'Experience with modern woodworking machinery',
    'Knowledge of CAD software',
  ];

  const benefits = [
    { icon: 'shield', title: 'Health Insurance', subtitle: 'Medical coverage' },
    { icon: 'calendar', title: 'Paid Leave', subtitle: 'Annual & sick leave' },
    {
      icon: 'graduation',
      title: 'Training',
      subtitle: 'Skill development',
    },
    {
      icon: 'trophy',
      title: 'Performance Bonus',
      subtitle: 'Quarterly incentives',
    },
  ];

  const similarJobs = [
    {
      id: '1',
      title: 'Junior Carpenter',
      company: 'BuildPro Industries',
      location: 'Koramangala, Bangalore',
      salary: '₹20K - ₹28K',
      type: 'Full-time',
      color: '#0EA5E9',
    },
    {
      id: '2',
      title: 'Furniture Designer',
      company: 'Design Hub Co.',
      location: 'Indiranagar, Bangalore',
      salary: '₹30K - ₹40K',
      type: 'Full-time',
      color: '#A855F7',
    },
    {
      id: '3',
      title: 'Master Carpenter',
      company: 'Elite Woodworks',
      location: 'HSR Layout, Bangalore',
      salary: '₹40K - ₹55K',
      type: 'Full-time',
      color: '#F97316',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
        >
          <ArrowLeft size={24} color={colors.primaryDark} />
        </TouchableOpacity>
        <AppText style={styles.headerTitle}>Job Details</AppText>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerButton}>
            <Share2 size={20} color={colors.primaryDark} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={handleBookmark}
          >
            <Bookmark
              size={20}
              color={colors.primaryDark}
              fill={isBookmarked ? colors.primaryDark : 'transparent'}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Company Header */}
        <View style={styles.section}>
          <View style={styles.companyHeader}>
            <View style={styles.companyLogoContainer}>
              <Image
                source={{ uri: companyData.logo }}
                style={styles.companyLogo}
                resizeMode="contain"
              />
            </View>
            <View style={styles.companyInfo}>
              <View style={styles.companyNameRow}>
                <AppText style={styles.companyName}>{companyData.name}</AppText>
                {companyData.verified && (
                  <View style={styles.verifiedBadge}>
                    <CheckCircle size={12} color={colors.success} />
                    <AppText style={styles.verifiedText}>Verified</AppText>
                  </View>
                )}
              </View>
              <AppText style={styles.companyIndustry}>
                {companyData.industry}
              </AppText>
              <View style={styles.companyMeta}>
                <View style={styles.ratingRow}>
                  <Star
                    size={12}
                    color={colors.goldBadge}
                    fill={colors.goldBadge}
                  />
                  <AppText style={styles.ratingText}>
                    {companyData.rating}
                  </AppText>
                  <AppText style={styles.reviewsText}>
                    ({companyData.reviews})
                  </AppText>
                </View>
                <AppText style={styles.metaDot}>•</AppText>
                <AppText style={styles.employeesText}>
                  {companyData.employees} employees
                </AppText>
              </View>
            </View>
          </View>
        </View>

        {/* Job Info Card */}
        <View style={styles.section}>
          <AppText style={styles.jobTitle}>Senior Carpenter</AppText>
          <TouchableOpacity>
            <AppText style={styles.jobCompany}>{companyData.name}</AppText>
          </TouchableOpacity>

          <View style={styles.tagsRow}>
            <View style={[styles.tag, styles.tagFullTime]}>
              <AppText style={styles.tagTextFullTime}>Full-time</AppText>
            </View>
            <View style={[styles.tag, styles.tagOnSite]}>
              <AppText style={styles.tagTextOnSite}>On-site</AppText>
            </View>
            <View style={[styles.tag, styles.tagUrgent]}>
              <AppText style={styles.tagTextUrgent}>Urgent</AppText>
            </View>
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Wallet size={16} color={colors.primaryDark} />
                <AppText style={styles.statLabel}>Salary</AppText>
              </View>
              <AppText style={styles.statValue}>₹35K - ₹45K</AppText>
              <AppText style={styles.statSubtext}>per month</AppText>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Briefcase size={16} color={colors.primaryDark} />
                <AppText style={styles.statLabel}>Experience</AppText>
              </View>
              <AppText style={styles.statValue}>5-8 Years</AppText>
              <AppText style={styles.statSubtext}>required</AppText>
            </View>
          </View>

          <View style={styles.infoList}>
            <View style={styles.infoItem}>
              <MapPin size={20} color={colors.primaryDark} />
              <View style={styles.infoContent}>
                <AppText style={styles.infoLabel}>Location</AppText>
                <AppText style={styles.infoValue}>
                  Whitefield, Bangalore, Karnataka 560066
                </AppText>
              </View>
            </View>

            <View style={styles.infoItem}>
              <Clock size={20} color={colors.primaryDark} />
              <View style={styles.infoContent}>
                <AppText style={styles.infoLabel}>Posted</AppText>
                <AppText style={styles.infoValue}>
                  {formatTimeAgo(job.postedAt)}
                </AppText>
              </View>
            </View>

            <View style={styles.infoItem}>
              <Users size={20} color={colors.primaryDark} />
              <View style={styles.infoContent}>
                <AppText style={styles.infoLabel}>Applicants</AppText>
                <AppText style={styles.infoValue}>
                  {job.applicationsCount || 23} professionals applied
                </AppText>
              </View>
            </View>
          </View>
        </View>

        {/* Job Description */}
        <View style={styles.section}>
          <AppText style={styles.sectionTitle}>Job Description</AppText>
          <AppText style={styles.descriptionText}>
            We are seeking an experienced Senior Carpenter to join our
            construction and interior design team. The ideal candidate will have
            extensive experience in custom furniture making, interior woodwork,
            and project management.
          </AppText>
          <AppText style={styles.descriptionText}>
            As a Senior Carpenter, you will be responsible for leading carpentry
            projects from conception to completion, ensuring high-quality
            craftsmanship and timely delivery. You will work closely with our
            design team and clients to bring their visions to life.
          </AppText>

          <View style={styles.subsection}>
            <AppText style={styles.subsectionTitle}>
              Key Responsibilities:
            </AppText>
            {responsibilities.map((item, index) => (
              <View key={index} style={styles.listItem}>
                <CheckCircle
                  size={16}
                  color={colors.success}
                  style={styles.listIcon}
                />
                <AppText style={styles.listText}>{item}</AppText>
              </View>
            ))}
          </View>
        </View>

        {/* Requirements & Skills */}
        <View style={styles.section}>
          <AppText style={styles.sectionTitle}>Requirements & Skills</AppText>

          <View style={styles.subsection}>
            <AppText style={styles.smallSectionTitle}>Required Skills:</AppText>
            <View style={styles.skillsContainer}>
              {skills.map((skill, index) => (
                <View key={index} style={styles.skillTag}>
                  <AppText style={styles.skillText}>{skill}</AppText>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.subsection}>
            <AppText style={styles.smallSectionTitle}>Qualifications:</AppText>
            {qualifications.map((item, index) => (
              <View key={index} style={styles.listItem}>
                <Circle
                  size={6}
                  color={colors.primaryDark}
                  fill={colors.primaryDark}
                  style={styles.bulletIcon}
                />
                <AppText style={styles.qualificationText}>{item}</AppText>
              </View>
            ))}
          </View>

          <View style={styles.subsection}>
            <AppText style={styles.smallSectionTitle}>Preferred:</AppText>
            {preferred.map((item, index) => (
              <View key={index} style={styles.listItem}>
                <Plus
                  size={12}
                  color={colors.success}
                  style={styles.listIcon}
                />
                <AppText style={styles.preferredText}>{item}</AppText>
              </View>
            ))}
          </View>
        </View>

        {/* Benefits & Perks */}
        <View style={styles.section}>
          <AppText style={styles.sectionTitle}>Benefits & Perks</AppText>
          <View style={styles.benefitsGrid}>
            {benefits.map((benefit, index) => (
              <View key={index} style={styles.benefitCard}>
                <View style={styles.benefitIcon}>
                  {benefit.icon === 'shield' && (
                    <Shield size={20} color={colors.success} />
                  )}
                  {benefit.icon === 'calendar' && (
                    <Calendar size={20} color={colors.success} />
                  )}
                  {benefit.icon === 'graduation' && (
                    <GraduationCap size={20} color={colors.success} />
                  )}
                  {benefit.icon === 'trophy' && (
                    <Trophy size={20} color={colors.success} />
                  )}
                </View>
                <View style={styles.benefitContent}>
                  <AppText style={styles.benefitTitle}>{benefit.title}</AppText>
                  <AppText style={styles.benefitSubtitle}>
                    {benefit.subtitle}
                  </AppText>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* About Company */}
        <View style={styles.section}>
          <AppText style={styles.sectionTitle}>
            About {companyData.name}
          </AppText>
          <AppText style={styles.descriptionText}>
            TechCraft Solutions is a leading construction and interior design
            company specializing in residential and commercial projects. With
            over 15 years of experience, we pride ourselves on delivering
            exceptional quality and innovative designs.
          </AppText>

          <View style={styles.companyStats}>
            <View style={styles.companyStatItem}>
              <AppText style={styles.companyStatValue}>
                {companyData.employees}
              </AppText>
              <AppText style={styles.companyStatLabel}>Employees</AppText>
            </View>
            <View style={styles.companyStatItem}>
              <AppText style={styles.companyStatValue}>
                {companyData.projects}
              </AppText>
              <AppText style={styles.companyStatLabel}>Projects</AppText>
            </View>
            <View style={styles.companyStatItem}>
              <AppText style={styles.companyStatValue}>
                {companyData.years}
              </AppText>
              <AppText style={styles.companyStatLabel}>Years</AppText>
            </View>
          </View>

          <TouchableOpacity style={styles.viewProfileButton}>
            <AppText style={styles.viewProfileText}>
              View Company Profile
            </AppText>
            <ChevronRight size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Similar Jobs */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>Similar Jobs</AppText>
            <TouchableOpacity>
              <AppText style={styles.viewAllText}>View All</AppText>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.similarJobsScroll}
          >
            {similarJobs.map(similarJob => (
              <TouchableOpacity
                key={similarJob.id}
                style={styles.similarJobCard}
              >
                <View style={styles.similarJobHeader}>
                  <View
                    style={[
                      styles.similarJobIcon,
                      { backgroundColor: similarJob.color },
                    ]}
                  >
                    <Hammer size={20} color="#FFFFFF" />
                  </View>
                  <View style={styles.similarJobInfo}>
                    <AppText style={styles.similarJobTitle}>
                      {similarJob.title}
                    </AppText>
                    <AppText style={styles.similarJobCompany}>
                      {similarJob.company}
                    </AppText>
                  </View>
                </View>
                <View style={styles.similarJobLocation}>
                  <MapPin size={12} color={colors.textSecondary} />
                  <AppText style={styles.similarJobLocationText}>
                    {similarJob.location}
                  </AppText>
                </View>
                <View style={styles.similarJobFooter}>
                  <AppText style={styles.similarJobSalary}>
                    {similarJob.salary}
                  </AppText>
                  <View style={styles.similarJobTypeTag}>
                    <AppText style={styles.similarJobTypeText}>
                      {similarJob.type}
                    </AppText>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Bottom spacing for fixed button */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Fixed Apply Button */}
      <View style={styles.applyButtonContainer}>
        {job.hasApplied ? (
          <TouchableOpacity style={styles.appliedButton} disabled>
            <CheckCircle size={20} color={colors.textSecondary} />
            <AppText style={styles.appliedButtonText}>Applied</AppText>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
            <Send size={20} color="#FFFFFF" />
            <AppText style={styles.applyButtonText}>Apply Now</AppText>
          </TouchableOpacity>
        )}
      </View>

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
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.panel,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: colors.panel,
    paddingHorizontal: 16,
    paddingVertical: 20,
    marginTop: 8,
  },
  companyHeader: {
    flexDirection: 'row',
    gap: 16,
  },
  companyLogoContainer: {
    width: 64,
    height: 64,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    padding: 8,
  },
  companyLogo: {
    width: '100%',
    height: '100%',
  },
  companyInfo: {
    flex: 1,
  },
  companyNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.greenBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.greenText,
  },
  companyIndustry: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  companyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  reviewsText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  metaDot: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  employeesText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  jobTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 8,
  },
  jobCompany: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
    marginBottom: 12,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tagFullTime: {
    backgroundColor: 'rgba(14, 165, 233, 0.1)',
  },
  tagTextFullTime: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0EA5E9',
  },
  tagOnSite: {
    backgroundColor: colors.greenBg,
  },
  tagTextOnSite: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.greenText,
  },
  tagUrgent: {
    backgroundColor: 'rgba(0, 112, 192, 0.1)',
  },
  tagTextUrgent: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 2,
  },
  statSubtext: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  infoList: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 22,
    marginBottom: 12,
  },
  subsection: {
    marginTop: 16,
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 8,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  listIcon: {
    marginTop: 4,
  },
  bulletIcon: {
    marginTop: 8,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  smallSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 8,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    backgroundColor: colors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  skillText: {
    fontSize: 14,
    color: colors.primary,
  },
  qualificationText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  preferredText: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  benefitsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  benefitCard: {
    width: (width - 56) / 2,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.background,
    padding: 12,
    borderRadius: 8,
  },
  benefitIcon: {
    marginTop: 2,
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 2,
  },
  benefitSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  companyStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    marginVertical: 12,
  },
  companyStatItem: {
    alignItems: 'center',
  },
  companyStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  companyStatLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  viewProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.background,
    paddingVertical: 12,
    borderRadius: 8,
  },
  viewProfileText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.secondary,
  },
  similarJobsScroll: {
    marginLeft: -16,
    paddingLeft: 16,
  },
  similarJobCard: {
    width: 288,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
  },
  similarJobHeader: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  similarJobIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  similarJobInfo: {
    flex: 1,
  },
  similarJobTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  similarJobCompany: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  similarJobLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  similarJobLocationText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  similarJobFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  similarJobSalary: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.primary,
  },
  similarJobTypeTag: {
    backgroundColor: 'rgba(14, 165, 233, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  similarJobTypeText: {
    fontSize: 12,
    color: '#0EA5E9',
  },
  applyButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.panel,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.secondary,
    paddingVertical: 14,
    borderRadius: 8,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  appliedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#D1D5DB',
    paddingVertical: 14,
    borderRadius: 8,
  },
  appliedButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  bottomSpacing: {
    height: 100,
  },
});
