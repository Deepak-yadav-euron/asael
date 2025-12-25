/**
 * Job-related types and interfaces
 */

export type JobType = 'full-time' | 'part-time' | 'internship';
export type JobStatus = 'draft' | 'published' | 'closed';
export type ApplicationStatus = 'pending' | 'accepted' | 'rejected' | 'withdrawn';
export type SortOption = 'newest' | 'nearest' | 'most-applied';

export interface Job {
  id: string;
  title: string;
  category: string;
  location: string;
  isRemote?: boolean;
  type: JobType;
  description: string;
  compensation?: string;
  startDate?: string;
  endDate?: string;
  postedBy: {
    id: string;
    name: string;
    avatarUrl?: string;
  };
  postedAt: string;
  applicationsCount?: number;
  isBookmarked?: boolean;
  hasApplied?: boolean;
  applicationStatus?: ApplicationStatus;
  attachments?: Array<{
    id: string;
    url: string;
    fileName: string;
    fileType: string;
  }>;
  status: JobStatus;
}

export interface JobDraft {
  id?: string;
  title: string;
  category: string;
  location: string;
  isRemote: boolean;
  type: JobType;
  description: string;
  compensation?: string;
  startDate?: string;
  endDate?: string;
  attachments: Array<{
    id: string;
    uri: string;
    fileName: string;
    fileType: string;
  }>;
  lastSaved?: string;
}

export interface JobFilters {
  category?: string;
  location?: string;
  type?: JobType;
  isRemote?: boolean;
  searchQuery?: string;
  sort?: SortOption;
  cursor?: string;
  limit?: number;
}

export interface Application {
  id: string;
  jobId: string;
  userId: string;
  status: ApplicationStatus;
  appliedAt: string;
  message?: string;
  profileSnapshot?: Record<string, any>;
}

