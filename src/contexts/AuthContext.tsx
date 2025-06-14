
'use client';

import type { User } from '@/types/user';
import React, { createContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { mockUserMessages, initialMockAdminUsersData } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast'; // Import useToast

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
  const { toast } = useToast(); // Initialize toast

  const refreshUnreadMessages = useCallback(() => {
    if (!user) {
      setUnreadMessagesCount(0);
      return;
    }
    let count = 0;
    if (user.isAdmin) {
      count = mockUserMessages.filter(msg => msg.receiverId === 'admin' && !msg.isReadByReceiver).length;
    } else {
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
    refreshUnreadMessages();
    const intervalId = setInterval(() => {
      refreshUnreadMessages();
    }, 5000);
    return () => clearInterval(intervalId);
  }, [user, refreshUnreadMessages]);


  const login = (userData: User) => {
    try {
      localStorage.setItem('arborealUser', JSON.stringify(userData));
    } catch (e) {
      console.error("Error saving user data to localStorage:", e);
      toast({
        title: "Attention : Problème de stockage",
        description: "Impossible de sauvegarder toutes les données du profil. L'image est peut-être trop volumineuse.",
        variant: "destructive",
      });
    }
    setUser(userData);

    const userIndexInMock = initialMockAdminUsersData.findIndex(u => u.id === userData.id || u.email === userData.email);
    if (userIndexInMock !== -1) {
        initialMockAdminUsersData[userIndexInMock].name = userData.name || initialMockAdminUsersData[userIndexInMock].name;
        initialMockAdminUsersData[userIndexInMock].avatarUrl = userData.avatarUrl || initialMockAdminUsersData[userIndexInMock].avatarUrl;
        initialMockAdminUsersData[userIndexInMock].email = userData.email || initialMockAdminUsersData[userIndexInMock].email;
    }
    
    if (!router.pathname || (router.pathname !== '/admin/dashboard' && router.pathname !== '/client/dashboard')) {
        router.push(userData.isAdmin ? '/admin/dashboard' : '/client/dashboard');
    }
  };

  const logout = () => {
    localStorage.removeItem('arborealUser');
    setUser(null);
    setUnreadMessagesCount(0);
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
