/**
 * useMediaUpload Hook
 * Manages media upload lifecycle with progress tracking
 */

import { useState, useCallback } from 'react';
import { MediaFile } from '../components/MediaPicker';
import { requestPresignedUrls, uploadFiles, UploadProgress } from '../utils/upload';

export const useMediaUpload = () => {
  const [uploadProgresses, setUploadProgresses] = useState<Record<string, UploadProgress>>({});
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadMedia = useCallback(async (files: MediaFile[]): Promise<MediaFile[]> => {
    if (files.length === 0) return files;

    setIsUploading(true);
    setUploadError(null);

    try {
      // Request presigned URLs
      const presignedUrls = await requestPresignedUrls(
        files.map((file) => ({
          fileName: file.fileName,
          fileSize: file.compressedSize || file.fileSize,
          mimeType: file.mimeType,
        }))
      );

      // Map files to upload configs
      const uploadConfigs = files.map((file, index) => {
        const presigned = presignedUrls[index];
        return {
          fileId: file.id,
          fileUri: file.uri,
          uploadUrl: presigned.uploadUrl,
          headers: presigned.headers,
        };
      });

      // Upload files with progress tracking
      const progresses = await uploadFiles(uploadConfigs, (progresses) => {
        setUploadProgresses({ ...progresses });
      });

      // Update files with upload results and CDN URLs
      const uploadedFiles = files.map((file, index) => {
        const progress = progresses[file.id];
        const presigned = presignedUrls[index];
        // Map 'paused' status to 'pending' to match MediaFile type
        const uploadStatus = progress.status === 'paused' ? 'pending' : progress.status;
        return {
          ...file,
          uploadStatus: uploadStatus as 'pending' | 'uploading' | 'completed' | 'failed',
          uploadProgress: progress.progress,
          error: progress.error,
          // In production, extract actual CDN URL from upload response
          cdnUrl: presigned.uploadUrl.replace('/upload', `/files/${file.id}`), // Mock CDN URL
        };
      });

      // Check for failures
      const failedFiles = uploadedFiles.filter((f) => f.uploadStatus === 'failed');
      if (failedFiles.length > 0) {
        throw new Error(`${failedFiles.length} file(s) failed to upload`);
      }

      setIsUploading(false);
      return uploadedFiles;
    } catch (error) {
      setIsUploading(false);
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      setUploadError(errorMessage);
      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setUploadProgresses({});
    setIsUploading(false);
    setUploadError(null);
  }, []);

  const overallProgress = Object.values(uploadProgresses).reduce(
    (acc, progress) => acc + progress.progress,
    0
  ) / Math.max(Object.keys(uploadProgresses).length, 1);

  return {
    uploadMedia,
    uploadProgresses,
    isUploading,
    uploadError,
    overallProgress,
    reset,
  };
};

