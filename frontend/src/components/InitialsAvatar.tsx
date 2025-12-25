/**
 * Initials Avatar Component
 * Displays user avatar with initials or image, using hash-based background color
 */

import React from 'react';
import { View, Image, StyleSheet, Platform } from 'react-native';
import { AppText } from './AppText';

interface InitialsAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: number;
  testID?: string;
}

// Generate deterministic color from string
const hashString = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
};

const generateColor = (name: string): string => {
  const hash = hashString(name);
  
  // Generate vibrant colors using HSL
  // Use hash to get hue (0-360), fixed saturation (70%), and lightness (50-60%)
  const hue = hash % 360;
  const saturation = 65 + (hash % 15); // 65-80%
  const lightness = 45 + (hash % 15); // 45-60%
  
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

const getInitials = (name: string): string => {
  if (!name || name.trim().length === 0) return '?';
  
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

export const InitialsAvatar: React.FC<InitialsAvatarProps> = ({
  name,
  avatarUrl,
  size = 36,
  testID,
}) => {
  const backgroundColor = generateColor(name || 'User');
  const initials = getInitials(name || 'User');

  if (avatarUrl) {
    return (
      <View testID={testID} style={[styles.container, { width: size, height: size, borderRadius: size / 2 }]}>
        <Image
          source={{ uri: avatarUrl }}
          style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
          resizeMode="cover"
        />
      </View>
    );
  }

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        styles.initialsContainer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
        },
      ]}
    >
      <AppText
        variant="bodySmall"
        color="#FFFFFF"
        style={[
          styles.initialsText,
          {
            fontSize: Math.max(size * 0.35, 12),
            fontWeight: '700',
            lineHeight: Math.max(size * 0.4, 14),
          },
        ]}
        numberOfLines={1}
      >
        {initials}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  initialsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    fontWeight: '700',
    letterSpacing: 0.5,
    includeFontPadding: false,
    textAlign: 'center',
  },
  image: {
    backgroundColor: 'transparent',
  },
});

