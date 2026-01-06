/**
 * StarRating Component
 * Interactive star rating component for rating talent posts and users
 */

import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Star } from 'lucide-react-native';
import { theme } from '../theme/theme';
import { AppText } from './AppText';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: number;
  color?: string;
  emptyColor?: string;
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  disabled?: boolean;
  style?: object;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxRating = 5,
  size = 20,
  color = theme.colors.warning,
  emptyColor = theme.colors.textMuted,
  interactive,
  onRatingChange,
  disabled = false,
  style,
}) => {
  // Auto-enable interactive mode when onRatingChange is provided
  const isInteractive = interactive ?? !!onRatingChange;

  const handlePress = (index: number) => {
    if (isInteractive && onRatingChange && !disabled) {
      onRatingChange(index + 1);
    }
  };

  const renderStar = (index: number) => {
    const filled = index < Math.floor(rating);
    const halfFilled = !filled && index < rating && rating % 1 >= 0.5;

    const StarComponent = (
      <Star
        size={size}
        color={filled || halfFilled ? color : emptyColor}
        fill={filled ? color : halfFilled ? color : 'transparent'}
        strokeWidth={1.5}
      />
    );

    if (isInteractive) {
      return (
        <TouchableOpacity
          key={index}
          onPress={() => handlePress(index)}
          activeOpacity={disabled ? 1 : 0.7}
          style={[styles.starTouchable, disabled && { opacity: 0.5 }]}
          disabled={disabled}
        >
          {StarComponent}
        </TouchableOpacity>
      );
    }

    return (
      <View key={index} style={styles.starContainer}>
        {StarComponent}
      </View>
    );
  };

  return (
    <View style={[styles.container, style]}>
      {Array.from({ length: maxRating }, (_, index) => renderStar(index))}
    </View>
  );
};

// Compact version for list items with optional count display
export const CompactStarRating: React.FC<{ 
  rating: number; 
  size?: number;
  ratingsCount?: number;
}> = ({
  rating,
  size = 12,
  ratingsCount,
}) => {
  return (
    <View style={styles.compactContainer}>
      <StarRating
        rating={rating}
        maxRating={5}
        size={size}
        interactive={false}
      />
      {ratingsCount !== undefined && ratingsCount > 0 && (
        <View style={styles.ratingCount}>
          <AppText style={[styles.ratingText, { fontSize: size - 2 }]}>
            ({ratingsCount})
          </AppText>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starContainer: {
    marginRight: 2,
  },
  starTouchable: {
    marginRight: 4,
    padding: 2,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingCount: {
    marginLeft: 4,
  },
  ratingText: {
    color: theme.colors.text.secondary,
  },
});

