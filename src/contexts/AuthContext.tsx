
'use client';

import type { User } from '@/types/user';
import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { mockUserMessages } from '@/lib/mockData'; // Import mockUserMessages

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  loading: boolean;
  language: string; 
  setLanguage: (lang: string) => void;
  unreadMessagesCount: number;
  refreshUnreadMessages: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguageState] = useState('en'); 
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const router = useRouter();

  const refreshUnreadMessages = useCallback(() => {
    if (!user) {
      setUnreadMessagesCount(0);
      return;
    }
    let count = 0;
    if (user.isAdmin) {
      count = mockUserMessages.filter(msg => msg.receiverId === 'admin' && !msg.isReadByReceiver).length;
    } else {
      // Client user only gets notifications for messages sent by 'admin' to them
      count = mockUserMessages.filter(msg => msg.receiverId === user.id && msg.senderId === 'admin' && !msg.isReadByReceiver).length;
    }
    setUnreadMessagesCount(count);
  }, [user]);

  useEffect(() => {
    const storedUser = localStorage.getItem('arborealUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    const storedLanguage = localStorage.getItem('myTreeLanguage');
    if (storedLanguage && ['en', 'fr'].includes(storedLanguage)) {
      setLanguageState(storedLanguage);
    } else {
      localStorage.setItem('myTreeLanguage', 'en');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refreshUnreadMessages(); // Initial calculation
    const intervalId = setInterval(() => {
      // This interval will periodically refresh the count.
      // Changes made in message pages will also call refreshUnreadMessages for immediate updates.
      refreshUnreadMessages();
    }, 5000); // Refresh every 5 seconds
    return () => clearInterval(intervalId);
  }, [user, refreshUnreadMessages]);


  const login = (userData: User) => {
    localStorage.setItem('arborealUser', JSON.stringify(userData));
    setUser(userData);
    // refreshUnreadMessages(); // Refresh count on login
    router.push(userData.isAdmin ? '/admin/dashboard' : '/client/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('arborealUser');
    setUser(null);
    setUnreadMessagesCount(0); // Reset count on logout
    router.push('/auth/login');
  };

  const setLanguage = (lang: string) => {
    if (['en', 'fr'].includes(lang)) {
      localStorage.setItem('myTreeLanguage', lang);
      setLanguageState(lang);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, language, setLanguage, unreadMessagesCount, refreshUnreadMessages }}>
      {children}
    </AuthContext.Provider>
  );
};
