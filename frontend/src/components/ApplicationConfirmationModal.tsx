/**
 * Application Confirmation Modal
 * Shows success confirmation after applying to a job
 */

import React from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import { AppText } from './AppText';
import { AppButton } from './AppButton';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { CheckCircle } from 'lucide-react-native';

interface ApplicationConfirmationModalProps {
  visible: boolean;
  jobTitle: string;
  onClose: () => void;
  onMessagePoster?: () => void;
  onViewApplication?: () => void;
}

export const ApplicationConfirmationModal: React.FC<ApplicationConfirmationModalProps> = ({
  visible,
  jobTitle,
  onClose,
  onMessagePoster,
  onViewApplication,
}) => {
  const { isDark } = useTheme();

  const bgColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : theme.colors.surface;
  const textColor = isDark ? '#FFFFFF' : theme.colors.text;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.textSecondary;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.modalContent, { backgroundColor: bgColor }]}>
              <View style={styles.iconContainer}>
                <CheckCircle size={48} color={theme.colors.success} />
              </View>

              <AppText variant="h3" style={[styles.title, { color: textColor }]}>
                Application Submitted!
              </AppText>

              <AppText variant="body" color={textSecondaryColor} style={styles.message}>
                Your application for "{jobTitle}" has been submitted successfully.
              </AppText>

              <AppText variant="caption" color={textSecondaryColor} style={styles.submessage}>
                You'll be notified when the employer reviews your application.
              </AppText>

              <View style={styles.actions}>
                {onMessagePoster && (
                  <AppButton
                    title="Message Poster"
                    variant="primary"
                    onPress={() => {
                      onClose();
                      onMessagePoster();
                    }}
                    style={styles.actionButton}
                  />
                )}
                {onViewApplication && (
                  <AppButton
                    title="View Application"
                    variant="outline"
                    onPress={() => {
                      onClose();
                      onViewApplication();
                    }}
                    style={styles.actionButton}
                  />
                )}
                <TouchableOpacity
                  onPress={onClose}
                  style={[styles.closeButton, { backgroundColor: surfaceColor }]}
                >
                  <AppText variant="body" color={textColor}>
                    Close
                  </AppText>
                </TouchableOpacity>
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
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  modalContent: {
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.success + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.md,
  },
  title: {
    fontWeight: '700',
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
    lineHeight: 24,
  },
  submessage: {
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  actions: {
    width: '100%',
    gap: theme.spacing.sm,
  },
  actionButton: {
    width: '100%',
  },
  closeButton: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    marginTop: theme.spacing.xs,
  },
});

