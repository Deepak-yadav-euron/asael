/**
 * Home Feed Screen
 * Matches design exactly - Screen 7
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { theme } from '../theme/theme';
import { mockPosts, mockCategories } from '../utils/mockData';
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
} from 'lucide-react-native';

const { width } = Dimensions.get('window');

const getBadgeIcon = (badge: string) => {
  switch (badge) {
    case 'diamond':
      return <Gem size={12} color={theme.colors.primaryDark} />;
    case 'gold':
      return <Crown size={12} color="#FFFFFF" />;
    case 'silver':
      return <Medal size={12} color="#6B7280" />;
    case 'bronze':
      return <Award size={12} color="#FFFFFF" />;
    default:
      return <Gem size={12} color={theme.colors.primaryDark} />;
  }
};

const getBadgeColor = (badge: string) => {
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
      return theme.colors.badge.diamond;
  }
};

const getBadgeName = (badge: string) => {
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
      return 'Diamond';
  }
};

export const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());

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

  const renderPost = ({ item }: { item: any }) => {
    const isLiked = likedPosts.has(item.id);
    const badgeColor = getBadgeColor(item.badge);
    const badgeName = getBadgeName(item.badge);

    return (
      <View style={styles.postCard}>
        {/* Post Header */}
        <View style={styles.postHeader}>
          <View style={styles.userInfo}>
            <View style={styles.avatarContainer}>
              <InitialsAvatar
                name={item.userName}
                size={48}
              />
              <View style={[styles.badgeIndicator, { backgroundColor: badgeColor }]}>
                {getBadgeIcon(item.badge)}
              </View>
            </View>
            <View>
              <AppText style={styles.userName}>{item.userName}</AppText>
              <AppText style={styles.userCategory}>{item.category}</AppText>
            </View>
          </View>
          <TouchableOpacity>
            <Calendar size={20} color={theme.colors.primaryDark} />
          </TouchableOpacity>
        </View>

        {/* Media */}
        <View style={styles.mediaContainer}>
          <Image
            source={{ uri: item.media[0]?.url }}
            style={styles.mediaImage}
            resizeMode="cover"
          />
          {/* Pagination dots */}
          <View style={styles.paginationDots}>
            <View style={[styles.dot, styles.dotActive]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
        </View>

        {/* Post Footer */}
        <View style={styles.postFooter}>
          <View style={styles.postActions}>
            <View style={styles.actionGroup}>
              <View style={styles.locationRow}>
                <MapPin size={14} color={theme.colors.text.secondary} />
                <AppText style={styles.locationText}>{item.location}</AppText>
              </View>
              <TouchableOpacity
                style={styles.likeButton}
                onPress={() => handleLike(item.id)}
              >
                <Heart
                  size={20}
                  color={isLiked ? '#EF4444' : theme.colors.primaryDark}
                  fill={isLiked ? '#EF4444' : 'transparent'}
                />
                <AppText style={styles.likeCount}>
                  {item.likes > 1000 ? `${(item.likes / 1000).toFixed(1)}K` : item.likes}
                </AppText>
              </TouchableOpacity>
              <TouchableOpacity>
                <Share2 size={18} color={theme.colors.primaryDark} />
              </TouchableOpacity>
            </View>
            <View style={styles.ratingRow}>
              <Star size={14} color={theme.colors.badge.gold} fill={theme.colors.badge.gold} />
              <AppText style={styles.rating}>{item.rating}</AppText>
            </View>
          </View>
          <View style={styles.postMeta}>
            <View style={[styles.badgeChip, { backgroundColor: `${badgeColor}33` }]}>
              {getBadgeIcon(item.badge)}
              <AppText style={styles.badgeText}>{badgeName}</AppText>
            </View>
            <AppText style={[styles.availability, item.isAvailable ? styles.available : styles.busy]}>
              {item.isAvailable ? 'Available Now' : 'Busy'}
            </AppText>
          </View>
        </View>
      </View>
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
      <FlatList
        data={mockPosts}
        keyExtractor={(item) => item.id}
        renderItem={renderPost}
        contentContainerStyle={styles.feedContent}
        showsVerticalScrollIndicator={false}
      />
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
  },
  avatarContainer: {
    position: 'relative',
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
});
