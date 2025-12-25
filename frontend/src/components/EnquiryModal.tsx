/**
 * Enquiry Modal Component
 * Quick enquiry composer with pre-filled post reference
 */

import React, { useState } from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  TouchableWithoutFeedback,
  Platform,
} from 'react-native';
import { AppText } from './AppText';
import { AppButton } from './AppButton';
import { useAlert } from '../context/AlertContext';
import { theme } from '../theme/theme';

interface EnquiryModalProps {
  visible: boolean;
  postId: string;
  postTitle?: string;
  onClose: () => void;
  onSubmit: (postId: string, message: string) => Promise<void>;
}

const QUICK_MESSAGES = [
  "Hi! I'm interested in your talent. Are you available?",
  "Hello! I'd like to book your services. Please let me know your availability.",
  "Hi there! I have an opportunity that might interest you.",
];

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  visible,
  postId,
  postTitle,
  onClose,
  onSubmit,
}) => {
  const { showAlert } = useAlert();
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleQuickMessage = (quickMsg: string) => {
    setMessage(quickMsg);
  };

  const handleSubmit = async () => {
    if (!message.trim()) {
      showAlert('Error', 'Please enter a message', 'error');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(postId, message.trim());
      setMessage('');
      onClose();
    } catch (error) {
      showAlert('Error', 'Failed to send enquiry. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setMessage('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.header}>
                <AppText variant="h3" style={styles.title}>
                  Send Enquiry
                </AppText>
                {postTitle && (
                  <AppText variant="caption" color={theme.colors.textSecondary} style={styles.subtitle}>
                    For: {postTitle}
                  </AppText>
                )}
              </View>

              <View style={styles.quickMessagesContainer}>
                <AppText variant="caption" color={theme.colors.textSecondary} style={styles.quickLabel}>
                  Quick messages:
                </AppText>
                {QUICK_MESSAGES.map((quickMsg, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleQuickMessage(quickMsg)}
                    style={styles.quickMessageButton}
                    activeOpacity={0.7}
                  >
                    <AppText variant="bodySmall" style={styles.quickMessageText}>
                      {quickMsg}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Or write your own message..."
                  placeholderTextColor={theme.colors.textSecondary}
                  value={message}
                  onChangeText={setMessage}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              <View style={styles.actions}>
                <AppButton
                  title="Cancel"
                  variant="outline"
                  onPress={handleClose}
                  style={styles.cancelButton}
                />
                <AppButton
                  title="Send Enquiry"
                  variant="primary"
                  onPress={handleSubmit}
                  loading={loading}
                  style={styles.submitButton}
                />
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
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    maxHeight: '80%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: {
        elevation: 16,
      },
    }),
  },
  header: {
    marginBottom: theme.spacing.md,
  },
  title: {
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    marginTop: theme.spacing.xs,
  },
  quickMessagesContainer: {
    marginBottom: theme.spacing.md,
  },
  quickLabel: {
    marginBottom: theme.spacing.sm,
    fontWeight: '600',
  },
  quickMessageButton: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  quickMessageText: {
    color: theme.colors.text,
  },
  inputContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    minHeight: 120,
  },
  textInput: {
    fontSize: 16,
    color: theme.colors.text,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
});

