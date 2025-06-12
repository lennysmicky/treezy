'use client';

import type { User } from '@/types/user';
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  loading: boolean;
  language: string; // 'en' or 'fr'
  setLanguage: (lang: string) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguageState] = useState('en'); // Default to English
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem('arborealUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    const storedLanguage = localStorage.getItem('myTreeLanguage');
    if (storedLanguage && ['en', 'fr'].includes(storedLanguage)) {
      setLanguageState(storedLanguage);
    } else {
      // Set default language in localStorage if not already set
      localStorage.setItem('myTreeLanguage', 'en');
    }
    setLoading(false);
  }, []);

  const login = (userData: User) => {
    localStorage.setItem('arborealUser', JSON.stringify(userData));
    setUser(userData);
    router.push(userData.isAdmin ? '/admin/dashboard' : '/client/dashboard');
  };

  const logout = () => {
    localStorage.removeItem('arborealUser');
    setUser(null);
    router.push('/auth/login');
  };

  const setLanguage = (lang: string) => {
    if (['en', 'fr'].includes(lang)) {
      localStorage.setItem('myTreeLanguage', lang);
      setLanguageState(lang);
       // Optionally, force a re-render or reload if needed, though context update should suffice
      // router.refresh(); // This might be too disruptive
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, language, setLanguage }}>
      {children}
    </AuthContext.Provider>
  );
};
