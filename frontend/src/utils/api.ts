/**
 * API Client
 * Real backend API integration
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from './apiClient';
import { authEvents } from './authEvents';
import { mockApi } from './mockData';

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

// Posts API - Real backend integration
export const postsApi = {
  getPosts: async (params?: { categoryId?: string; search?: string; cursor?: string; limit?: number }) => {
    const queryParams = new URLSearchParams();
    if (params?.categoryId) queryParams.append('categoryId', params.categoryId);
    if (params?.search) queryParams.append('search', params.search);
    if (params?.cursor) queryParams.append('cursor', params.cursor);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    
    const query = queryParams.toString();
    const response = await apiClient.get<{ posts: any[]; nextCursor: string | null; hasMore: boolean }>(
      `/posts${query ? `?${query}` : ''}`
    );
    
    return {
      data: response.posts,
      nextCursor: response.nextCursor,
      hasMore: response.hasMore,
    };
  },

  getPost: async (id: string) => {
    return apiClient.get<any>(`/posts/${id}`);
  },

  // Keep mock for now - will be removed when backend is connected
  getPostMock: async (id: string) => {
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
    return apiClient.post<any>('/posts', data);
  },

  updatePost: async (id: string, data: any) => {
    return apiClient.put<any>(`/posts/${id}`, data);
  },

  deletePost: async (id: string) => {
    return apiClient.delete<any>(`/posts/${id}`);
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
      presignedUrls: files.map((file, index) => ({
        fileId: `file-${index + 1}`,
        uploadUrl: `https://storage.example.com/upload/${file.fileName}`,
        method: 'PUT',
        headers: { 'Content-Type': file.mimeType },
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

  // Follow methods - calling real backend
  toggleFollow: async (userId: string) => {
    return apiClient.post<{ isFollowing: boolean }>(`/users/${userId}/follow/toggle`);
  },

  followUser: async (userId: string) => {
    return apiClient.post<{ isFollowing: boolean }>(`/users/${userId}/follow`);
  },

  unfollowUser: async (userId: string) => {
    return apiClient.delete<{ isFollowing: boolean }>(`/users/${userId}/follow`);
  },

  checkFollowStatus: async (userId: string) => {
    return apiClient.get<{ isFollowing: boolean }>(`/users/${userId}/follow/status`);
  },

  getFollowStats: async (userId: string) => {
    return apiClient.get<{ followers: number; following: number }>(`/users/${userId}/follow/stats`);
  },

  getUserBadge: async (userId: string) => {
    return apiClient.get<{ badge: string | null; ratingStats: { count: number; average: number } }>(`/users/${userId}/badge`);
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

// ============================================================
// YOUR FEATURE APIs - Real backend integrations
// ============================================================

// Helper to build query string from params
const buildQueryString = (params?: Record<string, any>): string => {
  if (!params) return '';
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
};

// Categories API (Real backend)
export const categoriesApi = {
  getCategories: async () => {
    return apiClient.get<any[]>('/categories');
  },

  getCategoryById: async (id: string) => {
    return apiClient.get<any>(`/categories/${id}`);
  },

  getCategoryBySlug: async (slug: string) => {
    return apiClient.get<any>(`/categories/slug/${slug}`);
  },
};

// Talent Posts API (Real backend)
export const talentPostsApi = {
  getPosts: async (params?: {
    categoryId?: string;
    userId?: string;
    search?: string;
    cursor?: string;
    limit?: number;
  }) => {
    const queryString = buildQueryString(params);
    return apiClient.get<any>(`/posts${queryString}`);
  },

  getPost: async (id: string) => {
    return apiClient.get<any>(`/posts/${id}`);
  },

  createPost: async (data: {
    title: string;
    description: string;
    categoryId: string;
    price?: string;
    media?: Array<{
      url: string;
      type: string;
      mimeType: string;
      size?: number;
      thumbnailUrl?: string;
      sortOrder?: number;
    }>;
  }) => {
    return apiClient.post<any>('/posts', data);
  },

  updatePost: async (id: string, data: any) => {
    return apiClient.put<any>(`/posts/${id}`, data);
  },

  deletePost: async (id: string) => {
    return apiClient.delete<any>(`/posts/${id}`);
  },

  getUserPosts: async (userId: string, params?: { cursor?: string; limit?: number }) => {
    const queryString = buildQueryString(params);
    return apiClient.get<any>(`/posts/user/${userId}${queryString}`);
  },

  getFeed: async (params?: { cursor?: string; limit?: number }) => {
    const queryString = buildQueryString(params);
    return apiClient.get<any>(`/posts/feed${queryString}`);
  },
};

// Ratings API (Real backend)
export const ratingsApi = {
  ratePost: async (postId: string, value: number, comment?: string) => {
    return apiClient.post<any>(`/posts/${postId}/rate`, { value, comment });
  },

  getPostRatings: async (postId: string, params?: { cursor?: string; limit?: number }) => {
    const queryString = buildQueryString(params);
    return apiClient.get<any>(`/posts/${postId}/ratings${queryString}`);
  },

  updateRating: async (ratingId: string, value: number, comment?: string) => {
    return apiClient.put<any>(`/ratings/${ratingId}`, { value, comment });
  },

  deleteRating: async (ratingId: string) => {
    return apiClient.delete<any>(`/ratings/${ratingId}`);
  },

  rateUser: async (userId: string, value: number, comment?: string) => {
    return apiClient.post<any>(`/users/${userId}/rate`, { value, comment });
  },

  getUserRatings: async (userId: string, params?: { cursor?: string; limit?: number }) => {
    const queryString = buildQueryString(params);
    return apiClient.get<any>(`/users/${userId}/ratings${queryString}`);
  },

  getUserRatingStats: async (userId: string) => {
    return apiClient.get<any>(`/users/${userId}/ratings/stats`);
  },
};

// Follow API (Real backend)
export const followApi = {
  followUser: async (userId: string) => {
    return apiClient.post<{ isFollowing: boolean }>(`/users/${userId}/follow`);
  },

  unfollowUser: async (userId: string) => {
    return apiClient.delete<{ isFollowing: boolean }>(`/users/${userId}/follow`);
  },

  toggleFollow: async (userId: string) => {
    return apiClient.post<{ isFollowing: boolean }>(`/users/${userId}/follow/toggle`);
  },

  checkFollowStatus: async (userId: string) => {
    return apiClient.get<{ isFollowing: boolean }>(`/users/${userId}/follow/status`);
  },

  getFollowStats: async (userId: string) => {
    return apiClient.get<{ followersCount: number; followingCount: number }>(`/users/${userId}/follow/stats`);
  },

  getFollowers: async (userId: string, params?: { cursor?: string; limit?: number }) => {
    const queryString = buildQueryString(params);
    return apiClient.get<any>(`/users/${userId}/followers${queryString}`);
  },

  getFollowing: async (userId: string, params?: { cursor?: string; limit?: number }) => {
    const queryString = buildQueryString(params);
    return apiClient.get<any>(`/users/${userId}/following${queryString}`);
  },
};

// Badges API (Real backend)
export const badgesApi = {
  getUserBadge: async (userId: string) => {
    return apiClient.get<{ badge: string | null; stats: any; badgeInfo: any; nextBadge: any }>(`/users/${userId}/badge`);
  },
};
