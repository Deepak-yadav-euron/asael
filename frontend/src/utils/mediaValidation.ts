/**
 * Media validation utilities
 * File type, size, and limit validation for images and videos
 */

export interface ValidationError {
  field: string;
  message: string;
}

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/quicktime']; // mp4, mov
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB

export const getFileExtension = (filename: string): string => {
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
};

export const getFileMimeType = (uri: string, type?: string): string => {
  if (type) return type;
  
  const ext = getFileExtension(uri);
  const mimeMap: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    mp4: 'video/mp4',
    mov: 'video/quicktime',
  };
  
  return mimeMap[ext] || 'application/octet-stream';
};

export const validateImageFile = (
  uri: string,
  fileSize: number,
  mimeType?: string
): ValidationError | null => {
  const mime = getFileMimeType(uri, mimeType);
  
  if (!ALLOWED_IMAGE_TYPES.includes(mime)) {
    return {
      field: 'type',
      message: `Invalid image type. Allowed: ${ALLOWED_IMAGE_TYPES.map(t => t.split('/')[1]).join(', ')}`,
    };
  }
  
  if (fileSize > MAX_IMAGE_SIZE) {
    return {
      field: 'size',
      message: `Image too large. Maximum size is ${MAX_IMAGE_SIZE / (1024 * 1024)}MB`,
    };
  }
  
  return null;
};

export const validateVideoFile = (
  uri: string,
  fileSize: number,
  mimeType?: string
): ValidationError | null => {
  const mime = getFileMimeType(uri, mimeType);
  
  if (!ALLOWED_VIDEO_TYPES.includes(mime)) {
    return {
      field: 'type',
      message: `Invalid video type. Allowed: mp4, mov`,
    };
  }
  
  if (fileSize > MAX_VIDEO_SIZE) {
    return {
      field: 'size',
      message: `Video too large. Maximum size is ${MAX_VIDEO_SIZE / (1024 * 1024)}MB`,
    };
  }
  
  return null;
};

export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
};

