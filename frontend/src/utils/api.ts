/**
 * API Client
 * Real backend API integration
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from './apiClient';
import { authEvents } from './authEvents';

// Auth API
export const authApi = {
  /**
   * Send OTP to email or phone
   */
  sendOtp: async (identifier: string) => {
    return apiClient.post<{ message: string }>('/auth/send-otp', {
      identifier,
    });
  },

  /**
   * Verify OTP and get auth token
   */
  verifyOtp: async (identifier: string, otp: string) => {
    const response = await apiClient.post<{
      message: string;
      verified: boolean;
      user: {
        id: string;
        email: string;
        username: string;
        role: string;
        isActive: boolean;
      };
      token: string;
      isNewUser: boolean;
    }>('/auth/verify-otp', {
      identifier,
      otp,
    });

    // Store auth data in AsyncStorage
    if (response.token) {
      await AsyncStorage.setItem('authToken', response.token);
      await AsyncStorage.setItem('userId', response.user.id);
      await AsyncStorage.setItem('userEmail', response.user.email);
      await AsyncStorage.setItem('userName', response.user.username);
      await AsyncStorage.setItem('isLoggedIn', 'true');
      if (response.isNewUser) {
        await AsyncStorage.setItem('isNewUser', 'true');
      }
      
      // Trigger auth check to navigate to home screen
      authEvents.emit();
    }

    return response;
  },

  /**
   * Get current authenticated user
   */
  getMe: async () => {
    const response = await apiClient.get<{
      user: {
        id: string;
        email: string;
        username: string;
        role: string;
        isActive: boolean;
      };
    }>('/auth/me');

    return {
      id: response.user.id,
      name: response.user.username,
      email: response.user.email,
      username: response.user.username,
      avatar: undefined,
    };
  },

  /**
   * Logout (invalidate current session)
   */
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API error:', error);
    } finally {
      // Clear all auth data from AsyncStorage
      await AsyncStorage.multiRemove([
        'isLoggedIn',
        'authToken',
        'userId',
        'userEmail',
        'userName',
        'userMobile',
        'isNewUser',
        'isVerified',
      ]);
      
      // Trigger immediate auth check via event emitter
      // This ensures AppNavigator checks auth state immediately
      authEvents.emit();
    }
  },

  /**
   * Logout from all devices
   */
  logoutAll: async () => {
    try {
      await apiClient.post('/auth/logout-all');
    } catch (error) {
      console.error('Logout all API error:', error);
    } finally {
      await AsyncStorage.multiRemove([
        'isLoggedIn',
        'authToken',
        'userId',
        'userEmail',
        'userName',
        'userMobile',
        'isNewUser',
        'isVerified',
      ]);
    }
  },
};

// Posts API
export const postsApi = {
  getPosts: (params?: any) => mockApi.getPosts(params),

  getPost: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      id,
      userId: '1',
      userName: 'Rajesh Kumar',
      userAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg',
      badge: 'diamond',
      category: 'Carpenter',
      media: [
        {
          id: '1',
          url: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/5164e1fdcf-4630c6575253b487c8da.png',
          type: 'image',
        },
      ],
      location: 'Bangalore',
      likes: 1200,
      rating: 4.9,
      isAvailable: true,
      description: 'Custom handcrafted wooden dining table with modern design',
    };
  },

  createPost: async (data: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { id: 'new-post', ...data };
  },

  updatePost: async (id: string, data: any) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { id, ...data };
  },

  deletePost: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { success: true };
  },
};

// Jobs API
export const jobsApi = {
  getJobs: (params?: any) => mockApi.getJobs(params),

  getJob: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      id,
      title: 'Luxury Villa Interior Work',
      category: 'Carpenter',
      location: 'Indiranagar, Bangalore',
      type: 'full-time' as const,
      isRemote: false,
      compensation: '₹35,000 - ₹45,000/month',
      postedBy: {
        id: 'user-123',
        name: 'Rajesh Kumar',
        avatarUrl: undefined,
      },
      postedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
      description: 'Looking for an experienced carpenter for luxury villa interior work. The project involves custom furniture design, installation, and finishing work. Must have expertise in modern carpentry techniques and attention to detail.\n\nThis is a full-time position with competitive compensation. The ideal candidate should have strong communication skills and ability to work in a team environment.',
      applicationsCount: 12,
      isBookmarked: false,
      hasApplied: false,
      status: 'published' as const,
      attachments: [],
    };
  },

  createJob: async (data: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { id: 'new-job', ...data };
  },

  updateJob: async (id: string, data: any) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { id, ...data };
  },

  deleteJob: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { success: true };
  },

  bookmarkJob: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { bookmarked: true };
  },
};

// Enquiries API
export const enquiriesApi = {
  createEnquiry: async (postId: string, message: string) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { id: 'new-enquiry', postId, message };
  },

  getPostEnquiries: async (postId: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  },

  getMyEnquiries: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  },

  getReceivedEnquiries: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  },

  getAllEnquiries: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  },

  acceptEnquiry: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { id, status: 'accepted' };
  },

  rejectEnquiry: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { id, status: 'rejected' };
  },
};

// Applications API
export const applicationsApi = {
  applyToJob: async (jobId: string, message?: string) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { id: 'new-application', jobId, message };
  },

  getJobApplications: async (jobId: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  },

  getMyApplications: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [];
  },

  updateApplicationStatus: async (id: string, status: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { id, status };
  },
};

// Upload API
export const uploadApi = {
  uploadFile: async (file: any) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return {
      url: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/5164e1fdcf-4630c6575253b487c8da.png',
      id: 'uploaded-file-1',
    };
  },

  uploadFiles: async (files: any[]) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return files.map((_, index) => ({
      url: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/5164e1fdcf-4630c6575253b487c8da.png',
      id: `uploaded-file-${index + 1}`,
    }));
  },

  requestPresignedUrls: async (files: Array<{ fileName: string; fileSize: number; mimeType: string }>) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      presignedUrls: files.map((_, index) => ({
        url: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/5164e1fdcf-4630c6575253b487c8da.png',
        key: `file-${index + 1}`,
      })),
    };
  },
};

// Users API
export const usersApi = {
  getUser: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      id,
      name: 'Rajesh Kumar',
      username: '@Carpenter',
      email: 'rajesh.kumar@email.com',
      avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg',
      badge: 'diamond',
      rating: 4.9,
      reviews: 234,
      location: 'Bangalore',
    };
  },

  getCurrentUser: async () => {
    const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
    const userId = await AsyncStorage.getItem('userId');
    const userEmail = await AsyncStorage.getItem('userEmail');
    const userName = await AsyncStorage.getItem('userName');
    const authToken = await AsyncStorage.getItem('authToken');

    if (!authToken || !userId) {
      throw new Error('Not authenticated');
    }

    const displayName = userName || userEmail?.split('@')[0] || 'User';
    const username = userName ? `@${userName.replace(/\s+/g, '')}` : `@${userEmail?.split('@')[0] || 'user'}`;

    return {
      id: userId,
      name: displayName,
      username: username,
      email: userEmail || '',
      avatar: undefined,
      badge: undefined,
      rating: 0,
      reviews: 0,
      location: undefined,
    };
  },

  updateProfile: async (data: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { id: '1', ...data };
  },
};

// Notifications API
export const notificationsApi = {
  getNotifications: async (params?: { limit?: number; cursor?: string }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      notifications: await mockApi.getNotifications(),
      hasMore: false,
    };
  },

  markAsRead: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { id, read: true };
  },

  markAllAsRead: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { success: true };
  },

  getUnreadCount: async () => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return { count: 2 };
  },
};
