/**
 * useFeedPosts Hook
 * Fetches and manages paginated feed posts with caching
 */

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';

export interface FeedFilters {
  category?: string;
  location?: string;
  sort?: 'recent' | 'nearby' | 'top';
  cursor?: string;
  limit?: number;
}

export interface FeedPost {
  id: string;
  media: Array<{
    id: string;
    uri: string;
    type: 'image' | 'video';
    thumbnail?: string;
  }>;
  userName: string;
  userAvatarUrl?: string;
  location: string;
  city?: string;
  category: string;
  badge: 'diamond' | 'gold' | 'silver' | 'bronze';
  postedAt: string;
  distance?: number;
}

interface FeedResponse {
  posts: FeedPost[];
  nextCursor?: string;
  hasMore: boolean;
}

import { postsApi } from '../utils/api';

const fetchPosts = async (filters: FeedFilters): Promise<FeedResponse> => {
  try {
    const response = await postsApi.getPosts({
      category: filters.category,
      sort: filters.sort,
      cursor: filters.cursor,
      limit: filters.limit,
      latitude: filters.location ? undefined : undefined, // Add location if needed
      longitude: filters.location ? undefined : undefined,
    });

    // Transform API response to FeedPost format
    const posts: FeedPost[] = response.posts.map((post: any) => ({
      id: post.id,
      media: post.media.map((m: any) => ({
        id: m.id,
        uri: m.url,
        type: m.type,
        thumbnail: m.thumbnailUrl,
      })),
      userName: post.userName,
      userAvatarUrl: post.userAvatarUrl,
      location: post.location,
      city: post.city,
      category: post.category,
      badge: post.badge,
      postedAt: post.postedAt,
      distance: post.distance,
    }));

    return {
      posts,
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
      return { posts: [], hasMore: false };
    }
    // Handle network errors - don't log every single one to avoid spam
    if (
      errorMsg.toLowerCase().includes('network') ||
      errorMsg.toLowerCase().includes('failed to fetch') ||
      errorMsg.toLowerCase().includes('network request failed')
    ) {
      // Re-throw but don't log to console (will be handled by hook)
      throw new Error('Network request failed');
    }
    // Only log non-network errors
    if (!errorMsg.toLowerCase().includes('network')) {
      console.error('[useFeedPosts] Error fetching posts:', errorMsg);
    }
    throw error;
  }
};

export const useFeedPosts = (filters: FeedFilters) => {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | undefined>(undefined);

  const cacheRef = useRef<Map<string, FeedResponse>>(new Map());
  const hasLoadedRef = useRef(false);
  const previousFiltersRef = useRef<string>('');
  const isLoadingRef = useRef(false);
  const isLoadingMoreRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastFetchTimeRef = useRef<number>(0);
  const consecutiveFailuresRef = useRef<number>(0);
  const lastErrorTimeRef = useRef<number>(0);

  // Memoize filter values to prevent unnecessary re-renders
  const filterCategory = filters.category;
  const filterLocation = filters.location;
  const filterSort = filters.sort;
  const filterLimit = filters.limit || 10;

  // Create a stable filter key for comparison
  // Normalize undefined values to null for consistent stringification
  const filterKey = useMemo(
    () => JSON.stringify({ 
      category: filterCategory || null, 
      location: filterLocation || null, 
      sort: filterSort || null 
    }),
    [filterCategory, filterLocation, filterSort]
  );

  const loadPosts = useCallback(
    async (reset = false) => {
      // Prevent multiple simultaneous loads using refs
      if (isLoadingRef.current && reset) {
        return;
      }

      // Throttle: Don't fetch if last fetch was less than 2 seconds ago
      const now = Date.now();
      if (now - lastFetchTimeRef.current < 2000 && reset) {
        return;
      }

      // If we've had recent failures, implement exponential backoff
      if (consecutiveFailuresRef.current > 0) {
        const timeSinceLastError = now - lastErrorTimeRef.current;
        const backoffDelay = Math.min(1000 * Math.pow(2, consecutiveFailuresRef.current - 1), 30000); // Max 30 seconds
        
        if (timeSinceLastError < backoffDelay) {
          return; // Still in backoff period
        }
      }

      // If we've had too many consecutive failures, stop trying (only for initial load)
      if (consecutiveFailuresRef.current >= 5 && reset) {
        setError(new Error('Unable to connect. Please check your network connection.'));
        setLoading(false);
        isLoadingRef.current = false;
        return;
      }

      // Cancel any ongoing request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new AbortController for this request
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      if (reset) {
        setPosts([]);
        setCursor(undefined);
        setHasMore(true);
        setLoading(true);
        isLoadingRef.current = true;
        lastFetchTimeRef.current = now;
      } else {
        if (isLoadingMoreRef.current) {
          return;
        }
        setLoadingMore(true);
        isLoadingMoreRef.current = true;
      }

      setError(null);

      try {
        const currentCursor = reset ? undefined : cursor;
        const cacheKey = JSON.stringify({
          category: filterCategory || null,
          location: filterLocation || null,
          sort: filterSort || null,
          cursor: currentCursor || null,
        });

        // Check cache first (only for reset, not for load more)
        if (reset && cacheRef.current.has(cacheKey)) {
          const cached = cacheRef.current.get(cacheKey)!;
          setPosts(cached.posts);
          setCursor(cached.nextCursor);
          setHasMore(cached.hasMore);
          setLoading(false);
          isLoadingRef.current = false;
          return;
        }

        const response = await fetchPosts({
          category: filterCategory,
          location: filterLocation,
          sort: filterSort,
          cursor: currentCursor,
          limit: filterLimit,
        });

        // Check if request was aborted
        if (abortController.signal.aborted) {
          return;
        }

        // Cache response
        cacheRef.current.set(cacheKey, response);

        if (reset) {
          setPosts(response.posts);
        } else {
          setPosts((prev) => [...prev, ...response.posts]);
        }

        setCursor(response.nextCursor);
        setHasMore(response.hasMore);
        
        // Reset failure count on success
        consecutiveFailuresRef.current = 0;
        lastFetchTimeRef.current = now;
      } catch (err) {
        // Don't set error if request was aborted
        if (abortController.signal.aborted) {
          return;
        }

        // Increment failure count
        consecutiveFailuresRef.current += 1;
        lastErrorTimeRef.current = Date.now();

        // Handle network errors gracefully
        const errorMessage = err instanceof Error ? err.message : 'Failed to load posts';
        if (
          errorMessage.includes('network') || 
          errorMessage.includes('Network') || 
          errorMessage.includes('failed to fetch') ||
          errorMessage.includes('Network request failed')
        ) {
          // Only set error on first failure or if we have no posts
          if (posts.length === 0 || consecutiveFailuresRef.current === 1) {
            setError(new Error('Network error. Please check your connection.'));
          }
          // Don't retry immediately on network errors - the backoff will handle it
        } else {
          setError(err instanceof Error ? err : new Error('Failed to load posts'));
        }
      } finally {
        // Only update state if request wasn't aborted
        if (!abortController.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
          isLoadingRef.current = false;
          isLoadingMoreRef.current = false;
        }
      }
    },
    [filterCategory, filterLocation, filterSort, filterLimit, cursor, posts.length]
  );

  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore && !loading && !isLoadingMoreRef.current) {
      loadPosts(false);
    }
  }, [loadingMore, hasMore, loading, loadPosts]);

  const refresh = useCallback(() => {
    loadPosts(true);
  }, [loadPosts]);

  // Only fetch when filter values actually change (not when cursor changes)
  useEffect(() => {
    // Check if filters have actually changed
    if (previousFiltersRef.current === filterKey && hasLoadedRef.current) {
      return; // Filters haven't changed, skip fetch
    }

    // Reset failure count when filters change (user is trying something new)
    consecutiveFailuresRef.current = 0;
    // Clear cache when filters change to ensure fresh data
    cacheRef.current.clear();
    previousFiltersRef.current = filterKey;
    hasLoadedRef.current = true;
    loadPosts(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]); // Only depend on filterKey, not loadPosts

  // Cleanup: abort any pending requests when component unmounts
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    posts,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    refresh,
  };
};

