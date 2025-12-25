/**
 * Jobs List Screen
 * Matches design exactly - Screen 12
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { theme } from '../theme/theme';
import { mockJobs } from '../utils/mockData';
import {
  Bell,
  Search,
  SlidersHorizontal,
  Bookmark,
  MapPin,
  Wallet,
  Clock,
  Users,
  Eye,
  Check,
  ArrowDown,
} from 'lucide-react-native';

const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 3600)
    return `${Math.floor(diffInSeconds / 60)} hours ago`;
  if (diffInSeconds < 86400)
    return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 604800)
    return `${Math.floor(diffInSeconds / 86400)} days ago`;
  return date.toLocaleDateString();
};

const getJobTypeColor = (type: string) => {
  switch (type.toLowerCase()) {
    case 'full-time':
      return { bg: '#D1FAE5', text: '#065F46' };
    case 'part-time':
      return { bg: '#FED7AA', text: '#9A3412' };
    case 'contract':
      return { bg: '#E9D5FF', text: '#6B21A8' };
    case 'gig':
      return { bg: '#DBEAFE', text: '#1E40AF' };
    default:
      return { bg: '#E5E7EB', text: '#374151' };
  }
};

export const JobsListScreen = () => {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState('Browse');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookmarkedJobs, setBookmarkedJobs] = useState<Set<string>>(new Set());

  const handleBookmark = (jobId: string) => {
    setBookmarkedJobs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(jobId)) {
        newSet.delete(jobId);
      } else {
        newSet.add(jobId);
      }
      return newSet;
    });
  };

  const renderJobCard = ({ item }: { item: any }) => {
    const isBookmarked = bookmarkedJobs.has(item.id);
    const typeColor = getJobTypeColor(item.type);

    return (
      <View style={styles.jobCard}>
        {/* Header */}
        <View style={styles.jobHeader}>
          <View style={styles.posterInfo}>
            <View style={styles.avatarContainer}>
              <InitialsAvatar
                name={item.postedBy?.name || item.companyName || 'Company'}
                size={48}
              />
              <View style={styles.verifiedBadge}>
                <Check size={10} color="#FFFFFF" />
              </View>
            </View>
            <View style={styles.posterDetails}>
              <AppText style={styles.jobTitle}>{item.title}</AppText>
              <AppText style={styles.posterName}>
                Posted by {item.postedBy?.name || item.company}
              </AppText>
            </View>
          </View>
          <TouchableOpacity onPress={() => handleBookmark(item.id)}>
            <Bookmark
              size={20}
              color={isBookmarked ? theme.colors.secondary : '#9CA3AF'}
              fill={isBookmarked ? theme.colors.secondary : 'transparent'}
            />
          </TouchableOpacity>
        </View>

        {/* Tags */}
        <View style={styles.tagsRow}>
          <View style={[styles.tag, { backgroundColor: typeColor.bg }]}>
            <AppText style={[styles.tagText, { color: typeColor.text }]}>
              {item.type}
            </AppText>
          </View>
          <View
            style={[
              styles.tag,
              { backgroundColor: `${theme.colors.primary}1A` },
            ]}
          >
            <AppText style={[styles.tagText, { color: theme.colors.primary }]}>
              {item.category}
            </AppText>
          </View>
          {item.isUrgent && (
            <View
              style={[
                styles.tag,
                { backgroundColor: `${theme.colors.accent}1A` },
              ]}
            >
              <AppText style={[styles.tagText, { color: theme.colors.accent }]}>
                Urgent
              </AppText>
            </View>
          )}
        </View>

        {/* Details */}
        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <MapPin size={12} color={theme.colors.primaryDark} />
            <AppText style={styles.detailText}>{item.location}</AppText>
          </View>
          <View style={styles.detailItem}>
            <Wallet size={12} color={theme.colors.primaryDark} />
            <AppText style={[styles.detailText, styles.detailTextBold]}>
              {item.salary || item.compensation}
            </AppText>
          </View>
          <View style={styles.detailItem}>
            <Clock size={12} color={theme.colors.text.secondary} />
            <AppText style={[styles.detailText, styles.detailTextSmall]}>
              Posted {formatTimeAgo(item.postedAt || item.postedDate)}
            </AppText>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.jobFooter}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Users size={12} color={theme.colors.text.secondary} />
              <AppText style={styles.statText}>
                {item.applicantsCount || 0} applicants
              </AppText>
            </View>
            <View style={styles.statItem}>
              <Eye size={12} color={theme.colors.text.secondary} />
              <AppText style={styles.statText}>
                {item.viewsCount || 0} views
              </AppText>
            </View>
          </View>
          <AppButton
            title="Apply Now"
            variant="primary"
            onPress={() => navigation.navigate('JobDetail', { jobId: item.id })}
            style={styles.applyButton}
          />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <AppText style={styles.headerTitle}>Jobs</AppText>
          <TouchableOpacity
            style={styles.bellButton}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Bell size={20} color={theme.colors.primaryDark} />
            <View style={styles.badge}>
              <AppText style={styles.badgeText}>5</AppText>
            </View>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Search size={16} color="#9CA3AF" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search jobs by keyword..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          <TouchableOpacity
            style={[styles.filterChip, styles.filterChipActive]}
          >
            <SlidersHorizontal size={14} color="#FFFFFF" />
            <AppText
              style={[styles.filterChipText, styles.filterChipTextActive]}
            >
              All Filters
            </AppText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <AppText style={styles.filterChipText}>Carpenter</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <AppText style={styles.filterChipText}>Near Me</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <AppText style={styles.filterChipText}>Full-time</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.filterChip}>
            <AppText style={styles.filterChipText}>This Week</AppText>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'Browse' && styles.tabActive]}
          onPress={() => setActiveTab('Browse')}
        >
          <AppText
            style={[
              styles.tabText,
              activeTab === 'Browse' && styles.tabTextActive,
            ]}
          >
            Browse
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'Applications' && styles.tabActive]}
          onPress={() => setActiveTab('Applications')}
        >
          <AppText
            style={[
              styles.tabText,
              activeTab === 'Applications' && styles.tabTextActive,
            ]}
          >
            My Applications
          </AppText>
          <View style={styles.tabBadge}>
            <AppText style={styles.tabBadgeText}>3</AppText>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'Posted' && styles.tabActive]}
          onPress={() => setActiveTab('Posted')}
        >
          <AppText
            style={[
              styles.tabText,
              activeTab === 'Posted' && styles.tabTextActive,
            ]}
          >
            Posted
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Jobs Count */}
      <View style={styles.countContainer}>
        <AppText style={styles.countText}>
          <AppText style={styles.countNumber}>247</AppText> jobs found
        </AppText>
        <TouchableOpacity style={styles.sortButton}>
          <ArrowDown size={12} color={theme.colors.secondary} />
          <AppText style={styles.sortText}>Sort by: Recent</AppText>
        </TouchableOpacity>
      </View>

      {/* Jobs List */}
      <FlatList
        data={mockJobs}
        keyExtractor={item => item.id}
        renderItem={renderJobCard}
        contentContainerStyle={styles.jobsList}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateJob')}
      >
        <AppText style={styles.fabText}>+</AppText>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    backgroundColor: theme.colors.panel,
    paddingHorizontal: 16,
    paddingVertical: 16,
    ...theme.shadows.sm,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  bellButton: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 12,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.primaryDark,
  },
  filterScroll: {
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
    gap: 6,
  },
  filterChipActive: {
    backgroundColor: theme.colors.secondary,
    borderColor: theme.colors.secondary,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.panel,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.secondary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.secondary,
  },
  tabTextActive: {
    fontWeight: '600',
    color: theme.colors.secondary,
  },
  tabBadge: {
    backgroundColor: '#EF4444',
    borderRadius: 12,
    paddingHorizontal: 7,
    paddingVertical: 3,
    minWidth: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  countContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.colors.panel,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  countText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  countNumber: {
    fontWeight: '600',
    color: theme.colors.primary,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sortText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.secondary,
  },
  jobsList: {
    padding: 16,
    paddingBottom: 100,
  },
  jobCard: {
    backgroundColor: theme.colors.panel,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...theme.shadows.md,
  },
  jobHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  posterInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 8,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterDetails: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 2,
  },
  posterName: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
  },
  detailsRow: {
    gap: 8,
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: theme.colors.primary,
  },
  detailTextBold: {
    fontWeight: '600',
  },
  detailTextSmall: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  jobFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  applyButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    minWidth: 100,
  },
  fab: {
    position: 'absolute',
    bottom: 96,
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
  fabText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
