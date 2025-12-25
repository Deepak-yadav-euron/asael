/**
 * Modern Talent Card Component
 * Display talent posts with media carousel, like animation, badges, and quick actions
 */

import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import { AppText } from './AppText';
import { AppButton } from './AppButton';
import { InitialsAvatar } from './InitialsAvatar';
import { MediaCarousel } from './MediaCarousel';
import { BadgeInfoModal } from './BadgeInfoModal';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { MapPin, Gem, Award, Medal, Trophy } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_PADDING = theme.spacing.md * 2;
const CARD_WIDTH = SCREEN_WIDTH - CARD_PADDING;

export interface TalentPost {
  id: string;
  media: Array<{
    id: string;
    uri: string;
    type: 'image' | 'video';
    thumbnail?: string;
  }>;
  userName: string;
  userAvatarUrl?: string;
  location: string;
  city?: string;
  category: string;
  badge: 'diamond' | 'gold' | 'silver' | 'bronze';
  postedAt: string; // ISO date string
  distance?: number; // in km
}

interface TalentCardProps {
  post: TalentPost;
  onOpen?: (postId: string) => void;
  onEnquire?: (postId: string) => void;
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

export const TalentCard: React.FC<TalentCardProps> = ({
  post,
  onOpen,
  onEnquire,
}) => {
  const { isDark } = useTheme();
  const [showBadgeModal, setShowBadgeModal] = useState(false);

  const bgColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : theme.colors.surface;
  const textColor = isDark ? '#FFFFFF' : theme.colors.text;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.textSecondary;

  const handleCardPress = () => {
    onOpen?.(post.id);
  };

  const handleEnquire = () => {
    onEnquire?.(post.id);
  };

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.95}
        onPress={handleCardPress}
        style={[styles.card, { backgroundColor: bgColor }]}
      >
        {/* Header: Avatar, Name, Badge */}
        <View style={styles.header}>
          <View style={styles.userSection}>
            <InitialsAvatar
              name={post.userName}
              size={40}
            />
            <View style={styles.userInfo}>
              <AppText variant="body" style={[styles.userName, { color: textColor }]}>
                {post.userName}
              </AppText>
              <View style={styles.locationRow}>
                <MapPin size={12} color={textSecondaryColor} style={{ marginRight: 4 }} />
                <AppText variant="caption" color={textSecondaryColor}>
                  {post.city || post.location}
                  {post.distance && ` • ${post.distance.toFixed(1)}km`}
                </AppText>
              </View>
            </View>
          </View>
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              setShowBadgeModal(true);
            }}
            activeOpacity={0.7}
          >
            <View style={[styles.badgeContainer, { backgroundColor: surfaceColor }]}>
              {post.badge === 'diamond' ? (
                <Gem size={16} color={theme.colors.diamond || '#B9F2FF'} />
              ) : post.badge === 'gold' ? (
                <Award size={16} color={theme.colors.gold || '#FFD700'} />
              ) : post.badge === 'silver' ? (
                <Medal size={16} color={theme.colors.silver || '#C0C0C0'} />
              ) : (
                <Trophy size={16} color={theme.colors.bronze || '#CD7F32'} />
              )}
            </View>
          </TouchableOpacity>
        </View>

        {/* Media Carousel */}
        <View style={styles.mediaContainer}>
          <MediaCarousel
            media={post.media}
            onMediaPress={(index) => {
              // Navigate to full media view
              handleCardPress();
            }}
            maxPreview={3}
          />
        </View>

        {/* Category Tag */}
        <View style={styles.categoryRow}>
          <View style={styles.categoryTag}>
            <AppText variant="caption" color={theme.colors.primary} style={styles.categoryText}>
              {post.category}
            </AppText>
          </View>
          <AppText variant="caption" color={textSecondaryColor}>
            {formatTimeAgo(post.postedAt)}
          </AppText>
        </View>

        {/* Quick Enquiry CTA */}
        <View style={styles.footer}>
          <AppButton
            title="Quick Enquiry"
            variant="primary"
            onPress={(e) => {
              e?.stopPropagation();
              handleEnquire();
            }}
            style={styles.enquiryButton}
          />
        </View>
      </TouchableOpacity>

      {/* Badge Info Modal */}
      <BadgeInfoModal
        visible={showBadgeModal}
        badgeType={post.badge}
        onClose={() => setShowBadgeModal(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    borderRadius: 12,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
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
  userSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userInfo: {
    marginLeft: theme.spacing.sm,
    flex: 1,
  },
  userName: {
    fontWeight: '600',
    marginBottom: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  badgeIcon: {
    // Icon styling handled by Lucide component
  },
  mediaContainer: {
    marginBottom: theme.spacing.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  categoryTag: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.md,
  },
  categoryText: {
    fontWeight: '600',
    fontSize: 11,
  },
  footer: {
    marginTop: theme.spacing.xs,
  },
  enquiryButton: {
    width: '100%',
  },
});

