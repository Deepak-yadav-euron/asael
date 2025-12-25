/**
 * Search & Discover Screen
 * Completely rewritten to match design exactly - Screen 18
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { theme } from '../theme/theme';
import {
  SlidersHorizontal,
  Search as SearchIcon,
  Mic,
  X,
  Clock,
  ArrowUpRight,
  Flame,
  ChevronRight,
  Heart,
  Gem,
  Crown,
  Star,
} from 'lucide-react-native';

const recentSearches = [
  'Carpenter near me',
  'Interior designer',
  'Electrician Bangalore',
  'Plumber',
];

const categories = [
  { name: 'Carpenter', icon: '🔨', color: '#3B82F6', count: '2,450+' },
  { name: 'Electrician', icon: '⚡', color: '#F59E0B', count: '1,890+' },
  { name: 'Plumber', icon: '🔧', color: '#A855F7', count: '1,560+' },
  { name: 'Painter', icon: '🎨', color: '#EC4899', count: '1,340+' },
  { name: 'Designer', icon: '🖌️', color: '#6366F1', count: '980+' },
  { name: 'Gardener', icon: '🌱', color: '#10B981', count: '750+' },
  { name: 'Chef', icon: '🍳', color: '#EF4444', count: '620+' },
  { name: 'Photographer', icon: '📷', color: '#F97316', count: '890+' },
  { name: 'Mechanic', icon: '🚗', color: '#14B8A6', count: '1,120+' },
  { name: 'Developer', icon: '💻', color: '#06B6D4', count: '2,100+' },
  { name: 'Tailor', icon: '✂️', color: '#F43F5E', count: '540+' },
  { name: 'View All', icon: '⋯', color: '#6B7280', count: '50+' },
];

const trending = [
  {
    title: 'Home renovation experts',
    searches: '15K+ searches this week',
    color: theme.colors.primary,
  },
  {
    title: 'Wedding photographers',
    searches: '12K+ searches this week',
    color: '#F97316',
  },
  {
    title: 'AC repair services',
    searches: '9.5K+ searches this week',
    color: '#A855F7',
  },
  {
    title: 'Interior designers',
    searches: '8.2K+ searches this week',
    color: '#3B82F6',
  },
];

const featuredTalents = [
  {
    id: '1',
    name: 'Rajesh Kumar',
    title: 'Master Carpenter',
    avatar:
      'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg',
    badge: 'diamond',
    rating: 4.9,
    reviews: 234,
    followers: '150K',
    price: '₹15K+ per project',
    isLiked: false,
  },
  {
    id: '2',
    name: 'Priya Sharma',
    title: 'Interior Designer',
    avatar:
      'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
    badge: 'gold',
    rating: 4.8,
    reviews: 189,
    followers: '45K',
    price: '₹20K+ per project',
    isLiked: true,
  },
  {
    id: '3',
    name: 'Amit Patel',
    title: 'Senior Electrician',
    avatar:
      'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg',
    badge: 'gold',
    rating: 4.7,
    reviews: 156,
    followers: '32K',
    price: '₹5K+ per project',
    isLiked: false,
  },
];

const popularSearches = [
  'Carpenter near me',
  'Wedding photographer',
  'Plumber emergency',
  'Home cleaning',
  'Interior designer',
  'AC repair',
  'Painter',
  'Gardener',
];

const getBadgeIcon = (badge: string) => {
  switch (badge) {
    case 'diamond':
      return <Gem size={10} color={theme.colors.primaryDark} />;
    case 'gold':
      return <Crown size={10} color="#FFFFFF" />;
    default:
      return <Gem size={10} color={theme.colors.primaryDark} />;
  }
};

const getBadgeColor = (badge: string) => {
  switch (badge) {
    case 'diamond':
      return theme.colors.badge.diamond;
    case 'gold':
      return theme.colors.badge.gold;
    default:
      return theme.colors.badge.diamond;
  }
};

export const SearchScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [likedTalents, setLikedTalents] = useState<Set<string>>(new Set(['2']));

  const handleLike = (id: string) => {
    setLikedTalents(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <AppText style={styles.headerTitle}>Discover</AppText>
          <TouchableOpacity>
            <SlidersHorizontal size={20} color={theme.colors.primaryDark} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <SearchIcon
            size={16}
            color={theme.colors.text.secondary}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search talents, skills, jobs..."
            placeholderTextColor={theme.colors.text.secondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <View style={styles.searchActions}>
            {searchQuery.length > 0 && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={() => setSearchQuery('')}
              >
                <X size={12} color={theme.colors.text.secondary} />
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.micButton}>
              <Mic size={12} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>Recent Searches</AppText>
            <TouchableOpacity>
              <AppText style={styles.clearAllText}>Clear All</AppText>
            </TouchableOpacity>
          </View>
          <View style={styles.recentSearchesList}>
            {recentSearches.map((search, index) => (
              <TouchableOpacity key={index} style={styles.recentSearchItem}>
                <View style={styles.recentSearchIcon}>
                  <Clock size={14} color={theme.colors.primaryDark} />
                </View>
                <AppText style={styles.recentSearchText}>{search}</AppText>
                <ArrowUpRight size={12} color={theme.colors.text.secondary} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <AppText style={styles.sectionTitle}>Browse by Category</AppText>
          <View style={styles.categoryGrid}>
            {categories.map((category, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.categoryCard,
                  { backgroundColor: category.color },
                ]}
                onPress={() => {
                  console.log('Category selected:', category.name);
                }}
              >
                <View style={styles.categoryIcon}>
                  <AppText style={styles.categoryEmoji}>
                    {category.icon}
                  </AppText>
                </View>
                <AppText style={styles.categoryName}>{category.name}</AppText>
                <AppText style={styles.categoryCount}>
                  {category.count} talents
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>Trending Now</AppText>
            <TouchableOpacity>
              <AppText style={styles.viewAllText}>View All</AppText>
            </TouchableOpacity>
          </View>
          <View style={styles.trendingList}>
            {trending.map((item, index) => (
              <TouchableOpacity key={index} style={styles.trendingItem}>
                <View
                  style={[styles.trendingIcon, { backgroundColor: item.color }]}
                >
                  <Flame size={18} color="#FFFFFF" />
                </View>
                <View style={styles.trendingContent}>
                  <AppText style={styles.trendingTitle}>{item.title}</AppText>
                  <AppText style={styles.trendingSearches}>
                    {item.searches}
                  </AppText>
                </View>
                <ChevronRight size={14} color={theme.colors.text.secondary} />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <AppText style={styles.sectionTitle}>Featured Talents</AppText>
              <AppText style={styles.sectionSubtitle}>
                Verified and highly rated professionals
              </AppText>
            </View>
            <TouchableOpacity>
              <AppText style={styles.viewAllText}>See All</AppText>
            </TouchableOpacity>
          </View>
          <View style={styles.featuredList}>
            {featuredTalents.map(talent => (
              <View key={talent.id} style={styles.featuredCard}>
                <View style={styles.featuredBadges}>
                  <View style={styles.featuredBadge}>
                    <AppText style={styles.featuredBadgeText}>FEATURED</AppText>
                  </View>
                  <View
                    style={[
                      styles.badgeBadge,
                      { backgroundColor: getBadgeColor(talent.badge) },
                    ]}
                  >
                    <AppText style={styles.badgeBadgeText}>
                      {talent.badge.toUpperCase()}
                    </AppText>
                  </View>
                </View>
                <View style={styles.featuredContent}>
                  <View style={styles.featuredAvatarContainer}>
                    <InitialsAvatar name={talent.name} size={64} />
                    <View
                      style={[
                        styles.featuredBadgeIcon,
                        { backgroundColor: getBadgeColor(talent.badge) },
                      ]}
                    >
                      {getBadgeIcon(talent.badge)}
                    </View>
                  </View>
                  <View style={styles.featuredInfo}>
                    <View style={styles.featuredHeader}>
                      <View>
                        <AppText style={styles.featuredName}>
                          {talent.name}
                        </AppText>
                        <AppText style={styles.featuredTitle}>
                          {talent.title}
                        </AppText>
                      </View>
                      <TouchableOpacity onPress={() => handleLike(talent.id)}>
                        <Heart
                          size={18}
                          color={
                            likedTalents.has(talent.id) ? '#EF4444' : '#9CA3AF'
                          }
                          fill={
                            likedTalents.has(talent.id)
                              ? '#EF4444'
                              : 'transparent'
                          }
                        />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.featuredStats}>
                      <View style={styles.featuredRating}>
                        <Star
                          size={12}
                          color={theme.colors.badge.gold}
                          fill={theme.colors.badge.gold}
                        />
                        <AppText style={styles.featuredRatingText}>
                          {talent.rating}
                        </AppText>
                        <AppText style={styles.featuredReviews}>
                          ({talent.reviews})
                        </AppText>
                      </View>
                      <AppText style={styles.featuredSeparator}>•</AppText>
                      <AppText style={styles.featuredFollowers}>
                        {talent.followers} followers
                      </AppText>
                    </View>
                    <View style={styles.featuredFooter}>
                      <AppText style={styles.featuredPrice}>
                        {talent.price}
                      </AppText>
                      <AppButton
                        title="View Profile"
                        variant="primary"
                        onPress={() => {
                          console.log('View profile:', talent.id);
                        }}
                        style={styles.viewProfileButton}
                      />
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <AppText style={styles.sectionTitle}>Popular Searches</AppText>
          <View style={styles.popularSearchesList}>
            {popularSearches.map((search, index) => (
              <TouchableOpacity key={index} style={styles.popularSearchChip}>
                <SearchIcon size={12} color={theme.colors.primary} />
                <AppText style={styles.popularSearchText}>{search}</AppText>
              </TouchableOpacity>
            ))}
          </View>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.primary,
  },
  searchActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.panel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    backgroundColor: theme.colors.panel,
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  clearAllText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.secondary,
  },
  viewAllText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.secondary,
  },
  recentSearchesList: {
    gap: 8,
  },
  recentSearchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  recentSearchIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  recentSearchText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.primary,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '47%',
    borderRadius: 16,
    padding: 16,
    minHeight: 120,
    ...theme.shadows.lg,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryEmoji: {
    fontSize: 24,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  categoryCount: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  trendingList: {
    gap: 12,
  },
  trendingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  trendingIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendingContent: {
    flex: 1,
  },
  trendingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 2,
  },
  trendingSearches: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  featuredList: {
    gap: 12,
  },
  featuredCard: {
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: `${theme.colors.secondary}33`,
  },
  featuredBadges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  featuredBadge: {
    backgroundColor: `${theme.colors.secondary}1A`,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  featuredBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.secondary,
  },
  badgeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primaryDark,
  },
  featuredContent: {
    flexDirection: 'row',
    gap: 12,
  },
  featuredAvatarContainer: {
    position: 'relative',
  },
  featuredBadgeIcon: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredInfo: {
    flex: 1,
  },
  featuredHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  featuredName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 2,
  },
  featuredTitle: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  featuredStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  featuredRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featuredRatingText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  featuredReviews: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  featuredSeparator: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  featuredFollowers: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  featuredFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  featuredPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  viewProfileButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  popularSearchesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  popularSearchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  popularSearchText: {
    fontSize: 14,
    color: theme.colors.primary,
  },
});
