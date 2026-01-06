/**
 * My Profile Screen
 * Matches design exactly - Screen 15
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Share,
  Alert,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { theme } from '../theme/theme';
import { apiClient } from '../utils/apiClient';
import {
  ArrowLeft,
  MoreVertical,
  Camera,
  Gem,
  Star,
  Edit,
  Settings,
  Share2,
  QrCode,
  Grid3x3,
  User,
  MapPin,
  Briefcase,
  Calendar,
  Clock,
  CheckCircle,
  Heart,
  MessageCircle,
  Trophy,
  Award,
  X,
  LogOut,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

// Helper to fix local file paths - replace with placeholder for broken paths
const fixMediaUrl = (url: string, mediaId: string): string => {
  if (!url) return `https://picsum.photos/seed/${mediaId}/400/400`;
  // Local file paths won't work - use placeholder
  if (url.startsWith('file://') || url.startsWith('/data/')) {
    return `https://picsum.photos/seed/${mediaId}/400/400`;
  }
  return url;
};

interface UserPost {
  id: string;
  image: string;
  likes: number;
  comments: number;
  ratingsCount: number;
}

export const ProfileScreen = () => {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState('Posts');
  const [showQRModal, setShowQRModal] = useState(false);
  const [showMenuModal, setShowMenuModal] = useState(false);
  const [userName, setUserName] = useState<string>('');
  const [userEmail, setUserEmail] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [userPosts, setUserPosts] = useState<UserPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);

  // Fetch user's posts from database
  const fetchUserPosts = useCallback(async (uid: string) => {
    if (!uid) return;
    
    setLoadingPosts(true);
    try {
      const response = await apiClient.get<{posts: any[]}>(`/posts/user/${uid}`);
      const posts = response.posts || [];
      
      const transformedPosts: UserPost[] = posts.map((post: any) => ({
        id: post.id,
        image: post.media?.[0]?.url 
          ? fixMediaUrl(post.media[0].url, post.media[0].id || post.id)
          : `https://picsum.photos/seed/${post.id}/400/400`,
        likes: post.stats?.ratingsCount || 0,
        comments: 0, // No comments feature yet
        ratingsCount: post.stats?.ratingsCount || 0,
      }));
      
      setUserPosts(transformedPosts);
    } catch (error) {
      console.log('Failed to fetch user posts:', error);
      setUserPosts([]);
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  // Load user data on mount
  useEffect(() => {
    let cancelled = false;
    
    const loadUserData = async () => {
      // Check if we have a token first
      const authToken = await AsyncStorage.getItem('authToken');
      if (!authToken) {
        console.log('[ProfileScreen] No token found, not loading user data');
        return;
      }

      try {
        const { authApi } = await import('../utils/api');
        const user = await authApi.getMe();
        if (!cancelled) {
          setUserName(user.name || user.username || '');
          setUserEmail(user.email || '');
          if (user.id) {
            setUserId(user.id);
            fetchUserPosts(user.id);
          }
        }
      } catch (error) {
        if (!cancelled) {
          console.error('[ProfileScreen] Failed to load user data (not authorized)');
          // User is not authorized - trigger logout ONCE
          const { authEvents } = await import('../utils/authEvents');
          authEvents.emit();
        }
      }
    };
    
    loadUserData();
    
    return () => {
      cancelled = true;
    };
  }, [fetchUserPosts]);

  // Reload user data when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      let cancelled = false;
      
      const loadUserData = async () => {
        // Check if we have a token first
        const authToken = await AsyncStorage.getItem('authToken');
        if (!authToken) {
          console.log('[ProfileScreen] No token found on focus, not loading user data');
          return;
        }

        try {
          const { authApi } = await import('../utils/api');
          const user = await authApi.getMe();
          if (!cancelled) {
            setUserName(user.name || user.username || '');
            setUserEmail(user.email || '');
            if (user.id) {
              setUserId(user.id);
              fetchUserPosts(user.id);
            }
          }
        } catch (error) {
          if (!cancelled) {
            console.error('[ProfileScreen] Failed to reload user data (not authorized)');
            // User is not authorized - trigger logout ONCE
            const { authEvents } = await import('../utils/authEvents');
            authEvents.emit();
          }
        }
      };
      
      loadUserData();
      
      return () => {
        cancelled = true;
      };
    }, [fetchUserPosts])
  );

  const handleShare = async () => {
    try {
      const displayName = userName || userEmail || 'User';
      const result = await Share.share({
        message:
          `Check out my profile on Asael! 🌟\n\n${displayName}\n\nDownload the Asael app to connect with skilled professionals.`,
        title: 'Share Profile',
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          console.log('Shared with activity type:', result.activityType);
        } else {
          console.log('Profile shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        console.log('Share dismissed');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to share profile. Please try again.');
    }
  };

  const handleShowQR = () => {
    setShowQRModal(true);
  };

  const handleCloseQR = () => {
    setShowQRModal(false);
  };

  const handleShowMenu = () => {
    setShowMenuModal(true);
  };

  const handleCloseMenu = () => {
    setShowMenuModal(false);
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          try {
            const { authApi } = await import('../utils/api');
            await authApi.logout();
          } catch (error) {
            console.error('Logout error:', error);
            // Continue with logout even if API call fails
          } finally {
            setShowMenuModal(false);
            // Auth data is cleared by authApi.logout()
            // AppNavigator will automatically detect the logout within 3 seconds
            // and switch from MainNavigator to AuthNavigator
            // No manual navigation needed
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Gradient Header */}
      <View style={styles.headerGradient}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <AppText style={styles.headerTitle}>My Profile</AppText>
          <View style={styles.headerRight}>
            {/* Chat Icon - Commented out as requested */}
            {/* <TouchableOpacity
              style={styles.headerIconButton}
              onPress={() => {
                // Navigate to a messages list or chat screen
                // For now, navigate to Chat with a default enquiryId
                try {
                  navigation.navigate('Chat', { enquiryId: 'all' });
                } catch (error) {
                  console.log('Navigation error:', error);
                }
              }}
            >
              <MessageCircle size={24} color="#FFFFFF" />
            </TouchableOpacity> */}
            <TouchableOpacity onPress={handleShowMenu}>
              <MoreVertical size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileContent}>
            {/* Avatar */}
            <View style={styles.avatarContainer}>
              <InitialsAvatar name={userName || userEmail || 'U'} size={120} />
              <View style={styles.badgeContainer}>
                <Gem size={18} color={theme.colors.primaryDark} />
              </View>
              <TouchableOpacity style={styles.cameraButton}>
                <Camera size={14} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Name & Title */}
            {userName && <AppText style={styles.name}>{userName}</AppText>}
            {userEmail && <AppText style={styles.title}>{userEmail}</AppText>}

            {/* Rating & Availability */}
            <View style={styles.ratingRow}>
              <View style={styles.ratingGroup}>
                <Star
                  size={14}
                  color={theme.colors.badge.gold}
                  fill={theme.colors.badge.gold}
                />
                <AppText style={styles.rating}>4.9</AppText>
                <AppText style={styles.reviews}>(234 reviews)</AppText>
              </View>
              <AppText style={styles.separator}>•</AppText>
              <View style={styles.availableBadge}>
                <AppText style={styles.availableText}>Available</AppText>
              </View>
            </View>

            {/* Bio */}
            <AppText style={styles.bio}>
              Professional carpenter with 12+ years of experience in custom
              furniture design and interior woodwork. Specialized in modern and
              traditional styles.
            </AppText>

            {/* Edit Button */}
            <TouchableOpacity
              style={[
                styles.editButton,
                { backgroundColor: theme.colors.secondary },
              ]}
              onPress={() => navigation.navigate('ProfileCreation')}
            >
              <Edit size={18} color="#FFFFFF" />
              <AppText style={styles.editButtonText}>Edit Profile</AppText>
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <AppText style={styles.statNumber}>234</AppText>
              <AppText style={styles.statLabel}>Posts</AppText>
            </View>
            <View style={styles.statItem}>
              <AppText style={styles.statNumber}>150K</AppText>
              <AppText style={styles.statLabel}>Followers</AppText>
            </View>
            <View style={styles.statItem}>
              <AppText style={styles.statNumber}>892</AppText>
              <AppText style={styles.statLabel}>Following</AppText>
            </View>
            <View style={styles.statItem}>
              <AppText style={[styles.statNumber, styles.ratingStat]}>
                4.9
              </AppText>
              <AppText style={styles.statLabel}>Rating</AppText>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('CreateJob')}
          >
            <View style={styles.actionIcon}>
              <Briefcase size={20} color={theme.colors.primaryDark} />
            </View>
            <AppText style={styles.actionLabel}>Post Job</AppText>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <View style={styles.actionIcon}>
              <Settings size={20} color={theme.colors.primaryDark} />
            </View>
            <AppText style={styles.actionLabel}>Settings</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <View style={styles.actionIcon}>
              <Share2 size={20} color={theme.colors.primaryDark} />
            </View>
            <AppText style={styles.actionLabel}>Share</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleShowQR}>
            <View style={styles.actionIcon}>
              <QrCode size={20} color={theme.colors.primaryDark} />
            </View>
            <AppText style={styles.actionLabel}>QR Code</AppText>
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'Posts' && styles.tabActive]}
            onPress={() => setActiveTab('Posts')}
          >
            <Grid3x3
              size={16}
              color={
                activeTab === 'Posts'
                  ? theme.colors.primary
                  : theme.colors.text.secondary
              }
            />
            <AppText
              style={[
                styles.tabText,
                activeTab === 'Posts' && styles.tabTextActive,
              ]}
            >
              Posts
            </AppText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'About' && styles.tabActive]}
            onPress={() => setActiveTab('About')}
          >
            <User
              size={16}
              color={
                activeTab === 'About'
                  ? theme.colors.primary
                  : theme.colors.text.secondary
              }
            />
            <AppText
              style={[
                styles.tabText,
                activeTab === 'About' && styles.tabTextActive,
              ]}
            >
              About
            </AppText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'Reviews' && styles.tabActive]}
            onPress={() => setActiveTab('Reviews')}
          >
            <Star
              size={16}
              color={
                activeTab === 'Reviews'
                  ? theme.colors.primary
                  : theme.colors.text.secondary
              }
            />
            <AppText
              style={[
                styles.tabText,
                activeTab === 'Reviews' && styles.tabTextActive,
              ]}
            >
              Reviews
            </AppText>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        {activeTab === 'Posts' && (
          <View style={styles.postsGrid}>
            {loadingPosts ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <AppText style={styles.loadingText}>Loading posts...</AppText>
              </View>
            ) : userPosts.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Grid3x3 size={48} color={theme.colors.textTertiary} />
                <AppText style={styles.emptyText}>No posts yet</AppText>
                <AppText style={styles.emptySubtext}>Create your first talent post!</AppText>
              </View>
            ) : (
              userPosts.map(post => (
                <TouchableOpacity 
                  key={post.id} 
                  style={styles.postItem}
                  onPress={() => navigation.navigate('TalentPostDetail', { postId: post.id })}
                >
                  <Image source={{ uri: post.image }} style={styles.postImage} />
                  <View style={styles.postOverlay}>
                    <View style={styles.postStat}>
                      <Star size={12} color="#FFFFFF" fill="#FFFFFF" />
                      <AppText style={styles.postStatText}>
                        {post.ratingsCount}
                      </AppText>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        {activeTab === 'About' && (
          <View style={styles.aboutContent}>
            <View style={styles.aboutSection}>
              <AppText style={styles.sectionTitle}>About Me</AppText>
              <AppText style={styles.sectionText}>
                Professional carpenter with over 12 years of experience in
                custom furniture design and interior woodwork. Specialized in
                modern and traditional styles with attention to detail and
                quality craftsmanship.
              </AppText>
            </View>

            <View style={styles.detailsSection}>
              <AppText style={styles.sectionTitle}>Details</AppText>
              <View style={styles.detailItem}>
                <View style={styles.detailIcon}>
                  <MapPin size={18} color={theme.colors.primaryDark} />
                </View>
                <View style={styles.detailContent}>
                  <AppText style={styles.detailLabel}>Location</AppText>
                  <AppText style={styles.detailValue}>
                    Indiranagar, Bangalore, Karnataka
                  </AppText>
                </View>
              </View>
              <View style={styles.detailItem}>
                <View style={styles.detailIcon}>
                  <Briefcase size={18} color={theme.colors.primaryDark} />
                </View>
                <View style={styles.detailContent}>
                  <AppText style={styles.detailLabel}>Experience</AppText>
                  <AppText style={styles.detailValue}>12 Years</AppText>
                </View>
              </View>
              <View style={styles.detailItem}>
                <View style={styles.detailIcon}>
                  <Calendar size={18} color={theme.colors.primaryDark} />
                </View>
                <View style={styles.detailContent}>
                  <AppText style={styles.detailLabel}>Member Since</AppText>
                  <AppText style={styles.detailValue}>January 2015</AppText>
                </View>
              </View>
              <View style={styles.detailItem}>
                <View style={styles.detailIcon}>
                  <Clock size={18} color={theme.colors.primaryDark} />
                </View>
                <View style={styles.detailContent}>
                  <AppText style={styles.detailLabel}>Response Time</AppText>
                  <AppText style={styles.detailValue}>~2 hours</AppText>
                </View>
              </View>
              <View style={styles.detailItem}>
                <View style={styles.detailIcon}>
                  <CheckCircle size={18} color="#10B981" />
                </View>
                <View style={styles.detailContent}>
                  <AppText style={styles.detailLabel}>Verification</AppText>
                  <AppText style={[styles.detailValue, { color: '#059669' }]}>
                    Verified Professional
                  </AppText>
                </View>
              </View>
            </View>

            <View style={styles.skillsSection}>
              <AppText style={styles.sectionTitle}>
                Skills & Specializations
              </AppText>
              <View style={styles.skillsList}>
                {[
                  'Custom Furniture',
                  'Interior Design',
                  'Woodworking',
                  'Renovation',
                  'Installation',
                  'Repair',
                  'Consultation',
                  '3D Design',
                ].map(skill => (
                  <View key={skill} style={styles.skillTag}>
                    <AppText style={styles.skillText}>{skill}</AppText>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.languagesSection}>
              <AppText style={styles.sectionTitle}>Languages</AppText>
              <View style={styles.skillsList}>
                {['English', 'Hindi', 'Kannada', 'Tamil'].map(lang => (
                  <View key={lang} style={styles.skillTag}>
                    <AppText style={styles.skillText}>{lang}</AppText>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {activeTab === 'Reviews' && (
          <View style={styles.reviewsContent}>
            <View style={styles.reviewsHeader}>
              <AppText style={styles.ratingLarge}>4.9</AppText>
              <View style={styles.ratingDetails}>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star
                      key={i}
                      size={16}
                      color={theme.colors.badge.gold}
                      fill={theme.colors.badge.gold}
                    />
                  ))}
                </View>
                <AppText style={styles.reviewsCount}>
                  Based on 234 reviews
                </AppText>
              </View>
            </View>

            <View style={styles.ratingBars}>
              {[
                { stars: 5, count: 199, percent: 85 },
                { stars: 4, count: 23, percent: 10 },
                { stars: 3, count: 7, percent: 3 },
                { stars: 2, count: 3, percent: 1 },
                { stars: 1, count: 2, percent: 1 },
              ].map(item => (
                <View key={item.stars} style={styles.ratingBar}>
                  <AppText style={styles.ratingBarLabel}>{item.stars}★</AppText>
                  <View style={styles.ratingBarBg}>
                    <View
                      style={[
                        styles.ratingBarFill,
                        { width: `${item.percent}%` },
                      ]}
                    />
                  </View>
                  <AppText style={styles.ratingBarCount}>{item.count}</AppText>
                </View>
              ))}
            </View>

            <View style={styles.reviewsList}>
              <View style={styles.reviewItem}>
                <InitialsAvatar name="Sneha Reddy" size={48} />
                <View style={styles.reviewContent}>
                  <View style={styles.reviewHeader}>
                    <AppText style={styles.reviewerName}>Sneha Reddy</AppText>
                    <View style={styles.reviewStars}>
                      {[1, 2, 3, 4, 5].map(i => (
                        <Star
                          key={i}
                          size={12}
                          color={theme.colors.badge.gold}
                          fill={theme.colors.badge.gold}
                        />
                      ))}
                    </View>
                  </View>
                  <AppText style={styles.reviewTime}>2 days ago</AppText>
                  <AppText style={styles.reviewText}>
                    Excellent work! Rajesh created a beautiful custom dining set
                    for our home. The quality is outstanding and he completed it
                    ahead of schedule. Highly recommended!
                  </AppText>
                  <View style={styles.reviewImages}>
                    <Image
                      source={{
                        uri: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/fa81c7759b-dbef63b75ab4ce574294.png',
                      }}
                      style={styles.reviewImage}
                    />
                    <Image
                      source={{
                        uri: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/b1768823c7-03e3c17beb68b2462868.png',
                      }}
                      style={styles.reviewImage}
                    />
                  </View>
                </View>
              </View>
            </View>

            <AppButton
              title="Load More Reviews"
              variant="secondary"
              onPress={() => {}}
              style={styles.loadMoreButton}
            />
          </View>
        )}

        {/* Achievements */}
        <View style={styles.achievementsCard}>
          <AppText style={styles.achievementsTitle}>
            Achievements & Badges
          </AppText>
          <View style={styles.achievementsGrid}>
            <View style={styles.achievementItem}>
              <View
                style={[
                  styles.achievementIcon,
                  { backgroundColor: theme.colors.badge.diamond },
                ]}
              >
                <Gem size={32} color="#FFFFFF" />
              </View>
              <AppText style={styles.achievementLabel}>Diamond</AppText>
              <AppText style={styles.achievementSubLabel}>Level</AppText>
            </View>
            <View style={styles.achievementItem}>
              <View
                style={[
                  styles.achievementIcon,
                  { backgroundColor: theme.colors.badge.gold },
                ]}
              >
                <Trophy size={32} color="#FFFFFF" />
              </View>
              <AppText style={styles.achievementLabel}>Top Rated</AppText>
              <AppText style={styles.achievementSubLabel}>2024</AppText>
            </View>
            <View style={styles.achievementItem}>
              <View
                style={[styles.achievementIcon, { backgroundColor: '#10B981' }]}
              >
                <CheckCircle size={32} color="#FFFFFF" />
              </View>
              <AppText style={styles.achievementLabel}>Verified</AppText>
              <AppText style={styles.achievementSubLabel}>Pro</AppText>
            </View>
            <View style={styles.achievementItem}>
              <View
                style={[styles.achievementIcon, { backgroundColor: '#A855F7' }]}
              >
                <Award size={32} color="#FFFFFF" />
              </View>
              <AppText style={styles.achievementLabel}>Expert</AppText>
              <AppText style={styles.achievementSubLabel}>Badge</AppText>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* QR Code Modal */}
      <Modal
        visible={showQRModal}
        transparent
        animationType="fade"
        onRequestClose={handleCloseQR}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.qrModal}>
            <View style={styles.qrModalHeader}>
              <AppText style={styles.qrModalTitle}>My Profile QR Code</AppText>
              <TouchableOpacity
                onPress={handleCloseQR}
                style={styles.qrCloseButton}
              >
                <X size={24} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.qrContent}>
              <View style={styles.qrPlaceholder}>
                <QrCode size={200} color={theme.colors.primaryDark} />
              </View>
              {userName && <AppText style={styles.qrName}>{userName}</AppText>}
              {userEmail && <AppText style={styles.qrTitle}>{userEmail}</AppText>}
              <View style={styles.qrRating}>
                <Star
                  size={16}
                  color={theme.colors.badge.gold}
                  fill={theme.colors.badge.gold}
                />
                <AppText style={styles.qrRatingText}>4.9 (234 reviews)</AppText>
              </View>
            </View>

            <View style={styles.qrActions}>
              <TouchableOpacity style={styles.qrSaveButton}>
                <AppText style={styles.qrSaveButtonText}>Save QR Code</AppText>
              </TouchableOpacity>
              <AppText style={styles.qrHint}>
                Share this QR code to let others view your profile
              </AppText>
            </View>
          </View>
        </View>
      </Modal>

      {/* Menu Modal */}
      <Modal
        visible={showMenuModal}
        transparent
        animationType="fade"
        onRequestClose={handleCloseMenu}
      >
        <TouchableOpacity
          style={styles.menuModalOverlay}
          activeOpacity={1}
          onPress={handleCloseMenu}
        >
          <View style={styles.menuModal} onStartShouldSetResponder={() => true}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => {
                setShowMenuModal(false);
                navigation.navigate('Settings');
              }}
            >
              <Settings size={20} color={theme.colors.primaryDark} />
              <AppText style={styles.menuItemText}>Settings</AppText>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity
              style={[styles.menuItem, styles.menuItemDestructive]}
              onPress={handleLogout}
            >
              <LogOut size={20} color="#DC2626" />
              <AppText style={[styles.menuItemText, styles.menuItemTextDestructive]}>
                Log Out
              </AppText>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerGradient: {
    paddingTop: 16,
    paddingBottom: 30,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.primary,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerIconButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  profileCard: {
    backgroundColor: theme.colors.panel,
    borderRadius: 24,
    marginHorizontal: 16,
    marginTop: -20,
    padding: 24,
    ...theme.shadows.lg,
  },
  profileContent: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
    width: 120,
    height: 120,
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 24,
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  badgeContainer: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.badge.diamond,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
  cameraButton: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  title: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 12,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  ratingGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  reviews: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  separator: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  availableBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  availableText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#065F46',
  },
  bio: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  editButton: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 8,
    ...theme.shadows.lg,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  statsRow: {
    flexDirection: 'row',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  ratingStat: {
    color: theme.colors.badge.gold,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  quickActions: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    backgroundColor: theme.colors.panel,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    ...theme.shadows.sm,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.primary,
    textAlign: 'center',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.panel,
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    ...theme.shadows.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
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
    color: theme.colors.primary,
  },
  postsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 16,
    gap: 2,
    marginBottom: 16,
  },
  postItem: {
    width: (width - 32) / 3 - 2,
    aspectRatio: 1,
    borderRadius: 0,
    overflow: 'hidden',
    marginBottom: 2,
  },
  postImage: {
    width: '100%',
    height: '100%',
  },
  postOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  postStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  postStatText: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  loadingContainer: {
    width: '100%',
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  emptyContainer: {
    width: '100%',
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
  },
  emptySubtext: {
    marginTop: 4,
    fontSize: 14,
    color: theme.colors.textTertiary,
  },
  morePostsCard: {
    overflow: 'hidden',
  },
  morePostsGradient: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
  },
  morePostsNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  morePostsText: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  aboutContent: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  aboutSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  detailsSection: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  skillsSection: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginBottom: 16,
  },
  languagesSection: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    marginBottom: 16,
  },
  skillsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: theme.colors.background,
  },
  skillText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  reviewsContent: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  reviewsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  ratingLarge: {
    fontSize: 36,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  ratingDetails: {
    flex: 1,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
    marginBottom: 4,
  },
  reviewsCount: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  ratingBars: {
    gap: 8,
    marginBottom: 16,
  },
  ratingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingBarLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    width: 32,
  },
  ratingBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: theme.colors.background,
    borderRadius: 4,
    overflow: 'hidden',
  },
  ratingBarFill: {
    height: '100%',
    backgroundColor: theme.colors.badge.gold,
  },
  ratingBarCount: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    width: 32,
    textAlign: 'right',
  },
  reviewsList: {
    gap: 16,
    marginBottom: 16,
  },
  reviewItem: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  reviewerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  reviewContent: {
    flex: 1,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  reviewStars: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 8,
  },
  reviewText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  reviewImages: {
    flexDirection: 'row',
    gap: 8,
  },
  reviewImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  loadMoreButton: {
    width: '100%',
  },
  achievementsCard: {
    backgroundColor: theme.colors.panel,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 100,
    ...theme.shadows.sm,
  },
  achievementsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 12,
  },
  achievementsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  achievementItem: {
    flex: 1,
    alignItems: 'center',
  },
  achievementIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    ...theme.shadows.lg,
  },
  achievementLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: 2,
  },
  achievementSubLabel: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  // Menu Modal Styles
  menuModalOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  menuModal: {
    backgroundColor: theme.colors.panel,
    borderRadius: 12,
    paddingVertical: 8,
    minWidth: 200,
    ...theme.shadows.lg,
    position: 'absolute',
    top: 60,
    right: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  menuItemDestructive: {
    // Additional styling if needed
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.primaryDark,
  },
  menuItemTextDestructive: {
    color: '#DC2626',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 4,
  },
  // QR Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  qrModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  qrModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  qrModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  qrCloseButton: {
    padding: 4,
  },
  qrContent: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  qrPlaceholder: {
    width: 240,
    height: 240,
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  qrName: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  qrTitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  qrRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  qrRatingText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  qrActions: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  qrSaveButton: {
    backgroundColor: theme.colors.secondary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: theme.colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  qrSaveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  qrHint: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
});
