/**
 * Settings Screen
 * Matches design exactly - Screen 16
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { theme } from '../theme/theme';
import {
  ArrowLeft,
  User,
  Lock,
  Phone,
  Mail,
  Globe,
  Bell,
  Shield,
  MapPin,
  HelpCircle,
  Headphones,
  Flag,
  MessageCircle,
  FileText,
  ShieldCheck,
  Book,
  LogOut,
  Trash2,
  ChevronRight,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// SettingItem component defined outside to avoid re-creation on every render
const SettingItem = ({
  icon: Icon,
  title,
  subtitle,
  onPress,
  showChevron = true,
  isDestructive = false,
}: {
  icon: any;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  showChevron?: boolean;
  isDestructive?: boolean;
}) => (
  <TouchableOpacity
    style={[styles.settingItem, isDestructive && styles.destructiveItem]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={[styles.settingIcon, isDestructive && styles.destructiveIcon]}>
      <Icon
        size={18}
        color={isDestructive ? '#DC2626' : theme.colors.primaryDark}
      />
    </View>
    <View style={styles.settingContent}>
      <AppText
        style={[styles.settingTitle, isDestructive && styles.destructiveText]}
      >
        {title}
      </AppText>
      {subtitle && <AppText style={styles.settingSubtitle}>{subtitle}</AppText>}
    </View>
    {showChevron && (
      <ChevronRight size={16} color={isDestructive ? '#F87171' : '#9CA3AF'} />
    )}
  </TouchableOpacity>
);

export const SettingsScreen = () => {
  const navigation = useNavigation<any>();
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [smsNotifications, setSmsNotifications] = useState(false);

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          try {
            const { authApi } = await import('../utils/api');
            await authApi.logout();
          } catch (error) {
            console.error('Logout error:', error);
            // Continue with logout even if API call fails
          } finally {
            // Auth data is cleared by authApi.logout()
            // AppNavigator will automatically detect the logout within 3 seconds
            // and switch from MainNavigator to AuthNavigator
            // No manual navigation needed
          }
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account?',
      'This action cannot be undone. All your data, including profile, projects, and messages will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Delete My Account',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            // All auth data is cleared
            // AppNavigator will automatically detect the logout within 3 seconds
            // and switch from MainNavigator to AuthNavigator
            // No manual navigation needed
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color={theme.colors.primaryDark} />
        </TouchableOpacity>
        <AppText style={styles.headerTitle}>Settings</AppText>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Account Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionLabel}>ACCOUNT</AppText>
          </View>
          <SettingItem
            icon={User}
            title="Edit Profile"
            subtitle="Update your personal information"
            onPress={() => navigation.navigate('ProfileCreation')}
          />
          <SettingItem
            icon={Lock}
            title="Change Password"
            subtitle="Update your password"
            onPress={() => navigation.navigate('ChangePassword')}
          />
          <SettingItem
            icon={Phone}
            title="Phone Number"
            subtitle="+91 98765 43210"
            onPress={() => navigation.navigate('EditPhone')}
          />
          <SettingItem
            icon={Mail}
            title="Email Address"
            subtitle="rajesh.kumar@email.com"
            onPress={() => navigation.navigate('EditEmail')}
          />
          <SettingItem
            icon={Globe}
            title="Linked Accounts"
            subtitle="Google account connected"
            onPress={() => navigation.navigate('LinkedAccounts')}
          />
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionLabel}>PREFERENCES</AppText>
          </View>
          <View style={styles.notificationSection}>
            <View style={styles.notificationHeader}>
              <View style={styles.settingIcon}>
                <Bell size={18} color={theme.colors.primaryDark} />
              </View>
              <AppText style={styles.settingTitle}>Notifications</AppText>
            </View>
            <View style={styles.notificationOptions}>
              <View style={styles.notificationOption}>
                <View>
                  <AppText style={styles.notificationOptionTitle}>
                    Push Notifications
                  </AppText>
                  <AppText style={styles.notificationOptionSubtitle}>
                    Receive push notifications
                  </AppText>
                </View>
                <Switch
                  value={pushNotifications}
                  onValueChange={setPushNotifications}
                  trackColor={{
                    false: '#D1D5DB',
                    true: theme.colors.secondary,
                  }}
                  thumbColor="#FFFFFF"
                />
              </View>
              <View style={styles.notificationOption}>
                <View>
                  <AppText style={styles.notificationOptionTitle}>
                    Email Notifications
                  </AppText>
                  <AppText style={styles.notificationOptionSubtitle}>
                    Receive email updates
                  </AppText>
                </View>
                <Switch
                  value={emailNotifications}
                  onValueChange={setEmailNotifications}
                  trackColor={{
                    false: '#D1D5DB',
                    true: theme.colors.secondary,
                  }}
                  thumbColor="#FFFFFF"
                />
              </View>
              <View style={styles.notificationOption}>
                <View>
                  <AppText style={styles.notificationOptionTitle}>
                    SMS Notifications
                  </AppText>
                  <AppText style={styles.notificationOptionSubtitle}>
                    Receive text messages
                  </AppText>
                </View>
                <Switch
                  value={smsNotifications}
                  onValueChange={setSmsNotifications}
                  trackColor={{
                    false: '#D1D5DB',
                    true: theme.colors.secondary,
                  }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>
          </View>
          <SettingItem
            icon={Shield}
            title="Privacy Settings"
            subtitle="Control your privacy options"
            onPress={() => navigation.navigate('PrivacySettings')}
          />
          <SettingItem
            icon={Globe}
            title="Language"
            subtitle="English (US)"
            onPress={() => navigation.navigate('Language')}
          />
          <SettingItem
            icon={MapPin}
            title="Location Preferences"
            subtitle="Bangalore, Karnataka"
            onPress={() => navigation.navigate('LocationPreferences')}
          />
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionLabel}>SUPPORT</AppText>
          </View>
          <SettingItem
            icon={HelpCircle}
            title="Help Center"
            subtitle="Browse help articles"
            onPress={() => navigation.navigate('HelpCenter')}
          />
          <SettingItem
            icon={Headphones}
            title="Contact Us"
            subtitle="Get in touch with support"
            onPress={() => navigation.navigate('ContactUs')}
          />
          <SettingItem
            icon={Flag}
            title="Report a Problem"
            subtitle="Let us know about issues"
            onPress={() => navigation.navigate('ReportProblem')}
          />
          <SettingItem
            icon={MessageCircle}
            title="FAQs"
            subtitle="Frequently asked questions"
            onPress={() => navigation.navigate('FAQs')}
          />
        </View>

        {/* Legal Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionLabel}>LEGAL</AppText>
          </View>
          <SettingItem
            icon={FileText}
            title="Terms of Service"
            onPress={() => navigation.navigate('TermsOfService')}
          />
          <SettingItem
            icon={ShieldCheck}
            title="Privacy Policy"
            onPress={() => navigation.navigate('PrivacyPolicy')}
          />
          <SettingItem
            icon={Book}
            title="Content Guidelines"
            onPress={() => navigation.navigate('ContentGuidelines')}
          />
        </View>

        {/* Account Actions Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionLabel}>ACCOUNT ACTIONS</AppText>
          </View>
          <SettingItem
            icon={LogOut}
            title="Log Out"
            onPress={handleLogout}
            isDestructive={true}
          />
          <SettingItem
            icon={Trash2}
            title="Delete Account"
            subtitle="Permanently delete your account"
            onPress={handleDeleteAccount}
            isDestructive={true}
          />
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <View style={styles.appInfoHeader}>
            <Image
              source={{
                uri: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/b546c75f8d-a07ff6401f300531fee2.png',
              }}
              style={styles.appLogo}
            />
            <AppText style={styles.appName}>Asael</AppText>
          </View>
          <AppText style={styles.appVersion}>Version 1.0.0</AppText>
          <AppText style={styles.appCopyright}>
            © 2024 Asael. All rights reserved.
          </AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: theme.colors.panel,
    ...theme.shadows.sm,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  headerSpacer: {
    width: 24,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: theme.colors.panel,
    marginTop: 8,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  destructiveItem: {
    backgroundColor: 'transparent',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    ...theme.shadows.sm,
  },
  destructiveIcon: {
    backgroundColor: '#FEE2E2',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary,
    marginBottom: 2,
  },
  destructiveText: {
    color: '#DC2626',
  },
  settingSubtitle: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  notificationSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  notificationOptions: {
    marginLeft: 52,
    gap: 12,
  },
  notificationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notificationOptionTitle: {
    fontSize: 14,
    color: theme.colors.primary,
    marginBottom: 2,
  },
  notificationOptionSubtitle: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  appInfo: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingBottom: 100,
  },
  appInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  appLogo: {
    width: 32,
    height: 32,
  },
  appName: {
    fontSize: 18,
    fontFamily: 'PinyonScript-Regular',
    color: theme.colors.primaryDark,
  },
  appVersion: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  appCopyright: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
});

export default SettingsScreen;
