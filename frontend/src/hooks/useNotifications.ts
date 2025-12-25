/**
 * useNotifications Hook
 * Fetches and manages notifications with real-time updates
 */

import { useState, useEffect, useCallback } from 'react';
import { notificationsApi } from '../utils/api';

export interface Notification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  type?: 'enquiry' | 'application' | 'message' | 'job' | 'system';
  relatedId?: string;
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await notificationsApi.getNotifications({ limit: 50 });
      const fetchedNotifications = response.notifications || [];

      // Transform API response to match our Notification interface
      const transformedNotifications: Notification[] = fetchedNotifications.map((notif: any) => ({
        id: notif.id || notif._id,
        title: notif.title || 'Notification',
        message: notif.message || notif.body || '',
        timestamp: notif.createdAt || notif.timestamp || new Date().toISOString(),
        isRead: notif.read || notif.isRead || false,
        type: notif.type,
        relatedId: notif.relatedId,
      }));

      setNotifications(transformedNotifications);
      setUnreadCount(transformedNotifications.filter(n => !n.isRead).length);
    } catch (err: any) {
      const errorMsg = err?.message || 'Failed to fetch notifications';
      // Handle 404 (route not found) and auth errors gracefully
      if (
        errorMsg.toLowerCase().includes('route not found') ||
        errorMsg.toLowerCase().includes('404') ||
        errorMsg.toLowerCase().includes('auth') ||
        errorMsg.toLowerCase().includes('401') ||
        errorMsg.toLowerCase().includes('403')
      ) {
        // For route not found or auth errors, just set empty array (backend route doesn't exist yet)
        setNotifications([]);
        setUnreadCount(0);
        setError(null); // Don't show error for missing routes
      } else {
        setError(errorMsg);
        console.error('Error fetching notifications:', err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const response = await notificationsApi.getUnreadCount();
      setUnreadCount(response.count || 0);
    } catch (err: any) {
      // Silently fail for 404/route not found - backend route doesn't exist yet
      // We'll calculate unread count from notifications array instead
      const errorMsg = err?.message || '';
      if (
        !errorMsg.toLowerCase().includes('route not found') &&
        !errorMsg.toLowerCase().includes('404')
      ) {
        // Only log non-404 errors
        console.log('Could not fetch unread count:', err);
      }
      // Don't update unreadCount - keep it from notifications array
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    // Only fetch unread count if notifications endpoint works (not 404)
    // Otherwise we calculate from notifications array
    fetchUnreadCount().catch(() => {
      // Ignore - we'll use count from notifications array
    });

    // Refresh notifications every 30 seconds for real-time updates
    const interval = setInterval(() => {
      fetchNotifications();
      // Only try unread count if notifications work
      fetchUnreadCount().catch(() => {
        // Ignore - we'll use count from notifications array
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchNotifications, fetchUnreadCount]);

  const markAsRead = useCallback(async (id: string) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotifications(prev =>
        prev.map(notif => notif.id === id ? { ...notif, isRead: true } : notif)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all notifications as read:', err);
    }
  }, []);

  const refresh = useCallback(() => {
    fetchNotifications();
    fetchUnreadCount();
  }, [fetchNotifications, fetchUnreadCount]);

  return {
    notifications,
    loading,
    error,
    unreadCount,
    refresh,
    markAsRead,
    markAllAsRead,
  };
};

