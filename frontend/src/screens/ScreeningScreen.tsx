/**
 * DM / Enquiries Screen
 * Modern chat-style interface for managing enquiries and conversations
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  SafeAreaView,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { TopBar } from '../components/TopBar';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { Check, X, Clock, MessageCircle, Search } from 'lucide-react-native';
import { useEnquiries, Enquiry } from '../hooks/useEnquiries';
import { useAlert } from '../context/AlertContext';

type FilterTab = 'all' | 'pending' | 'accepted' | 'rejected';

const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  
  const days = Math.floor(diffInSeconds / 86400);
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString();
};

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'accepted':
      return theme.colors.success;
    case 'rejected':
      return theme.colors.error;
    default:
      return theme.colors.warning;
  }
};

const getStatusIcon = (status: string, size: number = 12) => {
  switch (status) {
    case 'accepted':
      return <Check size={size} color={theme.colors.success} />;
    case 'rejected':
      return <X size={size} color={theme.colors.error} />;
    default:
      return <Clock size={size} color={theme.colors.warning} />;
  }
};

interface EnquiryItemProps {
  item: Enquiry;
  bgColor: string;
  surfaceColor: string;
  textColor: string;
  borderColor: string;
  textSecondaryColor: string;
  onPress: (enquiry: Enquiry) => void;
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
}

const EnquiryItem: React.FC<EnquiryItemProps> = ({
  item,
  bgColor,
  surfaceColor,
  textColor,
  borderColor,
  textSecondaryColor,
  onPress,
  onAccept,
  onReject,
}) => {
  const statusColor = getStatusColor(item.status);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => onPress(item)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.enquiryCard, { backgroundColor: bgColor, borderColor }]}
      >
        <View style={styles.enquiryContent}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            <InitialsAvatar
              name={item.userName}
              size={56}
            />
            {item.isUnread && (
              <View style={[styles.unreadBadge, { backgroundColor: theme.colors.primary }]} />
            )}
          </View>

          {/* Content */}
          <View style={styles.messageContent}>
            <View style={styles.messageHeader}>
              <View style={styles.messageHeaderLeft}>
                <AppText variant="body" style={[styles.userName, { color: textColor }]}>
                  {item.userName}
                </AppText>
                <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              </View>
              <AppText variant="caption" color={textSecondaryColor} style={styles.timestamp}>
                {formatTimeAgo(item.timestamp)}
              </AppText>
            </View>

            <AppText
              variant="caption"
              color={theme.colors.primary}
              style={styles.postTitle}
              numberOfLines={1}
            >
              Re: {item.postTitle}
            </AppText>

            <AppText
              variant="bodySmall"
              color={textSecondaryColor}
              style={[styles.lastMessage, item.isUnread && { color: textColor, fontWeight: '600' }]}
              numberOfLines={2}
            >
              {item.lastMessage || item.message}
            </AppText>

            {item.messageCount && item.messageCount > 1 && (
              <View style={[styles.messageCountBadge, { backgroundColor: surfaceColor }]}>
                <AppText variant="caption" color={textSecondaryColor}>
                  {item.messageCount} messages
                </AppText>
              </View>
            )}
          </View>
        </View>

        {/* Status Badge */}
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
          <View style={styles.statusBadgeContent}>
            {getStatusIcon(item.status, 12)}
            <AppText variant="caption" color={statusColor} style={styles.statusText}>
              {' '}{item.status.toUpperCase()}
            </AppText>
          </View>
        </View>

        {/* Actions for Pending - Only show for received enquiries (not sent by current user) */}
        {item.status === 'pending' && !item.isSent && (
          <View style={styles.actionsRow}>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                onReject(item.id);
              }}
              style={[styles.actionButton, styles.rejectButton, { borderColor }]}
              activeOpacity={0.7}
            >
              <AppText variant="bodySmall" color={theme.colors.error}>
                Reject
              </AppText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                onAccept(item.id);
              }}
              style={[styles.actionButton, styles.acceptButton, { backgroundColor: theme.colors.success }]}
              activeOpacity={0.7}
            >
              <AppText variant="bodySmall" color="#FFFFFF">
                Accept
              </AppText>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

export const ScreeningScreen = () => {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const { showAlert } = useAlert();
  const { enquiries: fetchedEnquiries, loading, refresh, unreadCount, error } = useEnquiries();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Update enquiries when fetched
  React.useEffect(() => {
    setEnquiries(fetchedEnquiries);
  }, [fetchedEnquiries]);

  const bgColor = isDark ? '#000000' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : theme.colors.surface;
  const textColor = isDark ? '#FFFFFF' : theme.colors.text;
  const borderColor = isDark ? '#38383A' : theme.colors.border;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.textSecondary;

  const filteredEnquiries = enquiries.filter((enquiry) => {
    const matchesTab =
      activeTab === 'all' || enquiry.status === activeTab;
    const matchesSearch =
      !searchQuery ||
      enquiry.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      enquiry.postTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      enquiry.message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleAccept = useCallback(async (id: string) => {
    try {
      const { enquiriesApi } = await import('../utils/api');
      await enquiriesApi.acceptEnquiry(id);
      setEnquiries((prev) =>
        prev.map((enquiry) =>
          enquiry.id === id ? { ...enquiry, status: 'accepted' as const, isUnread: false } : enquiry
        )
      );
      refresh();
    } catch (error) {
      console.error('Error accepting enquiry:', error);
    }
  }, [refresh]);

  const handleReject = useCallback(async (id: string) => {
    try {
      const { enquiriesApi } = await import('../utils/api');
      await enquiriesApi.rejectEnquiry(id);
      setEnquiries((prev) =>
        prev.map((enquiry) =>
          enquiry.id === id ? { ...enquiry, status: 'rejected' as const, isUnread: false } : enquiry
        )
      );
      refresh();
    } catch (error) {
      console.error('Error rejecting enquiry:', error);
    }
  }, [refresh]);

  const handleMessage = useCallback((id: string, status: string) => {
    // Only navigate to chat if enquiry is accepted
    if (status === 'accepted') {
      navigation.navigate('Chat', { enquiryId: id });
    } else if (status === 'pending') {
      // Show alert for pending status
      showAlert(
        'Request Pending',
        'This request is still pending. You can chat once it has been accepted.',
        'info'
      );
    } else if (status === 'rejected') {
      // Show alert for rejected status
      showAlert(
        'Request Rejected',
        'This request has been rejected.',
        'warning'
      );
    }
  }, [navigation, showAlert]);

  const handleEnquiryPress = useCallback((enquiry: Enquiry) => {
    handleMessage(enquiry.id, enquiry.status);
  }, [handleMessage]);

  const tabs: { key: FilterTab; label: string; count?: number }[] = [
    { key: 'all', label: 'All', count: enquiries.length },
    {
      key: 'pending',
      label: 'Pending',
      count: enquiries.filter((e) => e.status === 'pending').length,
    },
    {
      key: 'accepted',
      label: 'Accepted',
      count: enquiries.filter((e) => e.status === 'accepted').length,
    },
    {
      key: 'rejected',
      label: 'Rejected',
      count: enquiries.filter((e) => e.status === 'rejected').length,
    },
  ];

  const renderEnquiry = ({ item }: { item: Enquiry }) => (
    <EnquiryItem
      item={item}
      bgColor={bgColor}
      surfaceColor={surfaceColor}
      textColor={textColor}
      borderColor={borderColor}
      textSecondaryColor={textSecondaryColor}
      onPress={handleEnquiryPress}
      onAccept={handleAccept}
      onReject={handleReject}
    />
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]}>
      <TopBar
        canGoBack={false}
        title="DM / Enquiries"
        showSearch={false}
        showBell={false}
        showAvatar={true}
      />

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: surfaceColor, borderColor }]}>
        <Search size={18} color={textSecondaryColor} style={{ marginRight: theme.spacing.sm, marginLeft: theme.spacing.xs }} />
        <TextInput
          style={[styles.searchInput, { color: textColor }]}
          placeholder="Search conversations..."
          placeholderTextColor={textSecondaryColor}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filter Tabs */}
      <View style={[styles.tabsContainer, { borderBottomColor: borderColor }]}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={tabs}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setActiveTab(item.key)}
              style={[
                styles.tab,
                activeTab === item.key && { borderBottomColor: theme.colors.primary },
              ]}
              activeOpacity={0.7}
            >
              <AppText
                variant="bodySmall"
                color={activeTab === item.key ? theme.colors.primary : textSecondaryColor}
                style={[
                  styles.tabText,
                  activeTab === item.key && styles.tabTextActive,
                ]}
              >
                {item.label}
              </AppText>
              {item.count !== undefined && item.count > 0 && (
                <View style={[styles.tabBadge, { backgroundColor: activeTab === item.key ? theme.colors.primary : surfaceColor }]}>
                  <AppText
                    variant="caption"
                    color={activeTab === item.key ? '#FFFFFF' : textSecondaryColor}
                    style={styles.tabBadgeText}
                  >
                    {item.count}
                  </AppText>
                </View>
              )}
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.tabsList}
        />
      </View>

      {/* Enquiries List */}
      <FlatList
        data={filteredEnquiries}
        keyExtractor={(item) => item.id}
        renderItem={renderEnquiry}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={refresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MessageCircle size={64} color={textSecondaryColor} style={styles.emptyIcon} />
            <AppText variant="body" color={textSecondaryColor} style={styles.emptyText}>
              {loading ? 'Loading enquiries...' : error ? 'Unable to load enquiries. Please try again.' : searchQuery ? 'No conversations found' : `No ${activeTab === 'all' ? '' : activeTab} enquiries yet`}
            </AppText>
            {!searchQuery && activeTab === 'all' && !loading && !error && (
              <AppText variant="caption" color={textSecondaryColor} style={styles.emptySubtext}>
                Enquiries will appear here when users contact you
              </AppText>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    gap: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
  tabsContainer: {
    borderBottomWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  tabsList: {
    paddingHorizontal: theme.spacing.md,
  },
  tab: {
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginRight: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  tabText: {
    fontWeight: '500',
  },
  tabTextActive: {
    fontWeight: '700',
  },
  tabBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  listContent: {
    padding: theme.spacing.md,
  },
  enquiryCard: {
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
  enquiryContent: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: theme.spacing.md,
  },
  unreadBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  messageContent: {
    flex: 1,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  messageHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    flex: 1,
  },
  userName: {
    fontWeight: '700',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  timestamp: {
    fontSize: 11,
  },
  postTitle: {
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  lastMessage: {
    marginTop: theme.spacing.xs,
    lineHeight: 18,
  },
  messageCountBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.md,
    marginTop: theme.spacing.xs,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
  },
  statusText: {
    fontWeight: '700',
    fontSize: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  actionButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectButton: {
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  acceptButton: {
    // backgroundColor set inline
  },
  emptyContainer: {
    padding: theme.spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
  },
  emptyIcon: {
    marginBottom: theme.spacing.md,
  },
  statusBadgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
    fontWeight: '600',
  },
  emptySubtext: {
    textAlign: 'center',
  },
});
