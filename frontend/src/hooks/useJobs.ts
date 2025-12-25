/**
 * useJobs Hook
 * Fetches and manages job listings with pagination
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { Job, JobFilters } from '../types/job';
import { jobsApi } from '../utils/api';

const fetchJobs = async (filters: JobFilters): Promise<{ jobs: Job[]; nextCursor?: string; hasMore: boolean }> => {
  try {
    const response = await jobsApi.getJobs({
      category: filters.category,
      location: filters.location,
      type: filters.type,
      isRemote: filters.isRemote,
      searchQuery: filters.searchQuery,
      sort: filters.sort,
      cursor: filters.cursor,
      limit: filters.limit,
    });

    // Transform API response to Job format
    const jobs: Job[] = response.jobs.map((job: any) => ({
      id: job.id,
      title: job.title,
      category: job.category,
      location: job.location,
      isRemote: job.isRemote,
      type: job.type,
      description: job.description,
      compensation: job.compensation,
      startDate: job.startDate,
      endDate: job.endDate,
      postedBy: job.postedBy,
      postedAt: job.postedAt,
      applicationsCount: job.applicationsCount,
      isBookmarked: job.isBookmarked,
      hasApplied: job.hasApplied,
      status: job.status,
      attachments: job.attachments,
    }));

    return {
      jobs,
      nextCursor: response.nextCursor,
      hasMore: response.hasMore,
    };
  } catch (error: any) {
    const errorMsg = error?.message || '';
    // Handle 404/route not found gracefully
    if (
      errorMsg.toLowerCase().includes('route not found') ||
      errorMsg.toLowerCase().includes('404')
    ) {
      // Return empty result for missing routes
      return { jobs: [], hasMore: false };
    }
    console.error('Error fetching jobs:', error);
    throw error;
  }
};

export const useJobs = (filters: JobFilters) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | undefined>(undefined);

  const loadJobs = useCallback(async (reset = false) => {
    if (reset) {
      setJobs([]);
      setCursor(undefined);
      setHasMore(true);
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    setError(null);

    try {
      const response = await fetchJobs({
        ...filters,
        cursor: reset ? undefined : cursor,
        limit: 10,
      });

      if (reset) {
        setJobs(response.jobs);
      } else {
        setJobs((prev) => [...prev, ...response.jobs]);
      }

      setCursor(response.nextCursor);
      setHasMore(response.hasMore);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load jobs'));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters, cursor]);

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore && !loading) {
      loadJobs(false);
    }
  }, [loadingMore, hasMore, loading, loadJobs]);

  const refresh = useCallback(() => {
    loadJobs(true);
  }, [loadJobs]);

  useEffect(() => {
    loadJobs(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.category, filters.location, filters.type, filters.isRemote, filters.sort, filters.searchQuery]);

  const bookmarkJob = useCallback(async (jobId: string) => {
    // Optimistic update
    setJobs((prev) =>
      prev.map((job) =>
        job.id === jobId ? { ...job, isBookmarked: !job.isBookmarked } : job
      )
    );

    try {
      await jobsApi.bookmarkJob(jobId);
    } catch (error) {
      // Revert on error
      setJobs((prev) =>
        prev.map((job) =>
          job.id === jobId ? { ...job, isBookmarked: !job.isBookmarked } : job
        )
      );
    }
  }, []);

  return {
    jobs,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    refresh,
    bookmarkJob,
  };
};

