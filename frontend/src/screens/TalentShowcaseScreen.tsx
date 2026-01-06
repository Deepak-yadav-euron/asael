/**
 * Talent showcase screen (Post Your Talent)
 * Modern form for creating talent posts with enhanced media uploader
 */

import React, { useState, useEffect } from 'react';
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
import { X, MapPin, CheckCircle } from 'lucide-react-native';
import { AppText } from '../components/AppText';
import { AppButton } from '../components/AppButton';
import { MediaPicker, MediaFile } from '../components/MediaPicker';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { useMediaUpload } from '../hooks/useMediaUpload';
import { postsApi, categoriesApi, Category } from '../utils/api';

const availabilityTypes = [
  { value: 'full-time', label: 'Full-time', description: 'Available for long-term projects' },
  { value: 'part-time', label: 'Part-time', description: 'Available for smaller projects' },
  { value: 'schedule', label: 'By Schedule', description: 'Available on specific days/times' },
];

export const TalentShowcaseScreen = () => {
  const navigation = useNavigation<any>();
  const { isDark } = useTheme();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [availabilityType, setAvailabilityType] = useState('part-time');
  const [isAvailable, setIsAvailable] = useState(true);
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);

  const { uploadMedia, isUploading, overallProgress, uploadError } = useMediaUpload();

  const bgColor = isDark ? '#000000' : theme.colors.background;
  const panelColor = isDark ? '#1C1C1E' : theme.colors.panel;
  const textColor = isDark ? '#FFFFFF' : theme.colors.primary;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.text.secondary;
  const borderColor = isDark ? '#38383A' : '#D1D5DB';

  // Fetch categories from backend
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const cats = await categoriesApi.getCategories();
        setCategories(cats);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        // Fallback categories
        setCategories([
          { id: '1', name: 'Carpentry & Woodwork', slug: 'carpentry-woodwork' },
          { id: '2', name: 'Electrical Services', slug: 'electrical-services' },
          { id: '3', name: 'Plumbing', slug: 'plumbing' },
          { id: '4', name: 'Painting & Decoration', slug: 'painting-decoration' },
          { id: '5', name: 'Interior Design', slug: 'interior-design' },
          { id: '6', name: 'Gardening & Landscaping', slug: 'gardening-landscaping' },
          { id: '7', name: 'Culinary Arts', slug: 'culinary-arts' },
          { id: '8', name: 'Art & Craft', slug: 'art-craft' },
          { id: '9', name: 'Photography', slug: 'photography' },
          { id: '10', name: 'Other', slug: 'other' },
        ]);
      }
    };
    fetchCategories();
  }, []);

  const handleMediaChange = (files: MediaFile[]) => {
    setMediaFiles(files);
  };

  const handleCategorySelect = (cat: Category) => {
    setCategory(cat.name);
    setCategoryId(cat.id);
  };

  const handlePost = async () => {
    // Validation
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    if (!categoryId) {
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
      // Upload media files (for now, using local URIs)
      const uploadedFiles = await uploadMedia(mediaFiles);

      // Prepare media data for API
      // Use cdnUrl if available (from actual upload), otherwise use placeholder for development
      const mediaData = uploadedFiles.map((file, index) => {
        // For development: Use a placeholder image since we don't have real CDN
        // In production: Use file.cdnUrl from actual upload
        const placeholderUrl = `https://picsum.photos/seed/${file.id}/800/600`;
        const mediaUrl = file.cdnUrl || placeholderUrl;
        const thumbnailUrl = file.cdnUrl || placeholderUrl;
        
        return {
          url: mediaUrl,
          type: file.type === 'image' ? 'IMAGE' : 'VIDEO',
          mimeType: file.mimeType || (file.type === 'image' ? 'image/jpeg' : 'video/mp4'),
          size: file.fileSize || 0,
          thumbnailUrl: thumbnailUrl,
          sortOrder: index,
        };
      });

      // Create post via API
      await postsApi.createPost({
        title: title.trim(),
        description: description.trim(),
        categoryId: categoryId,
        price: price.trim() || undefined,
        location: location.trim() || undefined,
        media: mediaData,
      });

      Alert.alert('Success', 'Your talent post has been created!', [
        {
          text: 'OK',
          onPress: () => {
            // Reset form
            setTitle('');
            setCategory('');
            setCategoryId('');
            setDescription('');
            setPrice('');
            setLocation('');
            setMediaFiles([]);
            // Navigate to home to see the new post
            navigation.navigate('MainTabs');
          },
        },
      ]);
    } catch (error) {
      console.error('Post creation error:', error);
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to create post. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const canPost = title.trim() && categoryId && description.trim() && mediaFiles.length > 0;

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
        {/* Title Input */}
        <View style={[styles.section, { backgroundColor: panelColor }]}>
          <AppText style={[styles.sectionTitle, { color: textColor }]}>Title *</AppText>
          <View style={[styles.inputContainer, { backgroundColor: bgColor, borderColor }]}>
            <TextInput
              placeholder="Give your post a catchy title..."
              placeholderTextColor={textSecondaryColor}
              value={title}
              onChangeText={setTitle}
              style={[styles.input, { color: textColor }]}
              maxLength={100}
            />
              </View>
              </View>

        {/* Media Upload Section - Always visible */}
        <View style={[styles.section, { backgroundColor: panelColor }]}>
          <AppText style={[styles.sectionTitle, { color: textColor }]}>Media *</AppText>
          <AppText style={[styles.sectionSubtitle, { color: textSecondaryColor }]}>
            Add photos or videos to showcase your work
              </AppText>
              <MediaPicker
                maxImages={10}
                maxVideos={5}
                onMediaChange={handleMediaChange}
                disabled={loading || isUploading}
              />
        </View>

        {/* Description Input */}
        <View style={[styles.section, { backgroundColor: panelColor }]}>
          <View style={styles.sectionHeader}>
            <AppText style={[styles.sectionTitle, { color: textColor }]}>Description *</AppText>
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
          <AppText style={[styles.sectionTitle, { color: textColor }]}>Category *</AppText>
          <View style={styles.chipContainer}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => handleCategorySelect(cat)}
                style={[
                  styles.chip,
                  { borderColor },
                  categoryId === cat.id && {
                    backgroundColor: theme.colors.primary,
                    borderColor: theme.colors.primary,
                  },
                ]}
                activeOpacity={0.7}
              >
                {categoryId === cat.id && (
                  <CheckCircle size={14} color="#FFFFFF" style={styles.chipCheck} />
                )}
                <AppText
                  style={[
                    styles.chipText,
                    { color: categoryId === cat.id ? '#FFFFFF' : textColor },
                  ]}
                >
                  {cat.name}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Price Input (Optional) */}
        <View style={[styles.section, { backgroundColor: panelColor }]}>
          <AppText style={[styles.sectionTitle, { color: textColor }]}>Price (Optional)</AppText>
          <View style={[styles.inputContainer, { backgroundColor: bgColor, borderColor }]}>
            <TextInput
              placeholder="e.g. ₹5,000 - ₹10,000"
              placeholderTextColor={textSecondaryColor}
              value={price}
              onChangeText={setPrice}
              style={[styles.input, { color: textColor }]}
            />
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
          <AppText style={[styles.sectionTitle, { color: textColor }]}>Location (Optional)</AppText>
          <View style={[styles.locationInputContainer, { backgroundColor: bgColor, borderColor }]}>
            <MapPin size={18} color={textColor} style={styles.locationIcon} />
            <TextInput
              style={[styles.locationInput, { color: textColor }]}
              placeholder="e.g., Koramangala, Bangalore"
              placeholderTextColor={textSecondaryColor}
              value={location}
              onChangeText={setLocation}
            />
          </View>
          <AppText style={[styles.helperText, { color: textSecondaryColor }]}>
            Adding location helps customers find you nearby
          </AppText>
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
    marginBottom: 12,
  },
  inputContainer: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  input: {
    fontSize: 14,
    paddingVertical: 12,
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
  locationInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 8,
  },
  locationIcon: {
    marginRight: 8,
  },
  locationInput: {
    flex: 1,
    fontSize: 14,
    padding: 0,
  },
  helperText: {
    fontSize: 12,
    marginTop: 6,
  },
  postButton: {
    marginTop: 8,
  },
});
