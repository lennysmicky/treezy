
'use client';

import type { FC } from 'react';
import Link from 'next/link';
import Logo from './Logo';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Home, Leaf, BarChart3, UserCircle, LogIn, LogOut, ShieldCheck, ClipboardList } from 'lucide-react';
import { usePathname } from 'next/navigation'; // Import usePathname
import { Skeleton } from '@/components/ui/skeleton';

const translations = {
  en: {
    home: "Home",
    dashboard: "Dashboard",
    myTrees: "My Trees",
    statistics: "Statistics",
    admin: "Admin",
    profile: "Profile",
    logout: "Logout",
    login: "Login",
  },
  fr: {
    home: "Accueil",
    dashboard: "Tableau de Bord",
    myTrees: "Mes Arbres",
    statistics: "Statistiques",
    admin: "Admin",
    profile: "Profil",
    logout: "Déconnexion",
    login: "Connexion",
  }
};

const Header: FC = () => {
  const { user, logout, language, loading } = useAuth(); // Destructure loading
  const pathname = usePathname();

  const t = (key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  };

  const renderNavItems = () => {
    if (loading) {
      // Render skeleton placeholders while auth state is loading
      return (
        <>
          <Skeleton className="h-8 w-20 rounded-md" />
          <Skeleton className="h-8 w-24 rounded-md" />
          <Skeleton className="h-8 w-16 rounded-md" />
        </>
      );
    }

    // Render actual nav items once loading is false
    return (
      <>
        {!user && 
            pathname !== '/' && 
            pathname !== '/auth/login' && 
            pathname !== '/auth/forgot-password' && 
            pathname !== '/auth/register' && (
          <Button variant="ghost" asChild>
            <Link href="/" className="flex items-center space-x-1">
              <Home size={18} /> <span className="ml-1 hidden sm:inline">{t('home')}</span>
            </Link>
          </Button>
        )}
        {user && (
          <>
            <Button variant="ghost" asChild>
              <Link href="/client/dashboard" className="flex items-center space-x-1">
                <BarChart3 size={18} /> <span className="ml-1 hidden sm:inline">{t('dashboard')}</span>
              </Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="/client/trees" className="flex items-center space-x-1">
                <Leaf size={18} /> <span className="ml-1 hidden sm:inline">{t('myTrees')}</span>
              </Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="/client/statistics" className="flex items-center space-x-1">
                <ClipboardList size={18} /> <span className="ml-1 hidden sm:inline">{t('statistics')}</span>
              </Link>
            </Button>
          </>
        )}
        {user?.isAdmin && (
           <Button variant="ghost" asChild>
              <Link href="/admin/dashboard" className="flex items-center space-x-1">
                <ShieldCheck size={18} /> <span className="ml-1 hidden sm:inline">{t('admin')}</span>
              </Link>
            </Button>
        )}
        {user ? (
          <>
            <Button variant="ghost" asChild>
              <Link href="/client/profile" className="flex items-center space-x-1">
                <UserCircle size={18} /> <span className="ml-1 hidden sm:inline">{t('profile')}</span>
              </Link>
            </Button>
            <Button variant="ghost" onClick={logout} className="flex items-center space-x-1">
              <LogOut size={18} /> <span className="ml-1 hidden sm:inline">{t('logout')}</span>
            </Button>
          </>
        ) : (
          pathname !== '/auth/login' && 
          pathname !== '/auth/forgot-password' && 
          pathname !== '/auth/register' && ( 
            <Button variant="default" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Link href="/auth/login" className="flex items-center space-x-1">
                <LogIn size={18} /> <span className="ml-1 hidden sm:inline">{t('login')}</span>
              </Link>
            </Button>
          )
        )}
      </>
    );
  };

  return (
    <header className="bg-card shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Logo />
        <nav className="flex items-center space-x-1 sm:space-x-2 md:space-x-4">
          {renderNavItems()}
        </nav>
      </div>
    </header>
  );
};

export default Header;
