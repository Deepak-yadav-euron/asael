/**
 * One-Tap Apply Job Modal
 * Quick application flow with profile check
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  TouchableWithoutFeedback,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppText } from './AppText';
import { AppButton } from './AppButton';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { X, AlertTriangle, Check } from 'lucide-react-native';
import { ApplicationStatus } from '../types/job';

interface ApplyJobModalProps {
  visible: boolean;
  jobId: string;
  jobTitle: string;
  onClose: () => void;
  onSubmit: (jobId: string, message?: string) => Promise<void>;
  onMessagePoster?: () => void;
}

interface UserProfile {
  name: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  categories?: string[];
  resumeUrl?: string;
}

export const ApplyJobModal: React.FC<ApplyJobModalProps> = ({
  visible,
  jobId,
  jobTitle,
  onClose,
  onSubmit,
  onMessagePoster,
}) => {
  const { isDark } = useTheme();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [message, setMessage] = useState('');
  const [incompleteFields, setIncompleteFields] = useState<string[]>([]);

  const bgColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : theme.colors.surface;
  const textColor = isDark ? '#FFFFFF' : theme.colors.text;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.textSecondary;
  const borderColor = isDark ? '#38383A' : theme.colors.border;

  useEffect(() => {
    if (visible) {
      checkProfile();
    }
  }, [visible]);

  const checkProfile = async () => {
    setCheckingProfile(true);
    try {
      // Load user profile from storage
      const userName = await AsyncStorage.getItem('userName');
      const userEmail = await AsyncStorage.getItem('userEmail');
      const phone = await AsyncStorage.getItem('phone');
      const dob = await AsyncStorage.getItem('dateOfBirth');
      const categories = await AsyncStorage.getItem('categories');

      const userProfile: UserProfile = {
        name: userName || '',
        email: userEmail || undefined,
        phone: phone || undefined,
        dateOfBirth: dob || undefined,
        categories: categories ? JSON.parse(categories) : undefined,
      };

      // Check required fields for one-tap apply
      const requiredFields: string[] = [];
      if (!userProfile.name) requiredFields.push('Name');
      if (!userProfile.phone) requiredFields.push('Phone');
      if (!userProfile.email) requiredFields.push('Email');

      setProfile(userProfile);
      setIncompleteFields(requiredFields);
      setCheckingProfile(false);
    } catch (error) {
      console.error('Error loading profile:', error);
      setCheckingProfile(false);
    }
  };

  const handleApply = async () => {
    if (incompleteFields.length > 0) {
      Alert.alert(
        'Profile Incomplete',
        `Please complete your profile first. Missing: ${incompleteFields.join(', ')}`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Complete Profile',
            onPress: () => {
              onClose();
              // Navigate to profile screen
            },
          },
        ]
      );
      return;
    }

    setLoading(true);
    try {
      await onSubmit(jobId, message.trim() || undefined);
      // Show success confirmation
      Alert.alert(
        'Application Submitted!',
        `Your application for "${jobTitle}" has been submitted successfully.`,
        [
          {
            text: 'Message Poster',
            onPress: () => {
              onClose();
              onMessagePoster?.();
            },
          },
          {
            text: 'OK',
            onPress: onClose,
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to submit application. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={[styles.modalContent, { backgroundColor: bgColor }]}>
              <View style={styles.header}>
                <AppText variant="h3" style={{ color: textColor }}>
                  Apply for Job
                </AppText>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <X size={24} color={textSecondaryColor} />
                </TouchableOpacity>
              </View>

              <AppText variant="bodySmall" color={textSecondaryColor} style={styles.jobTitle}>
                {jobTitle}
              </AppText>

              {checkingProfile ? (
                <View style={styles.loadingContainer}>
                  <AppText variant="body" color={textSecondaryColor}>
                    Checking profile...
                  </AppText>
                </View>
              ) : (
                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                  {/* Profile Check */}
                  {incompleteFields.length > 0 ? (
                    <View style={[styles.warningBox, { backgroundColor: theme.colors.warning + '20', borderColor }]}>
                      <View style={styles.warningHeader}>
                        <AlertTriangle size={16} color={theme.colors.warning} style={{ marginRight: 6 }} />
                        <AppText variant="bodySmall" color={theme.colors.warning} style={styles.warningTitle}>
                          Profile Incomplete
                        </AppText>
                      </View>
                      <AppText variant="caption" color={textSecondaryColor} style={styles.warningText}>
                        Please complete these fields to apply: {incompleteFields.join(', ')}
                      </AppText>
                    </View>
                  ) : (
                    <View style={[styles.successBox, { backgroundColor: theme.colors.success + '20', borderColor }]}>
                      <View style={styles.successContent}>
                        <Check size={16} color={theme.colors.success} style={{ marginRight: 6 }} />
                        <AppText variant="bodySmall" color={theme.colors.success} style={styles.successText}>
                          Profile complete - Ready to apply
                        </AppText>
                      </View>
                    </View>
                  )}

                  {/* Optional Message */}
                  {incompleteFields.length === 0 && (
                    <View style={styles.messageSection}>
                      <AppText variant="bodySmall" style={[styles.label, { color: textColor }]}>
                        Optional Message (Optional)
                      </AppText>
                      <View style={[styles.messageInput, { backgroundColor: surfaceColor, borderColor }]}>
                        <TextInput
                          style={[styles.textInput, { color: textColor }]}
                          placeholder="Add a message to your application..."
                          placeholderTextColor={textSecondaryColor}
                          value={message}
                          onChangeText={setMessage}
                          multiline
                          numberOfLines={4}
                          textAlignVertical="top"
                          maxLength={500}
                        />
                      </View>
                      <AppText variant="caption" color={textSecondaryColor} style={styles.charCount}>
                        {message.length}/500
                      </AppText>
                    </View>
                  )}
                </ScrollView>
              )}

              {/* Actions */}
              <View style={styles.actions}>
                <AppButton
                  title="Cancel"
                  variant="outline"
                  onPress={onClose}
                  style={styles.cancelButton}
                  disabled={loading}
                />
                <AppButton
                  title={incompleteFields.length > 0 ? 'Complete Profile First' : 'Apply Now'}
                  variant="primary"
                  onPress={handleApply}
                  loading={loading}
                  disabled={checkingProfile || incompleteFields.length > 0}
                  style={styles.applyButton}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  closeButton: {
    padding: theme.spacing.xs,
  },
  jobTitle: {
    marginBottom: theme.spacing.md,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: theme.spacing.xl,
    alignItems: 'center',
  },
  content: {
    maxHeight: 400,
  },
  warningBox: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.md,
  },
  warningTitle: {
    fontWeight: '700',
    marginBottom: theme.spacing.xs,
  },
  warningText: {
    lineHeight: 18,
  },
  successBox: {
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    marginBottom: theme.spacing.md,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  successContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  successText: {
    fontWeight: '600',
  },
  messageSection: {
    marginBottom: theme.spacing.md,
  },
  label: {
    marginBottom: theme.spacing.sm,
    fontWeight: '600',
  },
  messageInput: {
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    padding: theme.spacing.md,
    minHeight: 100,
    marginBottom: theme.spacing.xs,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
  },
  charCount: {
    textAlign: 'right',
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  cancelButton: {
    flex: 1,
  },
  applyButton: {
    flex: 2,
  },
});

