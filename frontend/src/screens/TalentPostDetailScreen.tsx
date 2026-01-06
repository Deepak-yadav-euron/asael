/**
 * Talent Post Detail Screen
 * Shows full post details with follow button, rating, and all media
 * Implements BRD requirements for interactive talent posts
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { MediaCarousel } from '../components/MediaCarousel';
import { StarRating } from '../components/StarRating';
import { BadgeChip } from '../components/BadgeChip';
import { theme } from '../theme/theme';
import { postsApi, usersApi, ratingsApi } from '../utils/api';
import { storage } from '../utils/storage';
import {
  ArrowLeft,
  MapPin,
  Eye,
  Calendar,
  Share2,
  UserPlus,
  UserCheck,
  Star,
  MessageCircle,
  Gem,
  Crown,
  Medal,
  Award,
} from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type RouteParams = {
  TalentPostDetail: {
    postId: string;
  };
};

interface PostDetail {
  id: string;
  title: string;
  description: string;
  price: string | null;
  location: string | null;
  isActive: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    username: string;
    profile: {
      firstName: string | null;
      lastName: string | null;
      avatarUrl: string | null;
      location: string | null;
    } | null;
    badge: 'bronze' | 'silver' | 'gold' | 'diamond' | null;
    followerCount: number;
    averageRating: number;
    isFollowing?: boolean;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  media: Array<{
    id: string;
    url: string;
    type: string;
    thumbnailUrl?: string;
  }>;
  stats: {
    likesCount: number;
    ratingsCount: number;
    averageRating: number;
  };
}

const getBadgeIcon = (badge: string | null, size: number = 16) => {
  switch (badge) {
    case 'diamond':
      return <Gem size={size} color="#FFFFFF" />;
    case 'gold':
      return <Crown size={size} color="#FFFFFF" />;
    case 'silver':
      return <Medal size={size} color="#FFFFFF" />;
    case 'bronze':
      return <Award size={size} color="#FFFFFF" />;
    default:
      // "New" user - show star icon
      return <Star size={size} color="#FFFFFF" fill="#FFFFFF" />;
  }
};

const getBadgeColor = (badge: string | null) => {
  switch (badge) {
    case 'diamond':
      return '#0EA5E9'; // Blue for diamond
    case 'gold':
      return '#F59E0B'; // Amber for gold
    case 'silver':
      return '#6B7280'; // Gray for silver
    case 'bronze':
      return '#B45309'; // Brown for bronze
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

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const TalentPostDetailScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RouteParams, 'TalentPostDetail'>>();
  
  // Safety check for route params
  const postId = route.params?.postId;
  
  console.log('[TalentPostDetailScreen] Mounted with postId:', postId);
  console.log('[TalentPostDetailScreen] Route params:', JSON.stringify(route.params));

  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const fetchPostDetails = useCallback(async () => {
    try {
      setError(null);
      console.log('[TalentPostDetail] Fetching post:', postId);
      const data = await postsApi.getPost(postId);
      console.log('[TalentPostDetail] Post data received:', JSON.stringify(data, null, 2));
      
      // Transform data to match expected format
      const transformedPost: PostDetail = {
        id: data.id,
        title: data.title || '',
        description: data.description || '',
        price: data.price || null,
        isActive: data.isActive ?? true,
        views: data.views || 0,
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: data.updatedAt || new Date().toISOString(),
        user: {
          id: data.user?.id || '',
          username: data.user?.username || 'Unknown',
          profile: data.user?.profile || null,
          badge: data.user?.badge || null,
          followerCount: data.user?.followerCount || 0,
          averageRating: data.user?.averageRating || 0,
          isFollowing: data.user?.isFollowing || false,
        },
        category: {
          id: data.category?.id || '',
          name: data.category?.name || 'Uncategorized',
          slug: data.category?.slug || '',
        },
        media: (data.media || []).map((m: any) => ({
          id: m.id,
          url: m.url,
          type: m.type,
          thumbnailUrl: m.thumbnailUrl,
        })),
        stats: {
          likesCount: data.stats?.likesCount || 0,
          ratingsCount: data.stats?.ratingsCount || 0,
          averageRating: data.stats?.averageRating || 0,
        },
      };
      
      setPost(transformedPost);
      setIsFollowing(transformedPost.user.isFollowing || false);
    } catch (err: any) {
      console.error('[TalentPostDetail] Error fetching post:', err);
      setError(err.message || 'Failed to load post details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchPostDetails();
  }, [fetchPostDetails]);

  // Get current user ID on mount
  useEffect(() => {
    const loadCurrentUser = async () => {
      const userId = await storage.getUserId();
      setCurrentUserId(userId);
    };
    loadCurrentUser();
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPostDetails();
  }, [fetchPostDetails]);

  const handleFollowToggle = async () => {
    if (!post || followLoading) return;

    setFollowLoading(true);
    try {
      const result = await usersApi.toggleFollow(post.user.id);
      setIsFollowing(result.isFollowing);
      // Update local post state
      setPost(prev => prev ? {
        ...prev,
        user: {
          ...prev.user,
          followerCount: result.isFollowing 
            ? prev.user.followerCount + 1 
            : prev.user.followerCount - 1,
          isFollowing: result.isFollowing,
        }
      } : null);
    } catch (err: any) {
      console.error('Follow error:', err.message);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleRatePost = async (rating: number) => {
    if (!post || ratingLoading) return;

    setRatingLoading(true);
    try {
      // Rate the post (which also contributes to user's overall rating)
      await ratingsApi.ratePost(post.id, rating);
      setUserRating(rating);
      setShowRatingModal(false);
      // Refresh to get updated stats
      fetchPostDetails();
    } catch (err: any) {
      console.error('Rating error:', err.message);
    } finally {
      setRatingLoading(false);
    }
  };

  const handleShare = () => {
    // TODO: Implement share functionality
    console.log('Share post:', postId);
  };

  const handleEnquire = () => {
    // Navigate to chat or enquiry screen
    navigation.navigate('Chat', { enquiryId: postId });
  };

  // Handle missing postId
  if (!postId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color={theme.colors.primaryDark} />
          </TouchableOpacity>
          <AppText style={styles.headerTitle}>Post Details</AppText>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.errorContainer}>
          <AppText style={styles.errorText}>No post ID provided</AppText>
          <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
            <AppText style={styles.retryText}>Go Back</AppText>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <AppText style={styles.loadingText}>Loading post details...</AppText>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !post) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color={theme.colors.primaryDark} />
          </TouchableOpacity>
          <AppText style={styles.headerTitle}>Post Details</AppText>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.errorContainer}>
          <AppText style={styles.errorText}>{error || 'Post not found'}</AppText>
          <TouchableOpacity style={styles.retryButton} onPress={fetchPostDetails}>
            <AppText style={styles.retryText}>Tap to retry</AppText>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const userName = post.user.profile?.firstName
    ? `${post.user.profile.firstName} ${post.user.profile.lastName || ''}`.trim()
    : post.user.username;

  // Helper to fix local file paths - replace with placeholder for broken paths
  const fixMediaUrl = (url: string, mediaId: string): string => {
    if (!url) return `https://picsum.photos/seed/${mediaId}/800/600`;
    // Local file paths won't work - use placeholder
    if (url.startsWith('file://') || url.startsWith('/data/')) {
      return `https://picsum.photos/seed/${mediaId}/800/600`;
    }
    return url;
  };

  const mediaItems = (post.media || []).map((m) => ({
    id: m.id,
    uri: fixMediaUrl(m.url, m.id),
    type: (m.type === 'IMAGE' ? 'image' : 'video') as 'image' | 'video',
    thumbnail: fixMediaUrl(m.thumbnailUrl, m.id),
  }));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={theme.colors.primaryDark} />
        </TouchableOpacity>
        <AppText style={styles.headerTitle}>Post Details</AppText>
        <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
          <Share2 size={22} color={theme.colors.primaryDark} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
      >
        {/* User Profile Section */}
        <View style={styles.userSection}>
          <View style={styles.userRow}>
            <View style={styles.avatarContainer}>
              <InitialsAvatar
                name={userName}
                size={60}
                imageUrl={post.user.profile?.avatarUrl || undefined}
              />
              {/* Always show badge indicator - either earned badge or "New" */}
              <View style={[styles.badgeIndicator, { backgroundColor: getBadgeColor(post.user.badge) }]}>
                {getBadgeIcon(post.user.badge)}
              </View>
            </View>
            <View style={styles.userInfo}>
              <AppText style={styles.userName}>{userName}</AppText>
              <AppText style={styles.userCategory}>{post.category.name}</AppText>
              {(post.location || post.user.profile?.location) && (
                <View style={styles.locationRow}>
                  <MapPin size={14} color={theme.colors.text.secondary} />
                  <AppText style={styles.locationText}>{post.location || post.user.profile?.location}</AppText>
                </View>
              )}
            </View>
          </View>

          {/* Follow & Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <AppText style={styles.statValue}>{post.user.followerCount.toLocaleString()}</AppText>
              <AppText style={styles.statLabel}>Followers</AppText>
            </View>
            <View style={styles.statItem}>
              <View style={styles.ratingDisplay}>
                <Star size={16} color={theme.colors.badge.gold} fill={theme.colors.badge.gold} />
                <AppText style={styles.statValue}>{post.user.averageRating.toFixed(1)}</AppText>
              </View>
              <AppText style={styles.statLabel}>Avg Rating</AppText>
            </View>
            <View style={styles.statItem}>
              <AppText style={styles.statValue}>{post.views}</AppText>
              <AppText style={styles.statLabel}>Views</AppText>
            </View>
          </View>

          {/* Follow Button - Hide on own posts */}
          {currentUserId !== post.user.id && (
            <TouchableOpacity
              style={[
                styles.followButton,
                isFollowing && styles.followingButton,
              ]}
              onPress={handleFollowToggle}
              disabled={followLoading}
            >
              {followLoading ? (
                <ActivityIndicator size="small" color={isFollowing ? theme.colors.primary : '#FFFFFF'} />
              ) : (
                <>
                  {isFollowing ? (
                    <UserCheck size={18} color={theme.colors.primary} />
                  ) : (
                    <UserPlus size={18} color="#FFFFFF" />
                  )}
                  <AppText style={[styles.followButtonText, isFollowing && styles.followingButtonText]}>
                    {isFollowing ? 'Following' : 'Follow'}
                  </AppText>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Media Section */}
        {mediaItems.length > 0 && (
          <View style={styles.mediaSection}>
            <MediaCarousel
              media={mediaItems}
              onMediaPress={() => {}}
              maxPreview={mediaItems.length}
            />
          </View>
        )}

        {/* Post Details */}
        <View style={styles.detailsSection}>
          <AppText style={styles.postTitle}>{post.title}</AppText>
          
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Calendar size={14} color={theme.colors.text.secondary} />
              <AppText style={styles.metaText}>Posted {formatDate(post.createdAt)}</AppText>
            </View>
            {post.price && (
              <View style={styles.priceTag}>
                <AppText style={styles.priceText}>₹{post.price}</AppText>
              </View>
            )}
          </View>

          <AppText style={styles.descriptionTitle}>Description</AppText>
          <AppText style={styles.description}>{post.description}</AppText>

          {/* Badge Info */}
          <View style={styles.badgeSection}>
            <View style={[styles.badgeLarge, { backgroundColor: getBadgeColor(post.user.badge) }]}>
              {getBadgeIcon(post.user.badge, 20)}
              <AppText style={styles.badgeLargeText}>{getBadgeName(post.user.badge)}</AppText>
            </View>
            <AppText style={styles.badgeHint}>
              {post.user.badge 
                ? `Badge earned through ${post.user.followerCount.toLocaleString()}+ followers and ${post.user.averageRating.toFixed(1)}+ rating`
                : 'New talent! Followers and ratings determine badge level'}
            </AppText>
          </View>
        </View>

        {/* Rating Section - Show for testing (TODO: hide own posts in production) */}
        <View style={styles.ratingSection}>
          <AppText style={styles.sectionTitle}>Rate this Talent</AppText>
          <AppText style={styles.ratingHint}>
            Your rating helps determine badge levels and visibility
          </AppText>
          <StarRating
            rating={userRating}
            onRatingChange={handleRatePost}
            size={36}
            disabled={ratingLoading}
          />
          {post.stats.ratingsCount > 0 && (
            <AppText style={styles.totalRatings}>
              Based on {post.stats.ratingsCount} rating{post.stats.ratingsCount > 1 ? 's' : ''}
            </AppText>
          )}
        </View>

        {/* Bottom spacing */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomCTA}>
        <AppButton
          title="Quick Enquiry"
          variant="primary"
          onPress={handleEnquire}
          icon={<MessageCircle size={20} color="#FFFFFF" />}
          style={styles.enquiryButton}
        />
      </View>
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
    paddingVertical: 12,
    backgroundColor: theme.colors.panel,
    ...theme.shadows.sm,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.primaryDark,
  },
  headerRight: {
    width: 32,
  },
  shareButton: {
    padding: 4,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    padding: 24,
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
  userSection: {
    backgroundColor: theme.colors.panel,
    padding: 16,
    marginBottom: 8,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
  },
  badgeIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
    marginLeft: 16,
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primaryDark,
    marginBottom: 4,
  },
  userCategory: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '500',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 13,
    color: theme.colors.text.secondary,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primaryDark,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  ratingDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  followButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    borderRadius: 8,
  },
  followingButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  followButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  followingButtonText: {
    color: theme.colors.primary,
  },
  mediaSection: {
    backgroundColor: theme.colors.panel,
    marginBottom: 8,
  },
  detailsSection: {
    backgroundColor: theme.colors.panel,
    padding: 16,
    marginBottom: 8,
  },
  postTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.primaryDark,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    color: theme.colors.text.secondary,
  },
  priceTag: {
    backgroundColor: `${theme.colors.success}20`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  priceText: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.success,
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primaryDark,
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: theme.colors.text.primary,
    lineHeight: 24,
  },
  badgeSection: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  badgeLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  badgeLargeText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  badgeHint: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 8,
    textAlign: 'center',
  },
  ratingSection: {
    backgroundColor: theme.colors.panel,
    padding: 16,
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.primaryDark,
    marginBottom: 8,
  },
  ratingHint: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    marginBottom: 16,
    textAlign: 'center',
  },
  totalRatings: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 12,
  },
  ownPostStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 12,
  },
  ownPostRating: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.primaryDark,
  },
  bottomCTA: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: theme.colors.panel,
    padding: 16,
    paddingBottom: 32,
    ...theme.shadows.lg,
  },
  enquiryButton: {
    width: '100%',
  },
});

export default TalentPostDetailScreen;

