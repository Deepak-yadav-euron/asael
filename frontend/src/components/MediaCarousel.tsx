/**
 * Media Carousel Component
 * Swipeable carousel for images and videos in talent cards
 */

import React, { useState } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { FlatList } from 'react-native';
import { AppText } from './AppText';
import { theme } from '../theme/theme';

interface MediaItem {
  id: string;
  uri: string;
  type: 'image' | 'video';
  thumbnail?: string;
}

interface MediaCarouselProps {
  media: MediaItem[];
  onMediaPress?: (index: number) => void;
  maxPreview?: number;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
// TalentCard has: screen padding (md * 2) + card internal padding (md * 2) = md * 4
// MediaCarousel should fit within card minus card padding
const CAROUSEL_HEIGHT = 240;

export const MediaCarousel: React.FC<MediaCarouselProps> = ({
  media,
  onMediaPress,
  maxPreview = 3,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const previewMedia = media.slice(0, maxPreview);

  if (!previewMedia || previewMedia.length === 0) {
    return (
      <View style={[styles.container, styles.placeholder]}>
        <AppText variant="bodySmall" color={theme.colors.textSecondary}>
          No media available
        </AppText>
      </View>
    );
  }

  const renderMedia = ({ item, index }: { item: MediaItem; index: number }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => onMediaPress?.(index)}
      style={styles.mediaContainer}
    >
      <Image
        source={{ uri: item.thumbnail || item.uri }}
        style={styles.mediaImage}
        resizeMode="cover"
      />
      {item.type === 'video' && (
        <View style={styles.videoOverlay}>
          <View style={styles.playButton}>
            <AppText variant="h2" color="#FFFFFF">
              ▶
            </AppText>
          </View>
        </View>
      )}
      {previewMedia.length > 1 && (
        <View style={styles.dotsContainer}>
          {previewMedia.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === index && styles.dotActive,
              ]}
            />
          ))}
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={previewMedia}
        renderItem={renderMedia}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const itemWidth = SCREEN_WIDTH - (theme.spacing.md * 4); // Screen padding + card padding
          const index = Math.round(e.nativeEvent.contentOffset.x / itemWidth);
          setCurrentIndex(index);
        }}
        snapToInterval={SCREEN_WIDTH - (theme.spacing.md * 4)}
        decelerationRate="fast"
      />
      {previewMedia.length > maxPreview && (
        <View style={styles.moreIndicator}>
          <AppText variant="caption" color="#FFFFFF" style={styles.moreText}>
            +{media.length - maxPreview} more
          </AppText>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: CAROUSEL_HEIGHT,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: theme.colors.surface,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaContainer: {
    width: SCREEN_WIDTH - (theme.spacing.md * 4), // Screen padding + card padding
    height: CAROUSEL_HEIGHT,
    position: 'relative',
  },
  mediaImage: {
    width: '100%',
    height: '100%',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 4,
  },
  dotsContainer: {
    position: 'absolute',
    bottom: theme.spacing.sm,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  dotActive: {
    backgroundColor: '#FFFFFF',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  moreIndicator: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  moreText: {
    fontWeight: '700',
  },
});

