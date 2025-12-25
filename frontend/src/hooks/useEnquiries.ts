/**
 * useEnquiries Hook
 * Fetches and manages enquiries for the current user's posts
 */

import { useState, useEffect, useCallback } from 'react';
import { enquiriesApi } from '../utils/api';

export interface Enquiry {
  id: string;
  userName: string;
  userAvatarUrl?: string;
  message: string;
  postTitle: string;
  postThumbnail?: string;
  timestamp: string;
  status: 'pending' | 'accepted' | 'rejected';
  isUnread?: boolean;
  lastMessage?: string;
  messageCount?: number;
  postId: string;
  isSent?: boolean; // Whether this enquiry was sent by the current user
}

export const useEnquiries = () => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEnquiries = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Get all enquiries (both sent and received) so both users can see the conversation
      let allEnquiriesResponse;
      try {
        allEnquiriesResponse = await enquiriesApi.getAllEnquiries();
      } catch (enquiriesError: any) {
        const errorMsg = enquiriesError?.message || '';
        // If auth error or route not found, set empty array and return early
        if (
          errorMsg.toLowerCase().includes('auth') ||
          errorMsg.toLowerCase().includes('401') ||
          errorMsg.toLowerCase().includes('403') ||
          errorMsg.toLowerCase().includes('route not found') ||
          errorMsg.toLowerCase().includes('404')
        ) {
          setEnquiries([]);
          setLoading(false);
          return;
        }
        throw enquiriesError;
      }

      // Transform enquiries to the expected format
      const allEnquiries: Enquiry[] = (allEnquiriesResponse?.enquiries || []).map((enq: any) => ({
        id: enq.id,
        userName: enq.otherUser?.name || 'Unknown',
        userAvatarUrl: enq.otherUser?.avatarUrl,
        message: enq.message,
        postTitle: enq.postCategory || 'Post',
        postThumbnail: enq.postThumbnail,
        timestamp: enq.createdAt,
        status: (enq.status || 'pending') as 'pending' | 'accepted' | 'rejected',
        isUnread: !enq.read,
        lastMessage: enq.message,
        messageCount: 1, // Update based on your backend
        postId: enq.postId,
        isSent: enq.isSent, // Track if this enquiry was sent by current user
      }));

      setEnquiries(allEnquiries);
    } catch (err: any) {
      const errorMsg = err?.message || 'Failed to fetch enquiries';
      // Handle 404, auth errors gracefully - don't show errors
      if (
        errorMsg.toLowerCase().includes('route not found') ||
        errorMsg.toLowerCase().includes('404') ||
        errorMsg.toLowerCase().includes('auth') ||
        errorMsg.toLowerCase().includes('401') ||
        errorMsg.toLowerCase().includes('403')
      ) {
        // For route not found or auth errors, just set empty array
        setEnquiries([]);
        setError(null);
      } else {
        setError(errorMsg);
        console.error('Error fetching enquiries:', err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const refresh = useCallback(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const unreadCount = enquiries.filter(e => e.isUnread).length;
  const totalCount = enquiries.length;

  return {
    enquiries,
    loading,
    error,
    refresh,
    unreadCount,
    totalCount,
  };
};

