/**
 * Mock API Client
 * All API calls now use mock data - no backend connection
 */

import { mockApi } from './mockData';

// Auth API
export const authApi = {
  register: (email: string, password: string, name: string) =>
    mockApi.register(email, password, name),

  login: (email: string, password: string) =>
    mockApi.login(email, password),

  getMe: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      id: '1',
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@email.com',
      avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg',
    };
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
    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      id: '1',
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
