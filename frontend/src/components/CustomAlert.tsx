/**
 * Custom Alert Component
 * A beautiful, themed replacement for the default Alert.alert()
 */

import React from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { AppText } from './AppText';
import { AlertCircle, CheckCircle, Info, X, XCircle } from 'lucide-react-native';

export type AlertType = 'error' | 'success' | 'info' | 'warning';

interface CustomAlertProps {
  visible: boolean;
  type?: AlertType;
  title: string;
  message: string;
  buttons?: Array<{
    text: string;
    onPress?: () => void;
    style?: 'default' | 'cancel' | 'destructive';
  }>;
  onClose: () => void;
}

export const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  type = 'info',
  title,
  message,
  buttons = [{ text: 'OK', onPress: () => {} }],
  onClose,
}) => {
  const { isDark } = useTheme();

  const bgColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : theme.colors.surface;
  const textColor = isDark ? '#FFFFFF' : theme.colors.text;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.textSecondary;
  const borderColor = isDark ? '#38383A' : theme.colors.border;

  const getIcon = () => {
    const iconSize = 32;
    const iconColor = getIconColor();
    switch (type) {
      case 'error':
        return <XCircle size={iconSize} color={iconColor} />;
      case 'success':
        return <CheckCircle size={iconSize} color={iconColor} />;
      case 'warning':
        return <AlertCircle size={iconSize} color={iconColor} />;
      default:
        return <Info size={iconSize} color={iconColor} />;
    }
  };

  const getIconColor = () => {
    switch (type) {
      case 'error':
        return theme.colors.error || '#FF3B30';
      case 'success':
        return theme.colors.success || '#34C759';
      case 'warning':
        return theme.colors.warning || '#FF9500';
      default:
        return theme.colors.primary;
    }
  };

  const handleButtonPress = (button: { text: string; onPress?: () => void }) => {
    if (button.onPress) {
      button.onPress();
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.alertContainer, { backgroundColor: bgColor, borderColor }]}>
              {/* Icon */}
              <View style={[styles.iconContainer, { backgroundColor: getIconColor() + '15' }]}>
                {getIcon()}
              </View>

              {/* Title */}
              <AppText variant="h3" style={[styles.title, { color: textColor }]}>
                {title}
              </AppText>

              {/* Message */}
              <AppText variant="body" color={textSecondaryColor} style={styles.message}>
                {message}
              </AppText>

              {/* Buttons */}
              <View style={styles.buttonContainer}>
                {buttons.map((button, index) => {
                  const isDestructive = button.style === 'destructive';
                  const isCancel = button.style === 'cancel';
                  const isPrimary = !isDestructive && !isCancel && index === buttons.length - 1;

                  return (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handleButtonPress(button)}
                      style={[
                        styles.button,
                        index < buttons.length - 1 && styles.buttonSpacing,
                        isPrimary && { backgroundColor: theme.colors.primary },
                        isDestructive && { backgroundColor: theme.colors.error || '#FF3B30' },
                        isCancel && { backgroundColor: surfaceColor, borderWidth: 1, borderColor },
                      ]}
                      activeOpacity={0.7}
                    >
                      <AppText
                        variant="body"
                        style={[
                          styles.buttonText,
                          {
                            color:
                              isPrimary || isDestructive
                                ? '#FFFFFF'
                                : isCancel
                                ? textColor
                                : theme.colors.primary,
                          },
                        ]}
                      >
                        {button.text}
                      </AppText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  alertContainer: {
    width: '100%',
    maxWidth: 400,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
    fontWeight: '700',
  },
  message: {
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
    lineHeight: 22,
  },
  buttonContainer: {
    width: '100%',
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  button: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSpacing: {
    marginRight: theme.spacing.sm,
  },
  buttonText: {
    fontWeight: '600',
  },
});

