/**
 * Home Feed Screen
 * Matches design exactly - Screen 7
 * With Follow, Rating, and Post Detail navigation as per BRD
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { CompactStarRating } from '../components/StarRating';
import { theme } from '../theme/theme';
import { mockCategories } from '../utils/mockData';
import { useFeedPosts, FeedPost } from '../hooks/useFeedPosts';
import { categoriesApi, usersApi } from '../utils/api';
import { storage } from '../utils/storage';
import { 
  Bell, 
  Calendar, 
  MapPin, 
  Heart, 
  Share2, 
  Star,
  Gem,
  Crown,
  Medal,
  Award,
  SlidersHorizontal,
  UserPlus,
  UserCheck,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

const getBadgeIcon = (badge: string | null) => {
  switch (badge) {
    case 'diamond':
      return <Gem size={12} color="#FFFFFF" />;
    case 'gold':
      return <Crown size={12} color="#FFFFFF" />;
    case 'silver':
      return <Medal size={12} color="#FFFFFF" />;
    case 'bronze':
      return <Award size={12} color="#FFFFFF" />;
    default:
      // "New" user - show star icon
      return <Star size={12} color="#FFFFFF" fill="#FFFFFF" />;
  }
};

const getBadgeColor = (badge: string | null) => {
  switch (badge) {
    case 'diamond':
      return theme.colors.badge.diamond;
    case 'gold':
      return theme.colors.badge.gold;
    case 'silver':
      return theme.colors.badge.silver;
    case 'bronze':
      return theme.colors.badge.bronze;
    default:
      // "New" user - green color
      return '#10B981';
  }
};

const getBadgeName = (badge: string | null) => {
  switch (badge) {
    case 'diamond':
      return 'Diamond';
    case 'gold':
      return 'Gold';
    case 'silver':
      return 'Silver';
    case 'bronze':
      return 'Bronze';
    default:
      return 'New';
  }
};

export const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [followingUsers, setFollowingUsers] = useState<Map<string, boolean>>(new Map());
  const [followLoadingUsers, setFollowLoadingUsers] = useState<Set<string>>(new Set());
  const [categories, setCategories] = useState<string[]>(['All', ...mockCategories]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  // Fetch posts from backend
  const { posts, loading, loadingMore, error, hasMore, loadMore, refresh } = useFeedPosts({
    category: selectedCategory === 'All' ? undefined : selectedCategory,
    limit: 10,
  });

  // Get current user ID on mount
  useEffect(() => {
    const loadCurrentUser = async () => {
      const userId = await storage.getUserId();
      setCurrentUserId(userId);
    };
    loadCurrentUser();
  }, []);

  // Refresh when screen comes into focus (e.g. after posting)
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  // Initialize following state from posts
  useEffect(() => {
    const newFollowingMap = new Map<string, boolean>();
    posts.forEach(post => {
      if (post.userId && !followingUsers.has(post.userId)) {
        newFollowingMap.set(post.userId, post.isFollowing);
      }
    });
    if (newFollowingMap.size > 0) {
      setFollowingUsers(prev => new Map([...prev, ...newFollowingMap]));
    }
  }, [posts]);

  // Fetch categories from backend
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const cats = await categoriesApi.getCategories();
        setCategories(['All', ...cats.map(c => c.name)]);
      } catch (e) {
        // Fallback to mock categories
      }
    };
    fetchCategories();
  }, []);

  const handleLike = useCallback((postId: string) => {
    setLikedPosts((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
  }, []);

  // Handle follow toggle
  const handleFollowToggle = useCallback(async (userId: string) => {
    if (followLoadingUsers.has(userId)) return;

    setFollowLoadingUsers(prev => new Set([...prev, userId]));
    try {
      const result = await usersApi.toggleFollow(userId);
      setFollowingUsers(prev => new Map(prev).set(userId, result.isFollowing));
    } catch (err) {
      console.error('Follow error:', err);
    } finally {
      setFollowLoadingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  }, [followLoadingUsers]);

  // Navigate to post detail
  const handlePostPress = useCallback((postId: string) => {
    console.log('[HomeScreen] Navigating to TalentPostDetail with postId:', postId);
    // Navigate to the parent stack navigator's TalentPostDetail screen
    const parent = navigation.getParent();
    if (parent) {
      parent.navigate('TalentPostDetail', { postId });
    } else {
      // Fallback - try direct navigation
      navigation.navigate('TalentPostDetail' as never, { postId } as never);
    }
  }, [navigation]);

  const renderPost = ({ item }: { item: FeedPost }) => {
    const isLiked = likedPosts.has(item.id);
    // const isOwnPost = currentUserId === item.userId; // TODO: Enable for production
    const isFollowing = followingUsers.get(item.userId) ?? item.isFollowing;
    const isFollowLoading = followLoadingUsers.has(item.userId);
    const badgeColor = item.badge ? getBadgeColor(item.badge) : theme.colors.text.secondary;
    const badgeName = item.badge ? getBadgeName(item.badge) : 'New';

    // Get first media URL
    const firstMedia = item.media && item.media.length > 0 ? item.media[0] : null;
    const mediaUrl = firstMedia?.uri || firstMedia?.thumbnail;

    return (
      <TouchableOpacity 
        style={styles.postCard} 
        activeOpacity={0.95}
        onPress={() => handlePostPress(item.id)}
      >
        {/* Post Header */}
        <View style={styles.postHeader}>
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <InitialsAvatar
                name={item.userName}
                size={48}
                imageUrl={item.userAvatarUrl}
              />
              {/* Badge indicator - always show badge icon if present */}
              <View style={[styles.badgeIndicator, { backgroundColor: badgeColor }]}>
                {getBadgeIcon(item.badge)}
              </View>
            </View>
            <View style={styles.userDetails}>
              <AppText style={styles.userName}>{item.userName}</AppText>
              <AppText style={styles.userCategory}>{item.category}</AppText>
            </View>
          </View>
          {/* Follow Button - Hide on own posts */}
          {currentUserId !== item.userId && (
            <TouchableOpacity
              style={[
                styles.followButton,
                isFollowing && styles.followingButton,
              ]}
              onPress={(e) => {
                e.stopPropagation();
                handleFollowToggle(item.userId);
              }}
              disabled={isFollowLoading}
            >
              {isFollowLoading ? (
                <ActivityIndicator size="small" color={isFollowing ? theme.colors.primary : '#FFFFFF'} />
              ) : isFollowing ? (
                <UserCheck size={16} color={theme.colors.primary} />
              ) : (
                <UserPlus size={16} color="#FFFFFF" />
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Media */}
        <View style={styles.mediaContainer}>
          {mediaUrl ? (
            <Image
              source={{ uri: mediaUrl }}
              style={styles.mediaImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.mediaImage, styles.noMedia]}>
              <AppText style={styles.noMediaText}>No media</AppText>
            </View>
          )}
          {/* Pagination dots */}
          {item.media && item.media.length > 1 && (
            <View style={styles.paginationDots}>
              {item.media.slice(0, 5).map((_, idx) => (
                <View key={idx} style={[styles.dot, idx === 0 && styles.dotActive]} />
              ))}
            </View>
          )}
        </View>

        {/* Post Footer */}
        <View style={styles.postFooter}>
          <View style={styles.postActions}>
            <View style={styles.actionGroup}>
              <View style={styles.locationRow}>
                <MapPin size={14} color={theme.colors.text.secondary} />
                <AppText style={styles.locationText}>{item.location || item.city || 'Unknown'}</AppText>
              </View>
              <TouchableOpacity
                style={styles.likeButton}
                onPress={(e) => {
                  e.stopPropagation();
                  handleLike(item.id);
                }}
              >
                <Heart
                  size={20}
                  color={isLiked ? '#EF4444' : theme.colors.primaryDark}
                  fill={isLiked ? '#EF4444' : 'transparent'}
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={(e) => e.stopPropagation()}>
                <Share2 size={18} color={theme.colors.primaryDark} />
              </TouchableOpacity>
            </View>
            {/* Rating Display */}
            <CompactStarRating 
              rating={item.averageRating || item.stats?.averageRating || 0}
              ratingsCount={item.stats?.ratingsCount}
            />
          </View>
          <View style={styles.postMeta}>
            {item.badge ? (
              <View style={[styles.badgeChip, { backgroundColor: `${badgeColor}33` }]}>
                {getBadgeIcon(item.badge)}
                <AppText style={[styles.badgeText, { color: badgeColor }]}>{badgeName}</AppText>
              </View>
            ) : (
              <View style={[styles.badgeChip, { backgroundColor: '#10B98120' }]}>
                <Star size={12} color="#10B981" fill="#10B981" />
                <AppText style={[styles.badgeText, { color: '#10B981' }]}>New</AppText>
              </View>
            )}
            <AppText style={styles.postedAt}>
              {item.postedAt ? new Date(item.postedAt).toLocaleDateString() : 'Just now'}
            </AppText>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Image
          source={{
            uri: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/b546c75f8d-a07ff6401f300531fee2.png',
          }}
          style={styles.logo}
          resizeMode="contain"
        />
        <AppText style={styles.headerTitle}>Asael</AppText>
        <TouchableOpacity
          style={styles.bellButton}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Bell size={24} color={theme.colors.primaryDark} />
          <View style={styles.badge}>
            <AppText style={styles.badgeText}>3</AppText>
          </View>
        </TouchableOpacity>
      </View>

      {/* Filter Bar */}
      <View style={styles.filterBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {mockCategories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.filterChip,
                selectedCategory === category && styles.filterChipActive,
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <AppText
                style={[
                  styles.filterChipText,
                  selectedCategory === category && styles.filterChipTextActive,
                ]}
              >
                {category}
              </AppText>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={[styles.filterChip, styles.filterButton]}>
            <SlidersHorizontal size={12} color="#FFFFFF" />
            <AppText style={[styles.filterChipText, styles.filterChipTextActive]}>
              Filter
            </AppText>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Feed Content */}
      {loading && posts.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <AppText style={styles.loadingText}>Loading posts...</AppText>
        </View>
      ) : error && posts.length === 0 ? (
        <View style={styles.errorContainer}>
          <AppText style={styles.errorText}>{error.message}</AppText>
          <TouchableOpacity style={styles.retryButton} onPress={refresh}>
            <AppText style={styles.retryText}>Tap to retry</AppText>
          </TouchableOpacity>
        </View>
      ) : posts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <AppText style={styles.emptyText}>No posts yet</AppText>
          <AppText style={styles.emptySubtext}>Be the first to share your talent!</AppText>
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderPost}
          contentContainerStyle={styles.feedContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refresh}
              colors={[theme.colors.primary]}
            />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loadingMore ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: theme.colors.panel,
    ...theme.shadows.sm,
  },
  logo: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: 'PinyonScript-Regular', // You may need to add this font
    color: theme.colors.primaryDark,
    fontWeight: '400',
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
  filterBar: {
    backgroundColor: theme.colors.panel,
    paddingVertical: 12,
    paddingHorizontal: 16,
    ...theme.shadows.sm,
  },
  filterScroll: {
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: theme.colors.secondary,
  },
  filterButton: {
    backgroundColor: `${theme.colors.secondary}CC`,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  feedContent: {
    padding: 8,
    paddingBottom: 100,
  },
  postCard: {
    backgroundColor: theme.colors.panel,
    borderRadius: 12,
    marginHorizontal: 8,
    marginBottom: 8,
    ...theme.shadows.sm,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  userDetails: {
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
  },
  followButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: theme.colors.badge.diamond,
  },
  badgeIndicator: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  userCategory: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  mediaContainer: {
    position: 'relative',
    width: '100%',
    aspectRatio: 4 / 5,
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  paginationDots: {
    position: 'absolute',
    bottom: 8,
    left: '50%',
    transform: [{ translateX: -24 }],
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  dotActive: {
    backgroundColor: '#FFFFFF',
  },
  postFooter: {
    padding: 16,
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  likeCount: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  postMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  availability: {
    fontSize: 12,
    fontWeight: '500',
  },
  available: {
    color: '#10B981',
  },
  busy: {
    color: '#F97316',
  },
  postedAt: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  noMedia: {
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noMediaText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
});
