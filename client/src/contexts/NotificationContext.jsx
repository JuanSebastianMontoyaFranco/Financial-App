import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { apiRequest } from 'services/apiClient';
import useAuth from 'hooks/useAuth';

export const NotificationContext = createContext({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  refreshNotifications: async () => {},
  markAsRead: async () => {},
  markAllAsRead: async () => {}
});

export default function NotificationProvider({ children }) {
  const { token, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated || !token) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    setIsLoading(true);
    try {
      const [notificationList, unread] = await Promise.all([
        apiRequest('/notifications/list', { token }),
        apiRequest('/notifications/unread-count', { token })
      ]);

      setNotifications(Array.isArray(notificationList) ? notificationList : []);
      setUnreadCount(Number(unread?.count ?? 0));
    } catch (error) {
      console.error(error);
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, token]);

  const markAsRead = useCallback(
    async (notificationId) => {
      if (!token) return;

      try {
        const updated = await apiRequest(`/notifications/read/${notificationId}`, {
          method: 'PUT',
          token
        });

        setNotifications((current) =>
          current.map((item) =>
            String(item.id) === String(notificationId) ? { ...item, readAt: updated.readAt, isRead: true } : item
          )
        );
        setUnreadCount((current) => Math.max(0, current - 1));
        return updated;
      } catch (error) {
        console.error(error);
        return null;
      }
    },
    [token]
  );

  const markAllAsRead = useCallback(async () => {
    if (!token) return;

    try {
      await apiRequest('/notifications/read-all', {
        method: 'PUT',
        token
      });

      setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt ?? new Date().toISOString(), isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error(error);
    }
  }, [token]);

  useEffect(() => {
    refreshNotifications();
  }, [refreshNotifications]);

  useEffect(() => {
    if (!token) return undefined;
    const interval = setInterval(() => {
      refreshNotifications();
    }, 60000);

    return () => clearInterval(interval);
  }, [refreshNotifications, token]);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      isLoading,
      refreshNotifications,
      markAsRead,
      markAllAsRead
    }),
    [notifications, unreadCount, isLoading, refreshNotifications, markAsRead, markAllAsRead]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

NotificationProvider.propTypes = {
  children: PropTypes.node
};

export function useNotifications() {
  return useContext(NotificationContext);
}
