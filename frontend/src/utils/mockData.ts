/**
 * Mock Data Service
 * Provides mock data for all app features without backend
 */

// Mock Users
export const mockUsers = [
  {
    id: '1',
    name: 'Rajesh Kumar',
    username: '@Carpenter',
    email: 'rajesh.kumar@email.com',
    phone: '+91 9876543210',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg',
    badge: 'diamond',
    rating: 4.9,
    reviews: 234,
    location: 'Bangalore',
    bio: 'Professional carpenter with 12+ years of experience in custom furniture design and interior woodwork. Specialized in modern and traditional styles.',
    isAvailable: true,
    posts: 234,
    followers: 150000,
    following: 892,
  },
  {
    id: '2',
    name: 'Priya Sharma',
    username: '@Electrician',
    email: 'priya.sharma@email.com',
    phone: '+91 9876543211',
    avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
    badge: 'gold',
    rating: 4.8,
    reviews: 189,
    location: 'Mumbai',
    bio: 'Certified electrician specializing in home and commercial electrical work.',
    isAvailable: true,
    posts: 156,
    followers: 89000,
    following: 456,
  },
];

// Mock Posts - matching design exactly
export const mockPosts = [
  {
    id: '1',
    userId: '1',
    userName: 'Rajesh Kumar',
    userAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg',
    badge: 'diamond',
    category: '@Carpenter',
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
  },
  {
    id: '2',
    userId: '2',
    userName: 'Priya Sharma',
    userAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
    badge: 'gold',
    category: '@InteriorDesigner',
    media: [
      {
        id: '2',
        url: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/e38ad3be44-339261e45c04b526b880.png',
        type: 'image',
      },
    ],
    location: 'Koramangala',
    likes: 890,
    rating: 4.8,
    isAvailable: true,
    description: 'Modern minimalist bedroom interior design',
  },
  {
    id: '3',
    userId: '3',
    userName: 'Vikram Singh',
    userAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-8.jpg',
    badge: 'silver',
    category: '@Painter',
    media: [
      {
        id: '3',
        url: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/fa81c7759b-dbef63b75ab4ce574294.png',
        type: 'image',
      },
    ],
    location: 'Whitefield',
    likes: 654,
    rating: 4.6,
    isAvailable: false,
    description: 'Modern living room with freshly painted walls',
  },
  {
    id: '4',
    userId: '4',
    userName: 'Amit Patel',
    userAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg',
    badge: 'bronze',
    category: '@Electrician',
    media: [
      {
        id: '4',
        url: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/8625a0e0de-91705d731c3b42dc0a0c.png',
        type: 'image',
      },
    ],
    location: 'Indiranagar',
    likes: 432,
    rating: 4.5,
    isAvailable: true,
    description: 'Professional electrical wiring installation',
  },
];

// Mock Jobs - matching design exactly
export const mockJobs = [
  {
    id: '1',
    title: 'Luxury Villa Interior Work',
    postedBy: {
      name: 'Rajesh Kumar',
      avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg',
    },
    company: 'Rajesh Kumar',
    companyAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg',
    location: 'Indiranagar, Bangalore',
    type: 'Full-time',
    category: 'Carpenter',
    isUrgent: true,
    isRemote: false,
    salary: '₹35,000 - ₹45,000/month',
    compensation: '₹35,000 - ₹45,000/month',
    postedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    postedDate: '2 hours ago',
    description: 'Looking for an experienced carpenter for luxury villa interior work...',
    applicantsCount: 12,
    viewsCount: 45,
    requirements: ['5+ years experience', 'Portfolio required', 'Communication skills'],
  },
  {
    id: '2',
    title: 'Residential Electrical Installation',
    postedBy: {
      name: 'Priya Sharma',
      avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
    },
    company: 'Priya Sharma',
    companyAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
    location: 'Koramangala, Bangalore',
    type: 'Part-time',
    category: 'Electrician',
    isUrgent: false,
    isRemote: false,
    salary: '₹800/day',
    compensation: '₹800/day',
    postedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    postedDate: '5 hours ago',
    description: 'Seeking skilled electrician for residential installation...',
    applicantsCount: 8,
    viewsCount: 32,
    requirements: ['3+ years experience', 'Own tools', 'Flexible schedule'],
  },
  {
    id: '3',
    title: 'Commercial Kitchen Setup',
    postedBy: {
      name: 'Amit Patel',
      avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg',
    },
    company: 'Amit Patel',
    companyAvatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg',
    location: 'Whitefield, Bangalore',
    type: 'Contract',
    category: 'Plumber',
    isUrgent: false,
    isRemote: false,
    salary: '₹55,000 - ₹65,000 (Project)',
    compensation: '₹55,000 - ₹65,000 (Project)',
    postedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    postedDate: '1 day ago',
    description: 'Commercial kitchen plumbing and electrical setup...',
    applicantsCount: 18,
    viewsCount: 67,
    requirements: ['5+ years experience', 'Commercial experience'],
  },
];

// Mock Notifications
export const mockNotifications = [
  {
    id: '1',
    type: 'like',
    message: 'Rajesh Kumar liked your post',
    timestamp: '2 hours ago',
    isRead: false,
  },
  {
    id: '2',
    type: 'comment',
    message: 'Priya Sharma commented on your post',
    timestamp: '5 hours ago',
    isRead: false,
  },
  {
    id: '3',
    type: 'follow',
    message: 'Amit Patel started following you',
    timestamp: '1 day ago',
    isRead: true,
  },
];

// Mock Categories
export const mockCategories = [
  'All',
  'Carpenter',
  'Electrician',
  'Plumber',
  'Painter',
  'Designer',
  'Chef',
  'Artist',
];

// Mock API functions (replace backend calls)
export const mockApi = {
  // Auth
  login: async (email: string, password: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return {
      token: 'mock-token-123',
      user: mockUsers[0],
    };
  },

  register: async (email: string, password: string, name: string) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return {
      token: 'mock-token-123',
      user: mockUsers[0],
    };
  },

  // Posts
  getPosts: async (params?: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    let filteredPosts = [...mockPosts];
    
    if (params?.category && params.category !== 'All') {
      filteredPosts = filteredPosts.filter((p) => p.category === params.category);
    }
    
    return {
      posts: filteredPosts,
      hasMore: false,
    };
  },

  // Jobs
  getJobs: async (params?: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      jobs: mockJobs,
      hasMore: false,
    };
  },

  // Notifications
  getNotifications: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return mockNotifications;
  },
};

