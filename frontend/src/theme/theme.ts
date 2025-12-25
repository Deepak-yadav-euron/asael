/**
 * Theme configuration for the app
 * Centralized colors, spacing, typography, and design tokens
 * Matching design system from HTML files
 */

export const theme = {
  colors: {
    primary: '#0070C0', // Main Text Color
    primaryDark: '#00008B', // Logo Font, Icon Color
    secondary: '#006FFD', // Button Color
    accent: '#0EA5E9',
    background: '#eaf2ff',
    panel: '#FFFFFF',
    text: {
      primary: '#0070C0',
      secondary: '#475569',
    },
    border: '#C6C6C8',
    surface: '#F8F9FA',
    textSecondary: '#475569',
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
    info: '#0070C0',
    // Badge colors
    badge: {
      diamond: '#B9F2FF',
      gold: '#FFD700',
      silver: '#C0C0C0',
      bronze: '#CD7F32',
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: '700' as const,
      lineHeight: 40,
    },
    h2: {
      fontSize: 24,
      fontWeight: '600' as const,
      lineHeight: 32,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600' as const,
      lineHeight: 28,
    },
    body: {
      fontSize: 16,
      fontWeight: '400' as const,
      lineHeight: 24,
    },
    bodySmall: {
      fontSize: 14,
      fontWeight: '400' as const,
      lineHeight: 20,
    },
    caption: {
      fontSize: 12,
      fontWeight: '400' as const,
      lineHeight: 16,
    },
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    },
  },
};

export type Theme = typeof theme;

