import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import { useAuth } from './AuthContext';

interface NotifState {
  unreadCount: number;
  refresh: () => void;
}

const NotifContext = createContext<NotifState>({ unreadCount: 0, refresh: () => {} });

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const data = await api.get<{ count: number }>('/notifications/unread-count');
      setUnreadCount(data.count || 0);
    } catch {}
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) { setUnreadCount(0); return; }
    refresh();
    const timer = setInterval(refresh, 30000);
    return () => clearInterval(timer);
  }, [isLoggedIn, refresh]);

  return (
    <NotifContext.Provider value={{ unreadCount, refresh }}>
      {children}
    </NotifContext.Provider>
  );
}

export const useNotif = () => useContext(NotifContext);
