/**
 * Talent showcase screen (Post Your Talent)
 * Modern form for creating talent posts with enhanced media uploader
 */

import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, X, Camera, Image as ImageIcon, MapPin, CheckCircle } from 'lucide-react-native';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { MediaPicker, MediaFile } from '../components/MediaPicker';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { useMediaUpload } from '../hooks/useMediaUpload';

const categories = [
  'Carpentry & Woodwork',
  'Electrical Services',
  'Plumbing',
  'Painting & Decoration',
  'Interior Design',
  'Gardening & Landscaping',
  'Culinary Arts',
  'Art & Craft',
  'Photography',
  'Other',
];

const availabilityTypes = [
  { value: 'full-time', label: 'Full-time', description: 'Available for long-term projects' },
  { value: 'part-time', label: 'Part-time', description: 'Available for smaller projects' },
  { value: 'schedule', label: 'By Schedule', description: 'Available on specific days/times' },
];

export const TalentShowcaseScreen = () => {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const [category, setCategory] = useState('');
  const [availability, setAvailability] = useState('');
  const [availabilityType, setAvailabilityType] = useState('part-time');
  const [isAvailable, setIsAvailable] = useState(true);
  const [description, setDescription] = useState('');
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);

  const { uploadMedia, isUploading, overallProgress, uploadError } = useMediaUpload();

  const bgColor = isDark ? '#000000' : theme.colors.background;
  const panelColor = isDark ? '#1C1C1E' : theme.colors.panel;
  const textColor = isDark ? '#FFFFFF' : theme.colors.primary;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.text.secondary;
  const borderColor = isDark ? '#38383A' : '#D1D5DB';

  const handleMediaChange = (files: MediaFile[]) => {
    setMediaFiles(files);
  };

  const handlePost = async () => {
    // Validation
    if (!category) {
      Alert.alert('Error', 'Please select a category');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return;
    }

    if (mediaFiles.length === 0) {
      Alert.alert('Error', 'Please add at least one image or video');
      return;
    }

    setLoading(true);

    try {
      // Upload media files
      const uploadedFiles = await uploadMedia(mediaFiles);

      // Prepare media metadata for API
      const mediaMetadata = uploadedFiles.map((file) => ({
        fileId: file.id,
        url: file.uri,
        thumbUrl: file.thumbnailUri || file.uri,
        type: file.type,
        isCover: file.isCover || false,
      }));

      // Create post via API
      const { postsApi } = await import('../utils/api');
      await postsApi.createPost({
        category,
        availability: availabilityType,
        description,
        media: mediaMetadata.map((m) => ({
          id: m.fileId,
          url: m.url,
          thumbnailUrl: m.thumbUrl,
          type: m.type,
        })),
      });

      Alert.alert('Success', 'Your talent post has been created!', [
        {
          text: 'OK',
          onPress: () => {
            // Reset form
            setCategory('');
            setAvailability('');
            setDescription('');
            setMediaFiles([]);
            // Navigate to home to see the new post
            navigation.navigate('Home');
          },
        },
      ]);
    } catch (error) {
      Alert.alert(
        'Upload Error',
        error instanceof Error ? error.message : 'Failed to upload media. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const canPost = category && description.trim() && mediaFiles.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: panelColor }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <X size={24} color={textColor} />
        </TouchableOpacity>
        <AppText style={[styles.headerTitle, { color: textColor }]}>New Post</AppText>
        <TouchableOpacity
          onPress={handlePost}
          disabled={!canPost || loading || isUploading}
          style={[
            styles.postButtonHeader,
            { backgroundColor: canPost ? theme.colors.secondary : '#D1D5DB' },
          ]}
        >
          <AppText style={[styles.postButtonText, { color: canPost ? '#FFFFFF' : '#9CA3AF' }]}>
            Post
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Upload Progress Overlay */}
      {isUploading && (
        <View style={styles.uploadOverlay}>
          <View style={[styles.uploadModal, { backgroundColor: panelColor }]}>
            <View style={styles.uploadIconContainer}>
              <Camera size={48} color={theme.colors.primary} />
            </View>
            <AppText style={[styles.uploadTitle, { color: textColor }]}>Uploading Post</AppText>
            <AppText style={[styles.uploadSubtitle, { color: textSecondaryColor }]}>
              Please wait while we upload your content...
            </AppText>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBar, { width: `${overallProgress}%` }]} />
            </View>
            <AppText style={[styles.progressText, { color: textSecondaryColor }]}>
              {Math.round(overallProgress)}%
            </AppText>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Media Upload Section */}
        <View style={[styles.section, { backgroundColor: panelColor }]}>
          <AppText style={[styles.sectionTitle, { color: textColor }]}>Media</AppText>
          
          {mediaFiles.length === 0 ? (
            <View style={[styles.uploadEmpty, { borderColor }]}>
              <View style={styles.uploadIconCircle}>
                <Camera size={32} color={theme.colors.primaryDark} />
              </View>
              <AppText style={[styles.uploadEmptyTitle, { color: textColor }]}>
                Add Photos or Videos
              </AppText>
              <AppText style={[styles.uploadEmptySubtitle, { color: textSecondaryColor }]}>
                Showcase your best work to attract clients
              </AppText>
              <View style={styles.uploadButtons}>
                <AppButton
                  title="Take Photo"
                  variant="primary"
                  onPress={() => {}}
                  style={styles.uploadButton}
                />
                <TouchableOpacity style={[styles.galleryButton, { borderColor }]}>
                  <ImageIcon size={18} color={textColor} />
                  <AppText style={[styles.galleryButtonText, { color: textColor }]}>
                    Choose from Gallery
                  </AppText>
                </TouchableOpacity>
              </View>
              <AppText style={[styles.uploadHint, { color: textSecondaryColor }]}>
                Images: Max 10MB | Videos: Max 500MB, 10 min
              </AppText>
            </View>
          ) : (
            <View>
              <MediaPicker
                maxImages={10}
                maxVideos={5}
                onMediaChange={handleMediaChange}
                disabled={loading || isUploading}
              />
              <TouchableOpacity style={[styles.addMoreButton, { borderColor }]}>
                <AppText style={[styles.addMoreText, { color: textColor }]}>Add More Media</AppText>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Caption Input */}
        <View style={[styles.section, { backgroundColor: panelColor }]}>
          <View style={styles.sectionHeader}>
            <AppText style={[styles.sectionTitle, { color: textColor }]}>Caption</AppText>
            <AppText style={[styles.charCount, { color: textSecondaryColor }]}>
              {description.length}/500
            </AppText>
          </View>
          <View style={[styles.captionInput, { backgroundColor: bgColor, borderColor }]}>
            <TextInput
              placeholder="Describe your work... What makes it special? What techniques did you use?"
              placeholderTextColor={textSecondaryColor}
              value={description}
              onChangeText={setDescription}
              style={[styles.captionText, { color: textColor }]}
              multiline
              maxLength={500}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Category Selector */}
        <View style={[styles.section, { backgroundColor: panelColor }]}>
          <AppText style={[styles.sectionTitle, { color: textColor }]}>Category</AppText>
          <View style={styles.chipContainer}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.chip,
                  { borderColor },
                  category === cat && {
                    backgroundColor: theme.colors.primary,
                    borderColor: theme.colors.primary,
                  },
                ]}
                activeOpacity={0.7}
              >
                {category === cat && (
                  <CheckCircle size={14} color="#FFFFFF" style={styles.chipCheck} />
                )}
                <AppText
                  style={[
                    styles.chipText,
                    { color: category === cat ? '#FFFFFF' : textColor },
                  ]}
                >
                  {cat}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Availability Section */}
        <View style={[styles.section, { backgroundColor: panelColor }]}>
          <View style={styles.availabilityHeader}>
            <View style={styles.availabilityHeaderLeft}>
              <AppText style={[styles.sectionTitle, { color: textColor }]}>Availability Status</AppText>
              <AppText style={[styles.sectionSubtitle, { color: textSecondaryColor }]}>
                Let clients know if you're available for work
              </AppText>
            </View>
            <TouchableOpacity
              onPress={() => setIsAvailable(!isAvailable)}
              style={[
                styles.toggle,
                { backgroundColor: isAvailable ? theme.colors.secondary : '#D1D5DB' },
              ]}
            >
              <View
                style={[
                  styles.toggleThumb,
                  { transform: [{ translateX: isAvailable ? 20 : 0 }] },
                ]}
              />
            </TouchableOpacity>
          </View>

          {isAvailable && (
            <View style={styles.availabilityOptions}>
              {availabilityTypes.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  onPress={() => setAvailabilityType(type.value)}
                  style={[
                    styles.availabilityOption,
                    { borderColor },
                    availabilityType === type.value && {
                      borderColor: theme.colors.secondary,
                      backgroundColor: `${theme.colors.secondary}10`,
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <View style={styles.radioContainer}>
                    <View
                      style={[
                        styles.radio,
                        { borderColor: availabilityType === type.value ? theme.colors.secondary : borderColor },
                        availabilityType === type.value && { backgroundColor: theme.colors.secondary },
                      ]}
                    >
                      {availabilityType === type.value && (
                        <View style={styles.radioInner} />
                      )}
                    </View>
                  </View>
                  <View style={styles.availabilityContent}>
                    <AppText style={[styles.availabilityLabel, { color: textColor }]}>
                      {type.label}
                    </AppText>
                    <AppText style={[styles.availabilityDescription, { color: textSecondaryColor }]}>
                      {type.description}
                    </AppText>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Location Section */}
        <View style={[styles.section, { backgroundColor: panelColor }]}>
          <AppText style={[styles.sectionTitle, { color: textColor }]}>Location</AppText>
          <TouchableOpacity style={[styles.locationButton, { backgroundColor: bgColor, borderColor }]}>
            <MapPin size={18} color={textColor} />
            <AppText style={[styles.locationText, { color: textColor }]}>
              Add location tag (optional)
            </AppText>
          </TouchableOpacity>
        </View>

        {/* Post Button */}
        <AppButton
          title={isUploading ? `Uploading... ${Math.round(overallProgress)}%` : 'Post Talent'}
          variant="primary"
          onPress={handlePost}
          loading={loading || isUploading}
          disabled={!canPost || loading || isUploading}
          style={styles.postButton}
        />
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
    paddingVertical: 12,
    ...theme.shadows.sm,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  postButtonHeader: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  postButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  uploadOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadModal: {
    width: 320,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    ...theme.shadows.lg,
  },
  uploadIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  uploadTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  uploadSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  progressBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: theme.colors.background,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: theme.colors.secondary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...theme.shadows.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
  },
  uploadEmpty: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  uploadIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    ...theme.shadows.sm,
  },
  uploadEmptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  uploadEmptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  uploadButtons: {
    width: '100%',
    gap: 12,
    marginBottom: 16,
  },
  uploadButton: {
    width: '100%',
  },
  galleryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  galleryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  uploadHint: {
    fontSize: 12,
    textAlign: 'center',
  },
  addMoreButton: {
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  addMoreText: {
    fontSize: 14,
    fontWeight: '600',
  },
  captionInput: {
    minHeight: 120,
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
  },
  captionText: {
    fontSize: 14,
    flex: 1,
  },
  charCount: {
    fontSize: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipCheck: {
    marginRight: 6,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  availabilityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  availabilityHeaderLeft: {
    flex: 1,
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    padding: 2,
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    ...theme.shadows.sm,
  },
  availabilityOptions: {
    gap: 12,
  },
  availabilityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  radioContainer: {
    marginRight: 12,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  availabilityContent: {
    flex: 1,
  },
  availabilityLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  availabilityDescription: {
    fontSize: 12,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    marginTop: 8,
  },
  locationText: {
    fontSize: 14,
  },
  postButton: {
    marginTop: 8,
  },
});
