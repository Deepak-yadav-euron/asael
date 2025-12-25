/**
 * Reusable Text component with theme-aware styling
 * Supports NativeWind className and theme typography
 */

import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';
import { theme } from '../theme/theme';

interface AppTextProps extends TextProps {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'bodySmall' | 'caption';
  color?: string;
  className?: string;
}

export const AppText: React.FC<AppTextProps> = ({
  variant = 'body',
  color,
  className,
  style,
  children,
  ...props
}) => {
  const typographyStyle = theme.typography[variant];
  const textColor = color || theme.colors.text.primary;

  return (
    <Text
      style={[
        typographyStyle,
        { color: textColor },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
};

