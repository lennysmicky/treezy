
'use client';

import type { FC } from 'react';
import Link from 'next/link';
import Logo from './Logo';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Home, Leaf, BarChart3, UserCircle, LogIn, LogOut, ShieldCheck, ClipboardList, Menu, Languages, MessageSquare } from 'lucide-react'; 
import { usePathname } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Sheet, SheetTrigger, SheetContent, SheetTitle } from '@/components/ui/sheet'; 
import { useIsMobile } from '@/hooks/use-mobile';
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Badge } from '@/components/ui/badge'; // Added Badge import

const translations = {
  en: {
    home: "Home",
    dashboard: "Dashboard",
    myTrees: "My Trees",
    statistics: "Statistics",
    messages: "Messages", 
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
    messages: "Messages", 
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
  const { user, logout, language, setLanguage, loading: authLoading, unreadMessagesCount } = useAuth();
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
    const baseLinkClass = isSheetContext ? "w-full justify-start py-3 px-2 text-base" : "text-sm";
    
    type NavEntryType = 
      | { type: 'link', key: string, href: string, icon: React.ReactNode, text: string, isActive: boolean, matchType?: 'exact' | 'startsWith', showBadge?: boolean }
      | { type: 'action', key: string, onClick: () => void, icon: React.ReactNode, text: string, isActive: boolean, showBadge?: boolean }
      | { type: 'loginLink', key: string, href: string, icon: React.ReactNode, text: string, isActive: boolean, showBadge?: boolean };

    const createLinkEntry = (key: string, href: string, icon: React.ReactNode, text: string, matchType: 'exact' | 'startsWith' = 'startsWith', showBadge = false) => {
      let isActive;
      if (matchType === 'exact') {
        isActive = pathname === href;
      } else {
        isActive = (href === "/" && pathname === "/") || (href !== "/" && pathname.startsWith(href));
      }
      return { key, href, icon, text, isActive, type: 'link' as const, matchType, showBadge };
    };

    const createActionEntry = (key: string, onClick: () => void, icon: React.ReactNode, text: string, showBadge = false) => {
      return { key, onClick, icon, text, isActive: false, type: 'action' as const, showBadge };
    };
    
    const navEntries: NavEntryType[] = [];

    if (pathname === '/auth/login' || pathname === '/auth/register') {
      navEntries.push(createLinkEntry("home", "/", <Home size={18} />, t('home'), 'exact'));
    }
    
    if (user) {
      navEntries.push(createLinkEntry("dashboard", "/client/dashboard", <BarChart3 size={18} />, t('dashboard'), 'exact'));
      navEntries.push(createLinkEntry("my-trees", "/client/trees", <Leaf size={18} />, t('myTrees'), 'startsWith'));
      navEntries.push(createLinkEntry("statistics", "/client/statistics", <ClipboardList size={18} />, t('statistics'), 'exact'));
      if (!user.isAdmin) {
        navEntries.push(createLinkEntry("messages", "/client/messages", <MessageSquare size={18} />, t('messages'), 'exact', true)); // Show badge for client messages
      }
    }

    if (user?.isAdmin) {
      navEntries.push(createLinkEntry("admin", "/admin/dashboard", <ShieldCheck size={18} />, t('admin'), 'startsWith', true)); // Show badge for admin section (implies messages)
    }

    if (user) {
      navEntries.push(createLinkEntry("profile", "/client/profile", <UserCircle size={18} />, t('profile'), 'exact'));
      navEntries.push(createActionEntry("logout", logout, <LogOut size={18} />, t('logout')));
    } else {
      const onAuthPageForLoginButton = pathname.startsWith('/auth/'); 
      if (pathname === '/' || !onAuthPageForLoginButton) { 
        const loginHref = "/auth/login";
        const isLoginActive = pathname === loginHref;
        navEntries.push({ 
            key: "login", 
            href: loginHref, 
            icon: <LogIn size={18} />, 
            text: t('login'), 
            isActive: isLoginActive, 
            type: 'loginLink' as const,
            showBadge: false
        });
      }
    }

    return navEntries.map(entry => {
      const defaultVariant = "ghost";
      const activeVariant = "secondary";
      const hasBadge = entry.showBadge && unreadMessagesCount > 0;

      const content = (
        <>
          {entry.icon} 
          <span>{entry.text}</span>
          {hasBadge && !isSheetContext && <Badge variant="destructive" className="ml-1.5 h-4 px-1.5 text-xs">{unreadMessagesCount}</Badge>}
          {hasBadge && isSheetContext && <Badge variant="destructive" className="absolute right-2 top-1/2 -translate-y-1/2 h-5 px-1.5">{unreadMessagesCount}</Badge>}
        </>
      );

      if (entry.type === 'link') {
        return (
          <Button 
            variant={entry.isActive ? activeVariant : defaultVariant} 
            asChild 
            key={entry.key} 
            className={cn(baseLinkClass, {'font-semibold text-primary': entry.isActive && !isSheetContext}, "relative")}
          >
            <Link href={entry.href} className="flex items-center space-x-2">
              {content}
            </Link>
          </Button>
        );
      } else if (entry.type === 'action') {
        return (
          <Button 
            variant={defaultVariant} 
            onClick={entry.onClick} 
            key={entry.key} 
            className={cn(baseLinkClass, "flex items-center space-x-2 relative")}
          >
            {content}
          </Button>
        );
      } else if (entry.type === 'loginLink') {
        let loginButtonVariant: "default" | "secondary" | "ghost";
        if (entry.isActive) { 
            loginButtonVariant = activeVariant;
        } else {
            loginButtonVariant = isSheetContext ? defaultVariant : "default"; 
        }
        
        return (
             <Button 
                variant={loginButtonVariant} 
                asChild 
                key={entry.key} 
                className={cn(
                    baseLinkClass, 
                    {'font-semibold text-primary': entry.isActive && !isSheetContext && loginButtonVariant === 'secondary'},
                    loginButtonVariant === 'default' && !isSheetContext && 'bg-primary text-primary-foreground hover:bg-primary/90',
                    "relative"
                )}
            >
                <Link href={entry.href} className="flex items-center space-x-2">
                 {content}
                </Link>
            </Button>
        );
      }
      return null;
    });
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
            <SheetTitle className="sr-only">{t('openMenu')}</SheetTitle>
             <div className="mb-6 px-2">
                <Logo />
            </div>
            <nav className="flex flex-col space-y-1 flex-grow">
              {getNavLinks(true).map((linkComponent, index) => {
                if (linkComponent && React.isValidElement(linkComponent)) {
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
