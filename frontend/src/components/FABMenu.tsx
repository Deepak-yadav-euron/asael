/**
 * FAB Menu Component
 * Modern menu that appears when FAB is pressed
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
  Platform,
  Dimensions,
} from 'react-native';
import { AppText } from './AppText';
import { FloatingActionButton } from './FloatingActionButton';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';

interface FABMenuProps {
  onCreateJob: () => void;
  onViewJobs: () => void;
  onCreatePost?: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const FABMenu: React.FC<FABMenuProps> = ({ onCreateJob, onViewJobs, onCreatePost }) => {
  const { isDark } = useTheme();
  const [visible, setVisible] = useState(false);

  const bgColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : '#F8F9FA';
  const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
  const textSecondaryColor = isDark ? '#8E8E93' : '#6C757D';
  const borderColor = isDark ? '#38383A' : '#E5E5E7';
  const dividerColor = isDark ? '#38383A' : '#E5E5E7';

  const handleOpen = useCallback(() => {
    setVisible(true);
  }, []);

  const handleClose = useCallback(() => {
    setVisible(false);
  }, []);

  const handleCreateJob = useCallback(() => {
    setVisible(false);
    // Navigate immediately without delay to prevent glitch
    onCreateJob();
  }, [onCreateJob]);

  const handleViewJobs = useCallback(() => {
    setVisible(false);
    // Navigate immediately without delay to prevent glitch
    onViewJobs();
  }, [onViewJobs]);

  const handleCreatePost = useCallback(() => {
    setVisible(false);
    if (onCreatePost) {
      onCreatePost();
    }
  }, [onCreatePost]);


  return (
    <>
      <FloatingActionButton onPress={handleOpen} />
      
      <Modal
        visible={visible}
        transparent
        animationType="none"
        onRequestClose={handleClose}
        statusBarTranslucent
      >
        <TouchableWithoutFeedback onPress={handleClose}>
          <View style={[styles.backdrop]}>
            <TouchableWithoutFeedback>
              <View style={styles.menuWrapper}>
                <View style={[styles.menuContainer, { backgroundColor: bgColor }]}>
                  {/* Menu Items */}
                  {onCreatePost && (
                    <>
                      <TouchableOpacity
                        onPress={handleCreatePost}
                        style={styles.menuItemContainer}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.menuItem, { backgroundColor: surfaceColor }]}>
                          <View style={styles.menuItemContent}>
                            <View style={styles.menuItemTextContainer}>
                              <AppText variant="body" style={[styles.menuItemTitle, { color: textColor }]}>
                                New Post
                              </AppText>
                              <AppText variant="caption" style={[styles.menuItemSubtitle, { color: textSecondaryColor }]}>
                                Share your work and showcase your talent
                              </AppText>
                            </View>
                            <View style={[styles.chevron, { borderColor: textSecondaryColor }]}>
                              <AppText variant="caption" style={{ color: textSecondaryColor }}>›</AppText>
                            </View>
                          </View>
                        </View>
                      </TouchableOpacity>
                      <View style={[styles.divider, { backgroundColor: dividerColor }]} />
                    </>
                  )}
                  <TouchableOpacity
                    onPress={handleCreateJob}
                    style={styles.menuItemContainer}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.menuItem, { backgroundColor: surfaceColor }]}>
                      <View style={styles.menuItemContent}>
                        <View style={styles.menuItemTextContainer}>
                          <AppText variant="body" style={[styles.menuItemTitle, { color: textColor }]}>
                            Create Job
                          </AppText>
                          <AppText variant="caption" style={[styles.menuItemSubtitle, { color: textSecondaryColor }]}>
                            Post a new job opportunity
                          </AppText>
                        </View>
                        <View style={[styles.chevron, { borderColor: textSecondaryColor }]}>
                          <AppText variant="caption" style={{ color: textSecondaryColor }}>›</AppText>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>

                  <View style={[styles.divider, { backgroundColor: dividerColor }]} />

                  <TouchableOpacity
                    onPress={handleViewJobs}
                    style={styles.menuItemContainer}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.menuItem, { backgroundColor: surfaceColor }]}>
                      <View style={styles.menuItemContent}>
                        <View style={styles.menuItemTextContainer}>
                          <AppText variant="body" style={[styles.menuItemTitle, { color: textColor }]}>
                            View Jobs
                          </AppText>
                          <AppText variant="caption" style={[styles.menuItemSubtitle, { color: textSecondaryColor }]}>
                            Browse available jobs
                          </AppText>
                        </View>
                        <View style={[styles.chevron, { borderColor: textSecondaryColor }]}>
                          <AppText variant="caption" style={{ color: textSecondaryColor }}>›</AppText>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  menuWrapper: {
    width: '100%',
    alignItems: 'center',
    paddingBottom: 100,
  },
  menuContainer: {
    width: SCREEN_WIDTH - theme.spacing.lg * 2,
    maxWidth: 400,
    borderRadius: 20,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 24,
      },
      android: {
        elevation: 20,
      },
    }),
  },
  menuItemContainer: {
    width: '100%',
  },
  menuItem: {
    padding: theme.spacing.lg,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemTextContainer: {
    flex: 1,
  },
  chevron: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: theme.spacing.sm,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  menuItemSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  divider: {
    height: 1,
    marginHorizontal: theme.spacing.lg,
  },
});
