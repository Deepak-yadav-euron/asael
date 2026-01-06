/**
 * Enhanced Media Picker Component
 * Robust media uploader with validation, thumbnails, reordering, cover selection, and upload progress
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  Dimensions,
  Platform,
  ActivityIndicator,
  TextInput,
  PermissionsAndroid,
} from 'react-native';
import {
  launchImageLibrary,
  ImagePickerResponse,
  MediaType,
  ImageLibraryOptions,
} from 'react-native-image-picker';
// TODO: Use @bam.tech/react-native-image-resizer if react-native-image-resizer doesn't work
// import ImageResizer from '@bam.tech/react-native-image-resizer';
// For now, using a basic implementation
import { AppText } from './AppText';
import { UndoSnackbar } from './UndoSnackbar';
import { useTheme } from '../context/ThemeContext';
import { theme } from '../theme/theme';
import { Check, Camera, Video } from 'lucide-react-native';
import {
  validateImageFile,
  validateVideoFile,
  formatFileSize,
  getFileMimeType,
  MAX_IMAGE_SIZE,
  MAX_VIDEO_SIZE,
} from '../utils/mediaValidation';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_PADDING = theme.spacing.md * 2;
const THUMBNAIL_SIZE = (SCREEN_WIDTH - GRID_PADDING - theme.spacing.md * 3) / 4; // 4 columns

export interface MediaFile {
  id: string;
  uri: string;
  type: 'image' | 'video';
  thumbnailUri?: string;
  fileName: string;
  fileSize: number;
  compressedSize?: number;
  mimeType: string;
  isCover?: boolean;
  uploadProgress?: number;
  uploadStatus?: 'pending' | 'uploading' | 'completed' | 'failed';
  error?: string;
}

interface MediaPickerProps {
  maxImages?: number;
  maxVideos?: number;
  onMediaChange?: (files: MediaFile[]) => void;
  onUploadAll?: (files: MediaFile[]) => Promise<MediaFile[]>;
  disabled?: boolean;
}

export const MediaPicker: React.FC<MediaPickerProps> = ({
  maxImages = 10,
  maxVideos = 5,
  onMediaChange,
  onUploadAll,
  disabled = false,
}) => {
  const { isDark } = useTheme();
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [removedFile, setRemovedFile] = useState<MediaFile | null>(null);
  const [showUndo, setShowUndo] = useState(false);

  const bgColor = isDark ? '#1C1C1E' : '#FFFFFF';
  const surfaceColor = isDark ? '#2C2C2E' : theme.colors.surface;
  const textColor = isDark ? '#FFFFFF' : theme.colors.primary;
  const borderColor = isDark ? '#38383A' : theme.colors.border;
  const textSecondaryColor = isDark ? '#8E8E93' : theme.colors.textSecondary;

  const imagesCount = mediaFiles.filter((f) => f.type === 'image').length;
  const videosCount = mediaFiles.filter((f) => f.type === 'video').length;

  // Request permissions for Android
  const requestMediaPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      // Android 13+ (API 33) requires different permissions
      const androidVersion = Platform.Version;
      
      if (androidVersion >= 33) {
        // Android 13+ uses READ_MEDIA_IMAGES and READ_MEDIA_VIDEO
        const imagePermission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          {
            title: 'Photo Library Permission',
            message: 'This app needs access to your photos to upload images.',
            buttonNeutral: 'Ask Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        
        const videoPermission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
          {
            title: 'Video Library Permission',
            message: 'This app needs access to your videos to upload videos.',
            buttonNeutral: 'Ask Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );

        if (imagePermission === PermissionsAndroid.RESULTS.GRANTED || 
            videoPermission === PermissionsAndroid.RESULTS.GRANTED) {
          return true;
        }
      } else {
        // Android 12 and below uses READ_EXTERNAL_STORAGE
        const permission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          {
            title: 'Storage Permission',
            message: 'This app needs access to your storage to select photos and videos.',
            buttonNeutral: 'Ask Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );

        if (permission === PermissionsAndroid.RESULTS.GRANTED) {
          return true;
        }
      }

      // Permission denied
      Alert.alert(
        'Permission Required',
        'Please grant storage permission in Settings to select photos and videos.',
        [{ text: 'OK' }]
      );
      return false;
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  };

  // Notify parent of changes
  useEffect(() => {
    onMediaChange?.(mediaFiles);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaFiles]); // Only depend on mediaFiles, not onMediaChange

  const generateThumbnail = async (uri: string, type: 'image' | 'video'): Promise<string> => {
    if (type === 'image') {
      try {
        // Try to use ImageResizer if available
        // @ts-ignore - Dynamic import handling
        const ImageResizer = require('react-native-image-resizer').default;
        const resized = await ImageResizer.createResizedImage(
          uri,
          THUMBNAIL_SIZE * 2, // 2x for retina
          THUMBNAIL_SIZE * 2,
          'JPEG',
          80,
          0,
          undefined,
          false,
          {
            mode: 'contain',
            onlyScaleDown: true,
          }
        );
        return resized.uri;
      } catch (error) {
        console.warn('ImageResizer not available, using original:', error);
        return uri; // Fallback to original
      }
    } else {
      // For videos, return a placeholder
      // TODO: Use react-native-video-thumbnails or react-native-get-thumbnail for video thumbnails
      return uri; // Placeholder - will show play icon overlay
    }
  };

  const compressImage = async (uri: string, mimeType: string): Promise<{ uri: string; size: number }> => {
    try {
      // Try to use ImageResizer if available
      // @ts-ignore - Dynamic import handling
      const ImageResizer = require('react-native-image-resizer').default;
      const resized = await ImageResizer.createResizedImage(
        uri,
        2048,
        2048,
        mimeType.includes('png') ? 'PNG' : 'JPEG',
        85,
        0,
        undefined,
        false,
        {
          mode: 'contain',
          onlyScaleDown: true,
        }
      );
      
      // Get file size (approximate)
      const response = await fetch(resized.uri);
      const blob = await response.blob();
      
      return {
        uri: resized.uri,
        size: blob.size,
      };
    } catch (error) {
      console.warn('ImageResizer not available, using original:', error);
      // Return original if compression fails
      try {
        const response = await fetch(uri);
        const blob = await response.blob();
        return { uri, size: blob.size };
      } catch {
        return { uri, size: 0 };
      }
    }
  };

  const handlePickImages = async () => {
    if (imagesCount >= maxImages) {
      Alert.alert('Limit Reached', `You can only upload up to ${maxImages} images.`);
      return;
    }

    // Request permission first
    const hasPermission = await requestMediaPermission();
    if (!hasPermission) {
      return;
    }

    const options: ImageLibraryOptions = {
      mediaType: 'photo',
      quality: 1,
      selectionLimit: maxImages - imagesCount,
      includeBase64: false,
    };

    launchImageLibrary(options, async (response: ImagePickerResponse) => {
      if (response.didCancel || !response.assets) return;

      const newFiles: MediaFile[] = [];
      
      for (const asset of response.assets) {
        if (!asset.uri) continue;

        const fileSize = asset.fileSize || 0;
        const mimeType = getFileMimeType(asset.uri, asset.type);

        // Validate file
        const validationError = validateImageFile(asset.uri, fileSize, mimeType);
        if (validationError) {
          Alert.alert('Validation Error', validationError.message);
          continue;
        }

        try {
          // Compress image
          const compressed = await compressImage(asset.uri, mimeType);
          
          // Generate thumbnail
          const thumbnailUri = await generateThumbnail(compressed.uri, 'image');

          const mediaFile: MediaFile = {
            id: `img_${Date.now()}_${Math.random()}`,
            uri: compressed.uri,
            type: 'image',
            thumbnailUri,
            fileName: asset.fileName || `image_${Date.now()}.jpg`,
            fileSize: asset.fileSize || 0,
            compressedSize: compressed.size,
            mimeType,
            uploadStatus: 'pending',
          };

          newFiles.push(mediaFile);
        } catch (error) {
          Alert.alert('Error', `Failed to process image: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      if (newFiles.length > 0) {
        const updatedFiles = [...mediaFiles, ...newFiles].slice(0, maxImages + maxVideos);
        
        // Auto-set first image as cover if no cover exists
        if (!updatedFiles.some((f) => f.isCover) && updatedFiles.length > 0) {
          updatedFiles[0].isCover = true;
        }
        
        setMediaFiles(updatedFiles);
      }
    });
  };

  const handlePickVideos = async () => {
    if (videosCount >= maxVideos) {
      Alert.alert('Limit Reached', `You can only upload up to ${maxVideos} videos.`);
      return;
    }

    // Request permission first
    const hasPermission = await requestMediaPermission();
    if (!hasPermission) {
      return;
    }

    const options: ImageLibraryOptions = {
      mediaType: 'video',
      quality: 1,
      selectionLimit: maxVideos - videosCount,
      videoQuality: 'high',
    };

    launchImageLibrary(options, async (response: ImagePickerResponse) => {
      if (response.didCancel || !response.assets) return;

      const newFiles: MediaFile[] = [];
      
      for (const asset of response.assets) {
        if (!asset.uri) continue;

        const fileSize = asset.duration ? asset.duration * 1000000 : asset.fileSize || 0; // Approximate
        const mimeType = getFileMimeType(asset.uri, asset.type);

        // Validate file
        const validationError = validateVideoFile(asset.uri, fileSize, mimeType);
        if (validationError) {
          Alert.alert('Validation Error', validationError.message);
          continue;
        }

        try {
          // Generate thumbnail for video
          const thumbnailUri = await generateThumbnail(asset.uri, 'video');

          const mediaFile: MediaFile = {
            id: `vid_${Date.now()}_${Math.random()}`,
            uri: asset.uri,
            type: 'video',
            thumbnailUri,
            fileName: asset.fileName || `video_${Date.now()}.mp4`,
            fileSize: asset.fileSize || fileSize,
            mimeType,
            uploadStatus: 'pending',
          };

          newFiles.push(mediaFile);
        } catch (error) {
          Alert.alert('Error', `Failed to process video: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      if (newFiles.length > 0) {
        const updatedFiles = [...mediaFiles, ...newFiles].slice(0, maxImages + maxVideos);
        setMediaFiles(updatedFiles);
      }
    });
  };

  const handleRemove = (id: string) => {
    const fileToRemove = mediaFiles.find((f) => f.id === id);
    if (!fileToRemove) return;

    const updatedFiles = mediaFiles.filter((f) => f.id !== id);
    
    // If removing cover, set new cover
    if (fileToRemove.isCover && updatedFiles.length > 0) {
      updatedFiles[0].isCover = true;
    }
    
    setMediaFiles(updatedFiles);
    setRemovedFile(fileToRemove);
    setShowUndo(true);
  };

  const handleUndo = () => {
    if (removedFile) {
      setMediaFiles([...mediaFiles, removedFile]);
      setRemovedFile(null);
      setShowUndo(false);
    }
  };

  const handleSetCover = (id: string) => {
    setMediaFiles((prev) =>
      prev.map((file) => ({
        ...file,
        isCover: file.id === id,
      }))
    );
  };

  // TODO: Implement drag-to-reorder using react-native-draggable-flatlist or similar
  // const handleReorder = (fromIndex: number, toIndex: number) => {
  //   const newFiles = [...mediaFiles];
  //   const [moved] = newFiles.splice(fromIndex, 1);
  //   newFiles.splice(toIndex, 0, moved);
  //   setMediaFiles(newFiles);
  // };

  const renderMediaItem = (file: MediaFile, index: number) => {
    const isUploadingFile = file.uploadStatus === 'uploading';
    const fileUploadProgress = file.uploadProgress || 0;

    return (
      <View key={file.id} style={styles.mediaItem}>
        <TouchableOpacity
          activeOpacity={0.8}
          onLongPress={() => {
            // TODO: Implement drag-to-reorder with react-native-draggable-flatlist
            // For now, users can remove and re-add in desired order
          }}
          style={[styles.thumbnailContainer, { backgroundColor: surfaceColor, borderColor }]}
        >
          {file.type === 'image' ? (
            <Image
              source={{ uri: file.thumbnailUri || file.uri }}
              style={styles.thumbnail}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.videoThumbnail}>
              {file.thumbnailUri ? (
                <Image
                  source={{ uri: file.thumbnailUri }}
                  style={styles.thumbnail}
                  resizeMode="cover"
                />
              ) : null}
              <View style={styles.playOverlay}>
                <AppText variant="h3" color="#FFFFFF">
                  ▶
                </AppText>
              </View>
            </View>
          )}

          {/* Cover Badge */}
          {file.isCover && (
            <View style={styles.coverBadge}>
              <AppText variant="caption" color="#FFFFFF" style={styles.coverText}>
                COVER
              </AppText>
            </View>
          )}

          {/* Remove Button */}
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => handleRemove(file.id)}
            disabled={disabled || isUploadingFile}
          >
            <AppText variant="caption" color="#FFFFFF" style={styles.removeText}>
              ×
            </AppText>
          </TouchableOpacity>

          {/* Upload Progress */}
          {isUploadingFile && (
            <View style={styles.progressOverlay}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <AppText variant="caption" color="#FFFFFF" style={styles.progressText}>
                {fileUploadProgress}%
              </AppText>
            </View>
          )}

          {/* Error Indicator */}
          {file.uploadStatus === 'failed' && (
            <View style={styles.errorOverlay}>
              <AppText variant="caption" color="#FFFFFF">
                ⚠
              </AppText>
            </View>
          )}
        </TouchableOpacity>

        {/* File Info */}
        <View style={styles.fileInfo}>
          <TouchableOpacity
            onPress={() => handleSetCover(file.id)}
            disabled={file.isCover || disabled || isUploadingFile}
            style={styles.coverButton}
          >
            <View style={styles.coverButtonContent}>
              {file.isCover && <Check size={12} color={theme.colors.primary} style={{ marginRight: 4 }} />}
              <AppText
                variant="caption"
                color={file.isCover ? theme.colors.primary : textSecondaryColor}
                style={styles.fileSizeText}
              >
                {file.isCover ? 'Cover' : 'Set Cover'}
              </AppText>
            </View>
          </TouchableOpacity>
          <AppText variant="caption" color={textSecondaryColor} style={styles.fileSizeText}>
            {formatFileSize(file.compressedSize || file.fileSize)}
          </AppText>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Add Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[
            styles.pickButton,
            { backgroundColor: surfaceColor, borderColor },
            maxVideos === 0 && styles.fullWidth,
            (imagesCount >= maxImages || disabled) && styles.disabled,
          ]}
          onPress={handlePickImages}
          disabled={imagesCount >= maxImages || disabled}
          activeOpacity={0.7}
        >
          <View style={styles.buttonContent}>
            <Camera size={16} color={textColor} style={{ marginRight: 6 }} />
            <AppText variant="bodySmall" color={textColor} style={styles.buttonText}>
              Images ({imagesCount}/{maxImages})
            </AppText>
          </View>
        </TouchableOpacity>

        {maxVideos > 0 && (
          <TouchableOpacity
            style={[
              styles.pickButton,
              { backgroundColor: surfaceColor, borderColor, marginLeft: theme.spacing.sm },
              (videosCount >= maxVideos || disabled) && styles.disabled,
            ]}
            onPress={handlePickVideos}
            disabled={videosCount >= maxVideos || disabled}
            activeOpacity={0.7}
          >
            <View style={styles.buttonContent}>
              <Video size={16} color={textColor} style={{ marginRight: 6 }} />
              <AppText variant="bodySmall" color={textColor} style={styles.buttonText}>
                Videos ({videosCount}/{maxVideos})
              </AppText>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Media Grid */}
      {mediaFiles.length > 0 && (
        <View style={styles.grid}>
          {mediaFiles.map((file, index) => renderMediaItem(file, index))}
        </View>
      )}

      {/* Undo Snackbar */}
      <UndoSnackbar
        visible={showUndo}
        message="Media removed"
        onUndo={handleUndo}
        onDismiss={() => {
          setShowUndo(false);
          setRemovedFile(null);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  pickButton: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -theme.spacing.xs,
  },
  mediaItem: {
    width: THUMBNAIL_SIZE,
    margin: theme.spacing.xs,
    marginBottom: theme.spacing.sm,
  },
  thumbnailContainer: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  videoThumbnail: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.surface,
    position: 'relative',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  coverBadge: {
    position: 'absolute',
    top: theme.spacing.xs,
    left: theme.spacing.xs,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.xs,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
  },
  coverText: {
    fontSize: 9,
    fontWeight: '700',
  },
  removeButton: {
    position: 'absolute',
    top: theme.spacing.xs,
    right: theme.spacing.xs,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  removeText: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 20,
  },
  progressOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: theme.spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.xs,
  },
  progressText: {
    fontSize: 10,
    fontWeight: '600',
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 59, 48, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfo: {
    marginTop: theme.spacing.xs,
    alignItems: 'center',
  },
  coverButton: {
    marginBottom: 2,
  },
  coverButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fileSizeText: {
    fontSize: 10,
  },
});
