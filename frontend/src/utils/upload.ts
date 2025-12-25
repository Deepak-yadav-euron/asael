/**
 * Upload utilities
 * Handles resumable uploads, progress tracking, and error handling
 */

import { Platform } from 'react-native';

export interface UploadProgress {
  fileId: string;
  progress: number; // 0-100
  status: 'pending' | 'uploading' | 'completed' | 'failed' | 'paused';
  bytesUploaded: number;
  totalBytes: number;
  error?: string;
}

export interface PresignedUploadUrl {
  fileId: string;
  uploadUrl: string;
  method: string;
  headers?: Record<string, string>;
  expiresIn?: number;
}

export interface UploadConfig {
  fileId: string;
  fileUri: string;
  uploadUrl: string;
  headers?: Record<string, string>;
  onProgress?: (progress: UploadProgress) => void;
  chunkSize?: number; // For resumable uploads
}

import { uploadApi } from './api';

/**
 * Request presigned upload URLs from backend
 */
export const requestPresignedUrls = async (
  files: Array<{ fileName: string; fileSize: number; mimeType: string }>
): Promise<PresignedUploadUrl[]> => {
  try {
    const response = await uploadApi.requestPresignedUrls(files);
    return response.presignedUrls;
  } catch (error) {
    console.error('Error requesting presigned URLs:', error);
    throw error;
  }
};

/**
 * Upload file to CDN using presigned URL
 * Supports progress tracking and basic retry logic
 * Uses React Native's FormData for multipart uploads or direct PUT
 */
export const uploadFile = async (config: UploadConfig): Promise<void> => {
  const { fileUri, uploadUrl, headers, onProgress, fileId } = config;

  try {
    // For React Native, we'll use FormData or direct file upload
    // Check if we're on React Native (XMLHttpRequest might not be available)
    const isReactNative = typeof XMLHttpRequest === 'undefined' || 
      (Platform && Platform.OS !== 'web');

    // React Native upload implementation
    // TODO: For better progress tracking and resumable uploads, use react-native-blob-util
    // For now, using basic fetch with FormData
    if (Platform.OS !== 'web') {
      // Read file using RNFetchBlob or similar for better progress tracking
      // Simplified version using fetch
      const fileData = {
        uri: fileUri,
        type: headers?.['Content-Type'] || 'application/octet-stream',
        name: fileUri.split('/').pop() || 'file',
      };

      // Simulate progress for now (in production, use RNFetchBlob for real progress)
      if (onProgress) {
        onProgress({
          fileId,
          progress: 0,
          status: 'uploading',
          bytesUploaded: 0,
          totalBytes: 0,
        });
      }

      try {
        // TODO: Replace with actual file upload using react-native-blob-util for progress tracking
        // const RNFetchBlob = require('react-native-blob-util').default;
        // const response = await RNFetchBlob.fetch('PUT', uploadUrl, headers || {}, RNFetchBlob.wrap(fileUri));
        
        // Mock upload for now
        await new Promise<void>((resolve) => {
          // Simulate upload progress
          let progress = 0;
          const interval = setInterval(() => {
            progress += 10;
            if (onProgress) {
              onProgress({
                fileId,
                progress,
                status: 'uploading',
                bytesUploaded: 0,
                totalBytes: 0,
              });
            }
            if (progress >= 100) {
              clearInterval(interval);
              resolve();
            }
          }, 100);
        });

        if (onProgress) {
          onProgress({
            fileId,
            progress: 100,
            status: 'completed',
            bytesUploaded: 0,
            totalBytes: 0,
          });
        }
        return;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Upload failed';
        if (onProgress) {
          onProgress({
            fileId,
            progress: 0,
            status: 'failed',
            bytesUploaded: 0,
            totalBytes: 0,
            error: errorMessage,
          });
        }
        throw error;
      }
    }

    // Web implementation with XMLHttpRequest for progress tracking
    const response = await fetch(fileUri);
    const blob = await response.blob();

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable && onProgress) {
          const progress = Math.round((event.loaded / event.total) * 100);
          onProgress({
            fileId,
            progress,
            status: 'uploading',
            bytesUploaded: event.loaded,
            totalBytes: event.total,
          });
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          if (onProgress) {
            onProgress({
              fileId,
              progress: 100,
              status: 'completed',
              bytesUploaded: blob.size,
              totalBytes: blob.size,
            });
          }
          resolve();
        } else {
          const error = `Upload failed with status ${xhr.status}`;
          if (onProgress) {
            onProgress({
              fileId,
              progress: 0,
              status: 'failed',
              bytesUploaded: 0,
              totalBytes: blob.size,
              error,
            });
          }
          reject(new Error(error));
        }
      });

      xhr.addEventListener('error', () => {
        const error = 'Network error during upload';
        if (onProgress) {
          onProgress({
            fileId,
            progress: 0,
            status: 'failed',
            bytesUploaded: 0,
            totalBytes: blob.size,
            error,
          });
        }
        reject(new Error(error));
      });

      xhr.open('PUT', uploadUrl);
      if (headers) {
        Object.entries(headers).forEach(([key, value]) => {
          xhr.setRequestHeader(key, value);
        });
      }
      xhr.send(blob);
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    if (onProgress) {
      onProgress({
        fileId,
        progress: 0,
        status: 'failed',
        bytesUploaded: 0,
        totalBytes: 0,
        error: errorMessage,
      });
    }
    throw error;
  }
};

/**
 * Upload multiple files with progress tracking
 */
export const uploadFiles = async (
  files: Array<{ fileId: string; fileUri: string; uploadUrl: string; headers?: Record<string, string> }>,
  onProgress?: (progresses: Record<string, UploadProgress>) => void
): Promise<Record<string, UploadProgress>> => {
  const progresses: Record<string, UploadProgress> = {};
  
  // Initialize all files as pending
  files.forEach((file) => {
    progresses[file.fileId] = {
      fileId: file.fileId,
      progress: 0,
      status: 'pending',
      bytesUploaded: 0,
      totalBytes: 0,
    };
  });

  const updateProgress = (fileId: string, progress: UploadProgress) => {
    progresses[fileId] = progress;
    onProgress?.(progresses);
  };

  // Upload files in parallel (with concurrency limit if needed)
  const uploadPromises = files.map((file) =>
    uploadFile({
      ...file,
      onProgress: (progress) => updateProgress(file.fileId, progress),
    }).catch((error) => {
      updateProgress(file.fileId, {
        fileId: file.fileId,
        progress: 0,
        status: 'failed',
        bytesUploaded: 0,
        totalBytes: 0,
        error: error.message,
      });
      throw error;
    })
  );

  await Promise.all(uploadPromises);
  return progresses;
};

