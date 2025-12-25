/**
 * Notifications Screen
 * Matches design exactly - Screen 11
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { theme } from '../theme/theme';
import {
  ArrowLeft,
  CheckCircle,
  Briefcase,
  Star,
  Trophy,
  Gift,
  Info,
  Bell,
  UserPlus,
  MessageSquare,
} from 'lucide-react-native';

const notifications = [
  {
    id: '1',
    type: 'enquiry',
    title: 'Sneha Reddy sent you an enquiry',
    message: 'Interested in custom wardrobe design for bedroom. Looking for modern style with sliding doors.',
    time: '2 minutes ago',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-7.jpg',
    name: 'Sneha Reddy',
    isRead: false,
    section: 'Today',
  },
  {
    id: '2',
    type: 'rating',
    title: 'Arjun Mehta rated your work 5 stars',
    message: 'Excellent work! The custom furniture exceeded our expectations. Highly professional.',
    time: '1 hour ago',
    icon: 'star',
    isRead: false,
    section: 'Today',
  },
  {
    id: '3',
    type: 'follow',
    title: 'Kavya Nair started following you',
    message: 'Interior Designer from Koramangala is now following your work.',
    time: '3 hours ago',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-6.jpg',
    name: 'Kavya Nair',
    isRead: false,
    section: 'Today',
  },
  {
    id: '4',
    type: 'job',
    title: 'New job matching your skills',
    message: 'Custom dining table needed in Indiranagar. Budget: ₹25,000-₹30,000',
    time: '5 hours ago',
    icon: 'briefcase',
    isRead: true,
    section: 'Today',
  },
  {
    id: '5',
    type: 'enquiry',
    title: 'Ramesh Kumar sent you an enquiry',
    message: 'Need renovation work for living room. Interested in your portfolio.',
    time: 'Yesterday at 6:30 PM',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-4.jpg',
    name: 'Ramesh Kumar',
    isRead: true,
    section: 'Yesterday',
  },
  {
    id: '6',
    type: 'system',
    title: 'Your profile is now verified',
    message: 'Congratulations! Your professional profile has been verified by Asael.',
    time: 'Yesterday at 2:15 PM',
    icon: 'check',
    isRead: true,
    section: 'Yesterday',
  },
  {
    id: '7',
    type: 'follow',
    title: 'Vikram Singh started following you',
    message: 'Painter & Decorator from Whitefield is now following your work.',
    time: 'Yesterday at 10:45 AM',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-9.jpg',
    name: 'Vikram Singh',
    isRead: true,
    section: 'Yesterday',
  },
  {
    id: '8',
    type: 'rating',
    title: 'Priya Sharma rated your work 4 stars',
    message: 'Great quality work. Very satisfied with the final result.',
    time: 'Yesterday at 9:20 AM',
    icon: 'star',
    isRead: true,
    section: 'Yesterday',
  },
  {
    id: '9',
    type: 'job',
    title: '3 new jobs matching your skills',
    message: 'Kitchen renovation, bedroom wardrobe, and living room furniture projects.',
    time: '3 days ago',
    icon: 'briefcase',
    isRead: true,
    section: 'This Week',
  },
  {
    id: '10',
    type: 'achievement',
    title: 'Achievement unlocked: 100 projects',
    message: 'Congratulations! You\'ve completed 100 projects on Asael.',
    time: '4 days ago',
    icon: 'trophy',
    isRead: true,
    section: 'This Week',
  },
  {
    id: '11',
    type: 'enquiry',
    title: 'Meera Iyer sent you an enquiry',
    message: 'Looking for custom bookshelf design. Interested in discussing details.',
    time: '5 days ago',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
    name: 'Meera Iyer',
    isRead: true,
    section: 'This Week',
  },
  {
    id: '12',
    type: 'system',
    title: 'You reached 150K followers!',
    message: 'Your profile is growing! Keep up the great work.',
    time: '6 days ago',
    icon: 'bell',
    isRead: true,
    section: 'This Week',
  },
  {
    id: '13',
    type: 'follow',
    title: 'Suresh Nair started following you',
    message: 'Gardener from HSR Layout is now following your work.',
    time: '6 days ago',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg',
    name: 'Suresh Nair',
    isRead: true,
    section: 'This Week',
  },
  {
    id: '14',
    type: 'system',
    title: 'Special offer: Premium subscription',
    message: 'Get 50% off on your first month of premium membership.',
    time: '2 weeks ago',
    icon: 'gift',
    isRead: true,
    section: 'Earlier',
  },
  {
    id: '15',
    type: 'system',
    title: 'New features available',
    message: 'Check out our latest app updates including video portfolios and instant booking.',
    time: '3 weeks ago',
    icon: 'info',
    isRead: true,
    section: 'Earlier',
  },
];

const getIconComponent = (icon: string) => {
  const iconSize = 20;
  const iconColor = theme.colors.secondary;
  
  switch (icon) {
    case 'star':
      return <Star size={iconSize} color="#FFFFFF" fill="#FFFFFF" />;
    case 'briefcase':
      return <Briefcase size={iconSize} color={iconColor} />;
    case 'check':
      return <CheckCircle size={iconSize} color={theme.colors.primary} />;
    case 'trophy':
      return <Trophy size={iconSize} color={theme.colors.accent} />;
    case 'bell':
      return <Bell size={iconSize} color={theme.colors.primary} />;
    case 'gift':
      return <Gift size={iconSize} color={iconColor} />;
    case 'info':
      return <Info size={iconSize} color={theme.colors.primary} />;
    default:
      return null;
  }
};

const getIconBackground = (icon: string) => {
  switch (icon) {
    case 'star':
      return theme.colors.badge.gold;
    case 'briefcase':
      return '#E0F2FE';
    case 'check':
      return '#E0F2FE';
    case 'trophy':
      return '#E0F2FE';
    case 'bell':
      return '#E0F2FE';
    case 'gift':
      return '#E0F2FE';
    case 'info':
      return '#E0F2FE';
    default:
      return theme.colors.background;
  }
};

export const NotificationsScreen = () => {
  const navigation = useNavigation<any>();
  const [activeFilter, setActiveFilter] = useState('All');

  const filters = ['All', 'Enquiries', 'Jobs', 'System'];

  const filteredNotifications = notifications.filter((notif) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Enquiries') return notif.type === 'enquiry';
    if (activeFilter === 'Jobs') return notif.type === 'job';
    if (activeFilter === 'System') return notif.type === 'system' || notif.type === 'rating' || notif.type === 'follow' || notif.type === 'achievement';
    return true;
  });

  const groupedNotifications = filteredNotifications.reduce((acc, notif) => {
    if (!acc[notif.section]) {
      acc[notif.section] = [];
    }
    acc[notif.section].push(notif);
    return acc;
  }, {} as Record<string, typeof notifications>);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft size={24} color={theme.colors.primaryDark} />
          </TouchableOpacity>
          <AppText style={styles.headerTitle}>Notifications</AppText>
          <TouchableOpacity>
            <AppText style={styles.markAllText}>Mark all read</AppText>
          </TouchableOpacity>
        </View>

        {/* Filter Chips */}
        <View style={styles.filterContainer}>
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterChip,
                activeFilter === filter && styles.filterChipActive,
              ]}
              onPress={() => setActiveFilter(filter)}
            >
              <AppText
                style={[
                  styles.filterText,
                  activeFilter === filter && styles.filterTextActive,
                ]}
              >
                {filter}
              </AppText>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {Object.entries(groupedNotifications).map(([section, items]) => (
          <View key={section} style={styles.section}>
            <AppText style={styles.sectionTitle}>{section.toUpperCase()}</AppText>
            <View style={styles.notificationsList}>
              {items.map((notif) => (
                <TouchableOpacity
                  key={notif.id}
                  style={[
                    styles.notificationCard,
                    !notif.isRead && styles.notificationCardUnread,
                  ]}
                  activeOpacity={0.7}
                >
                  {!notif.isRead && (
                    <View style={styles.unreadIndicator} />
                  )}
                  <View style={styles.notificationContent}>
                    <InitialsAvatar
                      name={notif.name || 'User'}
                      size={40}
                    />
                    <View style={styles.notificationText}>
                      <AppText style={styles.notificationTitle}>{notif.title}</AppText>
                      <AppText style={styles.notificationMessage}>{notif.message}</AppText>
                      <AppText style={styles.notificationTime}>{notif.time}</AppText>
                    </View>
                    <View style={styles.chevron}>
                      <AppText style={styles.chevronText}>›</AppText>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* All Caught Up */}
        <View style={styles.allCaughtUp}>
          <View style={styles.allCaughtUpIcon}>
            <CheckCircle size={32} color={theme.colors.primary} />
          </View>
          <AppText style={styles.allCaughtUpText}>You're all caught up!</AppText>
        </View>
      </ScrollView>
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
    paddingTop: 16,
    paddingBottom: 12,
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
  markAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.secondary,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    overflow: 'scroll',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.background,
  },
  filterChipActive: {
    backgroundColor: theme.colors.secondary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text.primary,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  notificationsList: {
    gap: 8,
  },
  notificationCard: {
    backgroundColor: theme.colors.panel,
    borderRadius: 12,
    padding: 16,
    ...theme.shadows.sm,
    position: 'relative',
  },
  notificationCardUnread: {
    backgroundColor: theme.colors.panel,
  },
  unreadIndicator: {
    position: 'absolute',
    left: 8,
    top: '50%',
    transform: [{ translateY: -4 }],
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.secondary,
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationText: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  notificationMessage: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  notificationTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  chevron: {
    marginLeft: 8,
  },
  chevronText: {
    fontSize: 20,
    color: '#9CA3AF',
  },
  allCaughtUp: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  allCaughtUpIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    ...theme.shadows.sm,
  },
  allCaughtUpText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
});
