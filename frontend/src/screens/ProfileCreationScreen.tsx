/**
 * Profile creation screen
 * Handles profile setup with DOB validation (>=16) and media limits (10 images, 5 videos)
 */

import React, { useState } from 'react';
import {
  View,
  SafeAreaView,
  StyleSheet,
  ScrollView,
  Alert,
  TextInput,
  TouchableOpacity,
  Platform,
} from 'react-native';
// TODO: Install @react-native-community/datetimepicker: npm install @react-native-community/datetimepicker
// For now using a fallback TextInput with date picker modal
// import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { MediaPicker } from '../components/MediaPicker';
import { theme } from '../theme/theme';
import { validateDOB, validateEmail, validatePhone, validateMediaLimits } from '../utils/validation';
import AsyncStorage from '@react-native-async-storage/async-storage';

const categories = [
  'Acting',
  'Dancing',
  'Singing',
  'Modeling',
  'Comedy',
  'Music',
  'Sports',
  'Other',
];

const jobTypes = ['Part-time', 'Full-time', 'Schedule Based', 'Other'];

export const ProfileCreationScreen = () => {
  const navigation = useNavigation<any>();
  const [userName, setUserName] = useState('');
  const [dob, setDob] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');
  const [jobType, setJobType] = useState('');
  const [images, setImages] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleCategoryToggle = (category: string) => {
    if (selectedCategories.includes(category)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== category));
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const handleSave = async () => {
    // Validate required fields
    if (!userName.trim()) {
      Alert.alert('Error', 'User Name is required');
      return;
    }

    if (!dob) {
      Alert.alert('Error', 'Date of Birth is required');
      return;
    }

    const dobValidation = validateDOB(dob);
    if (!dobValidation.isValid) {
      Alert.alert('Error', dobValidation.error || 'Invalid date of birth');
      return;
    }

    if (selectedCategories.length === 0) {
      Alert.alert('Error', 'Please select at least one category');
      return;
    }

    if (!location.trim()) {
      Alert.alert('Error', 'Location is required');
      return;
    }

    if (!contact.trim()) {
      Alert.alert('Error', 'Contact information is required');
      return;
    }

    // Validate contact format
    const isEmail = validateEmail(contact);
    const isPhone = validatePhone(contact);
    if (!isEmail && !isPhone) {
      Alert.alert('Error', 'Please enter a valid email or phone number');
      return;
    }

    if (!jobType) {
      Alert.alert('Error', 'Please select a job type');
      return;
    }

    // Validate media limits
    const mediaValidation = validateMediaLimits(images.length, videos.length);
    if (!mediaValidation.isValid) {
      Alert.alert('Error', mediaValidation.error);
      return;
    }

    setLoading(true);

    // TODO: Replace with actual API call to save profile
    setTimeout(async () => {
      try {
        // Save profile data to AsyncStorage
        await AsyncStorage.setItem('userName', userName);
        await AsyncStorage.setItem('dob', dob.toISOString());
        await AsyncStorage.setItem('categories', JSON.stringify(selectedCategories));
        await AsyncStorage.setItem('location', location);
        await AsyncStorage.setItem('contact', contact);
        await AsyncStorage.setItem('jobType', jobType);
        await AsyncStorage.setItem('isNewUser', 'false');

        setLoading(false);
        Alert.alert('Success', 'Profile created successfully!', [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('MainTabs', { screen: 'Home' });
            },
          },
        ]);
      } catch (error) {
        setLoading(false);
        Alert.alert('Error', 'Failed to save profile. Please try again.');
      }
    }, 1000);
  };

  const handleSkip = () => {
    Alert.alert(
      'Skip Profile Creation',
      'You can complete your profile later from the Profile screen.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          onPress: () => {
            AsyncStorage.setItem('isNewUser', 'false');
            navigation.navigate('MainTabs', { screen: 'Home' });
          },
        },
      ]
    );
  };

  const handleDetectLocation = () => {
    // TODO: Implement geolocation API
    Alert.alert('Location', 'Location detection will be implemented with geolocation API');
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <AppText variant="h2">Create Your Profile</AppText>
        <TouchableOpacity onPress={handleSkip}>
          <AppText variant="bodySmall" color={theme.colors.primary}>
            Skip
          </AppText>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          {/* User Name */}
          <View style={styles.field}>
            <AppText variant="body" style={styles.label}>
              User Name <AppText color={theme.colors.error}>*</AppText>
            </AppText>
            <View style={[styles.input, styles.inputContainer]}>
              <TextInput
                placeholder="Enter your name"
                value={userName}
                onChangeText={setUserName}
                style={styles.textInput}
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>
          </View>

          {/* Date of Birth */}
          <View style={styles.field}>
            <AppText variant="body" style={styles.label}>
              Date of Birth <AppText color={theme.colors.error}>*</AppText>
            </AppText>
            <TouchableOpacity
              onPress={() => setShowDatePicker(true)}
              style={[styles.input, styles.inputContainer]}
            >
              <AppText variant="body" color={dob ? theme.colors.text : theme.colors.textSecondary}>
                {dob ? formatDate(dob) : 'Select your date of birth'}
              </AppText>
            </TouchableOpacity>
            {/* TODO: Uncomment when @react-native-community/datetimepicker is installed
            {showDatePicker && (
              <DateTimePicker
                value={dob || new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                maximumDate={new Date()}
                onChange={(event, selectedDate) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (selectedDate) {
                    setDob(selectedDate);
                  }
                }}
              />
            )}
            */}
            {/* TODO: Install @react-native-community/datetimepicker for better date picker
              npm install @react-native-community/datetimepicker
              Then uncomment the DateTimePicker code below and remove this fallback
            */}
            {showDatePicker && (
              <View style={styles.datePickerFallback}>
                <AppText variant="bodySmall" color={theme.colors.textSecondary} style={styles.datePickerHint}>
                  Enter date as YYYY-MM-DD (e.g., 2000-01-15)
                </AppText>
                <View style={[styles.dateInput, styles.dateInputContainer]}>
                  <TextInput
                    placeholder="YYYY-MM-DD"
                    value={dob ? dob.toISOString().split('T')[0] : ''}
                    onChangeText={(text) => {
                      if (text.length === 10) {
                        const date = new Date(text);
                        if (!isNaN(date.getTime())) {
                          setDob(date);
                          setShowDatePicker(false);
                        }
                      }
                    }}
                    style={styles.textInput}
                    placeholderTextColor={theme.colors.textSecondary}
                    maxLength={10}
                  />
                </View>
                <View style={styles.datePickerActions}>
                  <AppButton
                    title="Cancel"
                    variant="outline"
                    onPress={() => setShowDatePicker(false)}
                    style={styles.datePickerButton}
                  />
                  <View style={{ marginLeft: theme.spacing.sm }}>
                    <AppButton
                      title="Done"
                      variant="primary"
                      onPress={() => setShowDatePicker(false)}
                      style={styles.datePickerButton}
                    />
                  </View>
                </View>
              </View>
            )}
            {dob && !validateDOB(dob).isValid && (
              <AppText variant="caption" color={theme.colors.error} style={styles.errorText}>
                {validateDOB(dob).error}
              </AppText>
            )}
          </View>

          {/* Categories */}
          <View style={styles.field}>
            <AppText variant="body" style={styles.label}>
              Category <AppText color={theme.colors.error}>*</AppText>
            </AppText>
            <View style={styles.chipContainer}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  onPress={() => handleCategoryToggle(category)}
                  style={[
                    styles.chip,
                    selectedCategories.includes(category) && styles.chipSelected,
                  ]}
                >
                  <AppText
                    variant="bodySmall"
                    color={
                      selectedCategories.includes(category)
                        ? '#FFFFFF'
                        : theme.colors.text
                    }
                  >
                    {category}
                  </AppText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Location */}
          <View style={styles.field}>
            <AppText variant="body" style={styles.label}>
              Location <AppText color={theme.colors.error}>*</AppText>
            </AppText>
            <View style={styles.locationRow}>
              <View style={[styles.input, styles.inputContainer, { flex: 1 }]}>
                <TextInput
                  placeholder="Enter your location"
                  value={location}
                  onChangeText={setLocation}
                  style={styles.textInput}
                  placeholderTextColor={theme.colors.textSecondary}
                />
              </View>
              <View style={{ marginLeft: theme.spacing.sm }}>
                <AppButton
                  title="Detect"
                  variant="outline"
                  onPress={handleDetectLocation}
                  style={styles.detectButton}
                />
              </View>
            </View>
          </View>

          {/* Contact */}
          <View style={styles.field}>
            <AppText variant="body" style={styles.label}>
              Contact (Email/Phone) <AppText color={theme.colors.error}>*</AppText>
            </AppText>
            <View style={[styles.input, styles.inputContainer]}>
              <TextInput
                placeholder="Email or phone number"
                value={contact}
                onChangeText={setContact}
                keyboardType="email-address"
                style={styles.textInput}
                placeholderTextColor={theme.colors.textSecondary}
              />
            </View>
          </View>

          {/* Job Type */}
          <View style={styles.field}>
            <AppText variant="body" style={styles.label}>
              Job Type <AppText color={theme.colors.error}>*</AppText>
            </AppText>
            <View style={styles.chipContainer}>
              {jobTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setJobType(type)}
                  style={[
                    styles.chip,
                    jobType === type && styles.chipSelected,
                  ]}
                >
                  <AppText
                    variant="bodySmall"
                    color={jobType === type ? '#FFFFFF' : theme.colors.text}
                  >
                    {type}
                  </AppText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Media Upload */}
          <View style={styles.field}>
            <AppText variant="body" style={styles.label}>
              Media (Optional)
            </AppText>
            <AppText variant="caption" color={theme.colors.textSecondary} style={styles.hint}>
              Upload up to 10 images and 5 videos
            </AppText>
            <MediaPicker
              maxImages={10}
              maxVideos={5}
              onMediaChange={(files) => {
                // Separate images and videos from the files array
                const imgs = files.filter(f => f.type === 'image');
                const vids = files.filter(f => f.type === 'video');
                setImages(imgs);
                setVideos(vids);
              }}
            />
          </View>

          {/* Save Button */}
          <AppButton
            title="Save Profile"
            variant="primary"
            onPress={handleSave}
            loading={loading}
            style={styles.saveButton}
          />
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
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
  },
  form: {
    width: '100%',
  },
  field: {
    marginBottom: theme.spacing.lg,
  },
  label: {
    marginBottom: theme.spacing.sm,
    fontWeight: '600',
  },
  input: {
    minHeight: 44,
  },
  inputContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.text,
  },
  dateInputContainer: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -theme.spacing.xs,
  },
  chip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    margin: theme.spacing.xs,
  },
  chipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detectButton: {
    paddingHorizontal: theme.spacing.md,
  },
  errorText: {
    marginTop: theme.spacing.xs,
  },
  hint: {
    marginBottom: theme.spacing.sm,
  },
  saveButton: {
    marginTop: theme.spacing.xl,
  },
  datePickerFallback: {
    marginTop: theme.spacing.sm,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
  },
  datePickerHint: {
    marginBottom: theme.spacing.xs,
  },
  dateInput: {
    minHeight: 44,
    marginBottom: theme.spacing.sm,
  },
  datePickerActions: {
    flexDirection: 'row',
    marginTop: theme.spacing.sm,
  },
  datePickerButton: {
    flex: 1,
  },
});

