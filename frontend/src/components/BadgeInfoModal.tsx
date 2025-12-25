/**
 * Badge Info Modal Component
 * Shows information about talent badges when tapped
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
import { theme } from '../theme/theme';
import { Gem, Award, Medal, Trophy } from 'lucide-react-native';

type BadgeType = 'diamond' | 'gold' | 'silver' | 'bronze';

interface BadgeInfoModalProps {
  visible: boolean;
  badgeType: BadgeType;
  onClose: () => void;
}

const badgeInfo: Record<BadgeType, { title: string; description: string; icon: React.ComponentType<any>; color: string }> = {
  diamond: {
    title: 'Diamond Badge',
    description: 'Highest tier talent badge. Awarded to top performers with exceptional skills and high ratings.',
    icon: Gem,
    color: theme.colors.diamond || '#B9F2FF',
  },
  gold: {
    title: 'Gold Badge',
    description: 'Premium talent badge. Awarded to skilled professionals with excellent ratings and consistent quality.',
    icon: Award,
    color: theme.colors.gold || '#FFD700',
  },
  silver: {
    title: 'Silver Badge',
    description: 'Verified talent badge. Awarded to reliable professionals with good ratings and experience.',
    icon: Medal,
    color: theme.colors.silver || '#C0C0C0',
  },
  bronze: {
    title: 'Bronze Badge',
    description: 'Rising talent badge. Awarded to new professionals who are building their reputation.',
    icon: Trophy,
    color: theme.colors.bronze || '#CD7F32',
  },
};

export const BadgeInfoModal: React.FC<BadgeInfoModalProps> = ({
  visible,
  badgeType,
  onClose,
}) => {
  const info = badgeInfo[badgeType];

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
            <View style={styles.modalContent}>
              <View style={styles.header}>
                <View style={styles.iconContainer}>
                  <info.icon size={48} color={info.color} />
                </View>
                <AppText variant="h3" style={styles.title}>
                  {info.title}
                </AppText>
              </View>
              <AppText variant="body" color={theme.colors.textSecondary} style={styles.description}>
                {info.description}
              </AppText>
              <TouchableOpacity
                onPress={onClose}
                style={styles.closeButton}
                activeOpacity={0.7}
              >
                <AppText variant="body" color={theme.colors.primary} style={styles.closeButtonText}>
                  Got it
                </AppText>
              </TouchableOpacity>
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
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    width: '100%',
    maxWidth: 400,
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
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  iconContainer: {
    marginBottom: theme.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: theme.spacing.lg,
  },
  closeButton: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontWeight: '600',
  },
});

