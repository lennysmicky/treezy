
'use client';

import type { FC } from 'react';
import Link from 'next/link';
import Logo from './Logo';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Home, Leaf, BarChart3, UserCircle, LogIn, LogOut, ShieldCheck, ClipboardList, Menu, Languages, MessageSquare } from 'lucide-react'; // Added MessageSquare
import { usePathname } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Sheet, SheetTrigger, SheetContent, SheetClose } from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const translations = {
  en: {
    home: "Home",
    dashboard: "Dashboard",
    myTrees: "My Trees",
    statistics: "Statistics",
    messages: "Messages", // Added
    admin: "Admin",
    profile: "Profile",
    logout: "Logout",
    login: "Login",
    openMenu: "Open menu",
    language: "Language",
    english: "English",
    french: "Français",
  },
  fr: {
    home: "Accueil",
    dashboard: "Tableau de Bord",
    myTrees: "Mes Arbres",
    statistics: "Statistiques",
    messages: "Messages", // Added
    admin: "Admin",
    profile: "Profil",
    logout: "Déconnexion",
    login: "Connexion",
    openMenu: "Ouvrir le menu",
    language: "Langue",
    english: "English",
    french: "Français",
  }
};

const Header: FC = () => {
  const { user, logout, language, setLanguage, loading: authLoading } = useAuth();
  const pathname = usePathname();
  const isMobile = useIsMobile();

  const t = (key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  };

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
  };

  const LanguageSelector = ({ inSheet }: { inSheet?: boolean }) => (
    <div className={cn("flex items-center", inSheet ? "w-full flex-col items-start gap-2 p-2" : "space-x-2")}>
      {!inSheet && <Languages size={18} className="text-muted-foreground" />}
      {inSheet && <label htmlFor="language-select-sheet" className="text-sm font-medium">{t('language')}:</label>}
      <Select value={language} onValueChange={handleLanguageChange}>
        <SelectTrigger id={inSheet ? "language-select-sheet" : "language-select-header"} className={cn(inSheet ? "w-full" : "w-[120px] h-9 text-xs")}>
          <SelectValue placeholder={t('language')} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="en">{t('english')}</SelectItem>
          <SelectItem value="fr">{t('french')}</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );


  const getNavLinks = (isSheetContext: boolean) => {
    const commonLinkClass = isSheetContext ? "w-full justify-start py-3 px-2 text-base" : "text-sm";
    const commonButtonVariant: "ghost" = "ghost";

    const links = [];

    if (!user && pathname !== '/') {
        links.push(
          <Button variant={commonButtonVariant} asChild key="home" className={commonLinkClass}>
            <Link href="/" className="flex items-center space-x-2">
              <Home size={18} /> <span>{t('home')}</span>
            </Link>
          </Button>
        );
    }
    
    if (user) {
      links.push(
        <Button variant={commonButtonVariant} asChild key="dashboard" className={commonLinkClass}>
          <Link href="/client/dashboard" className="flex items-center space-x-2">
            <BarChart3 size={18} /> <span>{t('dashboard')}</span>
          </Link>
        </Button>,
        <Button variant={commonButtonVariant} asChild key="my-trees" className={commonLinkClass}>
          <Link href="/client/trees" className="flex items-center space-x-2">
            <Leaf size={18} /> <span>{t('myTrees')}</span>
          </Link>
        </Button>,
        <Button variant={commonButtonVariant} asChild key="statistics" className={commonLinkClass}>
          <Link href="/client/statistics" className="flex items-center space-x-2">
            <ClipboardList size={18} /> <span>{t('statistics')}</span>
          </Link>
        </Button>
      );
      if (!user.isAdmin) { // Only show Messages link to non-admin users
        links.push(
          <Button variant={commonButtonVariant} asChild key="messages" className={commonLinkClass}>
            <Link href="/client/messages" className="flex items-center space-x-2">
              <MessageSquare size={18} /> <span>{t('messages')}</span>
            </Link>
          </Button>
        );
      }
    }


    if (user?.isAdmin) {
      links.push(
        <Button variant={commonButtonVariant} asChild key="admin" className={commonLinkClass}>
          <Link href="/admin/dashboard" className="flex items-center space-x-2">
            <ShieldCheck size={18} /> <span>{t('admin')}</span>
          </Link>
        </Button>
      );
    }

    if (user) {
      links.push(
        <Button variant={commonButtonVariant} asChild key="profile" className={commonLinkClass}>
          <Link href="/client/profile" className="flex items-center space-x-2">
            <UserCircle size={18} /> <span>{t('profile')}</span>
          </Link>
        </Button>,
        <Button variant={commonButtonVariant} onClick={logout} key="logout" className={`${commonLinkClass} flex items-center space-x-2`}>
          <LogOut size={18} /> <span>{t('logout')}</span>
        </Button>
      );
    } else {
      if (
        pathname !== '/' && 
        pathname !== '/auth/login' &&
        pathname !== '/auth/register' &&
        pathname !== '/auth/forgot-password'
      ) {
        links.push(
          <Button 
            variant={isSheetContext ? commonButtonVariant : 'default'} 
            asChild 
            key="login" 
            className={`${commonLinkClass} ${!isSheetContext ? 'bg-primary hover:bg-primary/90 text-primary-foreground' : ''}`}
          >
            <Link href="/auth/login" className="flex items-center space-x-2">
              <LogIn size={18} /> <span>{t('login')}</span>
            </Link>
          </Button>
        );
      }
    }
    return links;
  };

  const renderNavigation = () => {
    if (authLoading && isMobile === undefined) { 
      return (
        <div className="flex items-center space-x-2 md:space-x-4">
          <Skeleton className="h-8 w-20 rounded-md" /> 
          <Skeleton className="h-8 w-16 rounded-md" />
          <Skeleton className="h-8 w-20 rounded-md hidden sm:block" />
        </div>
      );
    }
    
    if (isMobile === undefined) {
      return (
         <>
          <div className="h-10 w-40 hidden md:flex items-center space-x-2"> 
            <Skeleton className="h-8 w-20 rounded-md" />
            <Skeleton className="h-8 w-16 rounded-md" />
          </div>
          <div className="h-10 w-10 md:hidden flex items-center justify-center">
            <Skeleton className="h-8 w-8 rounded-md" />
          </div>
        </>
      );
    }


    if (isMobile) {
      return (
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={t('openMenu')}>
              <Menu size={24} />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[280px] p-4 pt-10 bg-card text-card-foreground flex flex-col">
             <div className="mb-6 px-2">
                <Logo />
            </div>
            <nav className="flex flex-col space-y-1 flex-grow">
              {getNavLinks(true).map((linkComponent, index) => {
                if (React.isValidElement(linkComponent)) {
                  return (
                    <SheetClose asChild key={linkComponent.key || `sheet-link-${index}`}>
                      {linkComponent}
                    </SheetClose>
                  );
                }
                return null;
              })}
            </nav>
            <div className="mt-auto border-t pt-4">
              <LanguageSelector inSheet={true} />
            </div>
          </SheetContent>
        </Sheet>
      );
    }

    // Desktop navigation
    return (
      <div className="flex items-center space-x-1 sm:space-x-2">
        <LanguageSelector />
        <nav className="flex items-center space-x-1 sm:space-x-2">
          {getNavLinks(false)}
        </nav>
      </div>
    );
  };

  return (
    <header className="bg-card shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Logo />
        <div className="flex items-center">
          {renderNavigation()}
        </div>
      </div>
    </header>
  );
};

export default Header;
