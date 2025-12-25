/**
 * Profile Creation Screen
 * Premium UI matching design exactly with progress tracking and sectioned layout
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { MediaPicker } from '../components/MediaPicker';
import {
  ArrowLeft,
  Camera,
  UserCircle,
  Briefcase,
  Images,
  MapPin,
  Calendar,
  Shield,
  Lightbulb,
  ChevronRight,
  ChevronDown,
  X,
  CheckCircle,
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

// Design colors matching HTML
const colors = {
  primary: '#0070C0',
  primaryDark: '#00008B',
  secondary: '#006FFD',
  background: '#EAF2FF',
  panel: '#FFFFFF',
  textPrimary: '#0070C0',
  textSecondary: '#475569',
  border: '#E5E7EB',
  error: '#DC2626',
  success: '#10B981',
  info: '#0EA5E9',
  infoBg: 'rgba(14, 165, 233, 0.1)',
};

const jobTypes = ['Part-time', 'Full-time', 'Schedule Based', 'Other'];

export const ProfileCreationScreen = () => {
  const navigation = useNavigation<any>();
  const [userName, setUserName] = useState('');
  const [dob, setDob] = useState('');
  const [mobile, setMobile] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [location, setLocation] = useState('');
  const [pincode, setPincode] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    'Carpenter',
    'Interior Designer',
  ]);
  const [jobType, setJobType] = useState('Part-time');
  const [bio, setBio] = useState('');
  const [_profileImage, _setProfileImage] = useState<string | null>(null);
  const [_images, setImages] = useState<any[]>([]);
  const [_videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleCategoryRemove = (category: string) => {
    setSelectedCategories(selectedCategories.filter(c => c !== category));
  };

  const handleSave = async () => {
    if (!userName.trim()) {
      Alert.alert('Error', 'Full Name is required');
      return;
    }

    if (!dob) {
      Alert.alert('Error', 'Date of Birth is required');
      return;
    }

    if (!mobile.trim()) {
      Alert.alert('Error', 'Mobile Number is required');
      return;
    }

    if (!location.trim()) {
      Alert.alert('Error', 'Location is required');
      return;
    }

    if (!pincode.trim()) {
      Alert.alert('Error', 'Pincode is required');
      return;
    }

    if (selectedCategories.length === 0) {
      Alert.alert('Error', 'Please select at least one category');
      return;
    }

    setLoading(true);

    setTimeout(async () => {
      try {
        await AsyncStorage.setItem('userName', userName);
        await AsyncStorage.setItem('dob', dob);
        await AsyncStorage.setItem('mobile', `${countryCode}${mobile}`);
        await AsyncStorage.setItem('location', location);
        await AsyncStorage.setItem('pincode', pincode);
        await AsyncStorage.setItem(
          'categories',
          JSON.stringify(selectedCategories),
        );
        await AsyncStorage.setItem('jobType', jobType);
        await AsyncStorage.setItem('bio', bio);
        await AsyncStorage.setItem('isNewUser', 'false');

        setLoading(false);
        Alert.alert('Success', 'Profile created successfully!', [
          {
            text: 'OK',
            onPress: () => navigation.navigate('MainTabs', { screen: 'Home' }),
          },
        ]);
      } catch {
        setLoading(false);
        Alert.alert('Error', 'Failed to save profile. Please try again.');
      }
    }, 1000);
  };

  const handleSaveDraft = async () => {
    try {
      await AsyncStorage.setItem(
        'profileDraft',
        JSON.stringify({
          userName,
          dob,
          mobile,
          location,
          pincode,
          selectedCategories,
          jobType,
          bio,
        }),
      );
      Alert.alert('Success', 'Draft saved successfully!');
    } catch {
      Alert.alert('Error', 'Failed to save draft');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header with Progress */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.headerButton}
          >
            <ArrowLeft size={24} color={colors.primaryDark} />
          </TouchableOpacity>
          <AppText style={styles.headerTitle}>Create Profile</AppText>
          <TouchableOpacity
            onPress={handleSaveDraft}
            style={styles.headerButton}
          >
            <AppText style={styles.saveDraftText}>Save Draft</AppText>
          </TouchableOpacity>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, styles.progressFilled]} />
          <View style={[styles.progressBar, styles.progressFilled]} />
          <View style={[styles.progressBar, styles.progressFilled]} />
          <View style={[styles.progressBar, styles.progressEmpty]} />
        </View>
        <View style={styles.progressInfo}>
          <AppText style={styles.progressText}>Step 3 of 4</AppText>
          <AppText style={styles.progressPercent}>75% Complete</AppText>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Photo Section */}
        <View style={styles.photoSection}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              {_profileImage ? (
                <Image
                  source={{ uri: _profileImage }}
                  style={styles.avatarImage}
                />
              ) : (
                <UserCircle size={56} color="#9CA3AF" />
              )}
            </View>
            <TouchableOpacity style={styles.cameraButton}>
              <Camera size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <AppText style={styles.photoTitle}>Add Profile Photo</AppText>
          <AppText style={styles.photoSubtitle}>
            Help others recognize you
          </AppText>
        </View>

        {/* Personal Information Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <UserCircle size={20} color={colors.primaryDark} />
            <AppText style={styles.cardTitle}>Personal Information</AppText>
          </View>

          <View style={styles.cardContent}>
            {/* Full Name */}
            <View style={styles.inputGroup}>
              <AppText style={styles.inputLabel}>
                Full Name <AppText style={styles.required}>*</AppText>
              </AppText>
              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor={colors.textSecondary}
                value={userName}
                onChangeText={setUserName}
                maxLength={50}
              />
              <AppText style={styles.inputHint}>Maximum 50 characters</AppText>
            </View>

            {/* Date of Birth */}
            <View style={styles.inputGroup}>
              <AppText style={styles.inputLabel}>
                Date of Birth <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.inputWithIcon}>
                <TextInput
                  style={[styles.input, styles.inputFlat]}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textSecondary}
                  value={dob}
                  onChangeText={setDob}
                  maxLength={10}
                />
                <Calendar size={20} color="#9CA3AF" style={styles.inputIcon} />
              </View>
              <AppText style={styles.inputHint}>
                You must be 18 years or older
              </AppText>
            </View>

            {/* Mobile Number */}
            <View style={styles.inputGroup}>
              <AppText style={styles.inputLabel}>
                Mobile Number <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.phoneRow}>
                <View style={styles.countryCodeContainer}>
                  <TextInput
                    style={styles.countryCodeInput}
                    value={countryCode}
                    onChangeText={setCountryCode}
                  />
                  <ChevronDown
                    size={16}
                    color={colors.textSecondary}
                    style={styles.chevronIcon}
                  />
                </View>
                <TextInput
                  style={[styles.input, styles.phoneInput]}
                  placeholder="Enter mobile number"
                  placeholderTextColor={colors.textSecondary}
                  value={mobile}
                  onChangeText={setMobile}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
              </View>
            </View>

            {/* Location */}
            <View style={styles.inputGroup}>
              <AppText style={styles.inputLabel}>
                Location <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.inputWithIcon}>
                <MapPin
                  size={20}
                  color={colors.primaryDark}
                  style={styles.inputIconLeft}
                />
                <TextInput
                  style={[styles.input, styles.inputWithLeftIcon]}
                  placeholder="Search your city or district"
                  placeholderTextColor={colors.textSecondary}
                  value={location}
                  onChangeText={setLocation}
                />
              </View>
              <TouchableOpacity style={styles.locationButton}>
                <MapPin size={14} color={colors.primary} />
                <AppText style={styles.locationButtonText}>
                  Use Current Location
                </AppText>
              </TouchableOpacity>
            </View>

            {/* Pincode */}
            <View style={styles.inputGroup}>
              <AppText style={styles.inputLabel}>
                Pincode <AppText style={styles.required}>*</AppText>
              </AppText>
              <TextInput
                style={styles.input}
                placeholder="Enter 6-digit pincode"
                placeholderTextColor={colors.textSecondary}
                value={pincode}
                onChangeText={setPincode}
                keyboardType="number-pad"
                maxLength={6}
              />
              <AppText style={styles.inputHint}>
                Helps in precise location filtering
              </AppText>
            </View>
          </View>
        </View>

        {/* Professional Information Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Briefcase size={20} color={colors.primaryDark} />
            <AppText style={styles.cardTitle}>Professional Information</AppText>
          </View>

          <View style={styles.cardContent}>
            {/* Category */}
            <View style={styles.inputGroup}>
              <AppText style={styles.inputLabel}>
                Category <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.inputWithIcon}>
                <TextInput
                  style={[styles.input, styles.inputFlat]}
                  placeholder="Select your main category"
                  placeholderTextColor={colors.textSecondary}
                  editable={false}
                />
                <ChevronDown
                  size={20}
                  color="#9CA3AF"
                  style={styles.inputIcon}
                />
              </View>
              <AppText style={styles.inputHint}>
                You can select up to 3 categories
              </AppText>
            </View>

            {/* Selected Categories */}
            {selectedCategories.length > 0 && (
              <View style={styles.selectedCategories}>
                {selectedCategories.map((category, index) => (
                  <View key={index} style={styles.categoryChip}>
                    <AppText style={styles.categoryChipText}>
                      {category}
                    </AppText>
                    <TouchableOpacity
                      onPress={() => handleCategoryRemove(category)}
                    >
                      <X size={14} color={colors.primaryDark} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {/* Job Type */}
            <View style={styles.inputGroup}>
              <AppText style={styles.inputLabel}>
                Job Type <AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.jobTypeGrid}>
                {jobTypes.map((type, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.jobTypeButton,
                      jobType === type && styles.jobTypeButtonSelected,
                    ]}
                    onPress={() => setJobType(type)}
                  >
                    {jobType === type && (
                      <CheckCircle
                        size={16}
                        color="#FFFFFF"
                        style={styles.jobTypeIcon}
                      />
                    )}
                    <AppText
                      style={[
                        styles.jobTypeText,
                        jobType === type && styles.jobTypeTextSelected,
                      ]}
                    >
                      {type}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Bio */}
            <View style={styles.inputGroup}>
              <AppText style={styles.inputLabel}>Bio / About You</AppText>
              <TextInput
                style={styles.textArea}
                placeholder="Describe your skills, experience, and what makes you unique..."
                placeholderTextColor={colors.textSecondary}
                value={bio}
                onChangeText={setBio}
                multiline
                maxLength={250}
                numberOfLines={4}
              />
              <View style={styles.bioFooter}>
                <AppText style={styles.inputHint}>
                  Help clients understand your expertise
                </AppText>
                <AppText style={styles.inputHint}>{bio.length}/250</AppText>
              </View>
            </View>
          </View>
        </View>

        {/* Media Upload Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Images size={20} color={colors.primaryDark} />
            <AppText style={styles.cardTitle}>Portfolio & Work Samples</AppText>
          </View>
          <AppText style={styles.cardSubtitle}>
            Showcase your best work to attract more clients
          </AppText>

          <View style={styles.cardContent}>
            <MediaPicker
              maxImages={10}
              maxVideos={5}
              onMediaChange={files => {
                const imgs = files.filter(f => f.type === 'image');
                const vids = files.filter(f => f.type === 'video');
                setImages(imgs);
                setVideos(vids);
              }}
            />

            {/* Pro Tip */}
            <View style={styles.proTip}>
              <Lightbulb size={20} color={colors.secondary} />
              <View style={styles.proTipContent}>
                <AppText style={styles.proTipTitle}>Pro Tip</AppText>
                <AppText style={styles.proTipText}>
                  Upload high-quality images and videos of your completed
                  projects. Profiles with portfolios get 5x more inquiries!
                </AppText>
              </View>
            </View>
          </View>
        </View>

        {/* Verification Notice */}
        <View style={styles.verificationCard}>
          <Shield size={24} color={colors.info} />
          <View style={styles.verificationContent}>
            <AppText style={styles.verificationTitle}>
              Profile Verification
            </AppText>
            <AppText style={styles.verificationText}>
              After submission, our team will verify your profile within 24-48
              hours. You'll receive a notification once approved.
            </AppText>
            <View style={styles.verificationCheck}>
              <CheckCircle size={12} color={colors.secondary} />
              <AppText style={styles.verificationCheckText}>
                Identity verification required
              </AppText>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleSave}
            disabled={loading}
          >
            <AppText style={styles.primaryButtonText}>
              Continue to Next Step
            </AppText>
            <ChevronRight size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.outlineButton}
            onPress={handleSaveDraft}
          >
            <AppText style={styles.outlineButtonText}>Save as Draft</AppText>
          </TouchableOpacity>
        </View>

        {/* Bottom spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.panel,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerButton: {
    width: 80,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
  },
  saveDraftText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
    textAlign: 'right',
  },
  progressContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  progressBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
  },
  progressFilled: {
    backgroundColor: colors.secondary,
  },
  progressEmpty: {
    backgroundColor: '#D1D5DB',
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  photoSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: colors.panel,
    borderWidth: 4,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 56,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.secondary,
    borderWidth: 4,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  photoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  photoSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.panel,
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
    marginLeft: 8,
  },
  cardSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  cardContent: {
    paddingHorizontal: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 8,
  },
  required: {
    color: colors.error,
  },
  input: {
    height: 48,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.primary,
  },
  inputFlat: {
    paddingRight: 40,
  },
  inputWithIcon: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    right: 16,
    top: 14,
  },
  inputIconLeft: {
    position: 'absolute',
    left: 16,
    top: 14,
    zIndex: 1,
  },
  inputWithLeftIcon: {
    paddingLeft: 48,
  },
  inputHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 8,
  },
  countryCodeContainer: {
    width: 96,
    height: 48,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    justifyContent: 'center',
    position: 'relative',
  },
  countryCodeInput: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
  },
  chevronIcon: {
    position: 'absolute',
    right: 12,
  },
  phoneInput: {
    flex: 1,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  locationButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  selectedCategories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  jobTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  jobTypeButton: {
    flex: 1,
    minWidth: (width - 64) / 2 - 6,
    height: 48,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  jobTypeButtonSelected: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  jobTypeIcon: {
    marginRight: -4,
  },
  jobTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  jobTypeTextSelected: {
    color: '#FFFFFF',
  },
  textArea: {
    height: 96,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    fontSize: 16,
    color: colors.primary,
    textAlignVertical: 'top',
  },
  bioFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  proTip: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.background,
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  proTipContent: {
    flex: 1,
  },
  proTipTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  proTipText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  verificationCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.infoBg,
    borderWidth: 1,
    borderColor: 'rgba(14, 165, 233, 0.3)',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  verificationContent: {
    flex: 1,
  },
  verificationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  verificationText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  verificationCheck: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  verificationCheckText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  actions: {
    paddingHorizontal: 16,
    gap: 12,
  },
  primaryButton: {
    height: 48,
    backgroundColor: colors.secondary,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  outlineButton: {
    height: 48,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.secondary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.secondary,
  },
  bottomSpacing: {
    height: 24,
  },
});

export default ProfileCreationScreen;
