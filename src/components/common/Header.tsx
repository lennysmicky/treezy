
'use client';

import type { FC } from 'react';
import Link from 'next/link';
import Logo from './Logo';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Home, Leaf, BarChart3, UserCircle, LogIn, LogOut, Settings, ShieldCheck, ClipboardList } from 'lucide-react';

const Header: FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-card shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Logo />
        <nav className="flex items-center space-x-1 sm:space-x-2 md:space-x-4">
          <Button variant="ghost" asChild>
            <Link href="/" className="flex items-center space-x-1">
              <Home size={18} /> <span className="hidden md:inline">Home</span>
            </Link>
          </Button>
          {user && (
            <>
              <Button variant="ghost" asChild>
                <Link href="/client/dashboard" className="flex items-center space-x-1">
                  <BarChart3 size={18} /> <span className="hidden md:inline">Dashboard</span>
                </Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/client/trees" className="flex items-center space-x-1">
                  <Leaf size={18} /> <span className="hidden md:inline">My Trees</span>
                </Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/client/statistics" className="flex items-center space-x-1">
                  <ClipboardList size={18} /> <span className="hidden md:inline">Statistics</span>
                </Link>
              </Button>
            </>
          )}
          {user?.isAdmin && (
             <Button variant="ghost" asChild>
                <Link href="/admin/dashboard" className="flex items-center space-x-1">
                  <ShieldCheck size={18} /> <span className="hidden md:inline">Admin</span>
                </Link>
              </Button>
          )}
          {user ? (
            <>
              <Button variant="ghost" asChild>
                <Link href="/client/profile" className="flex items-center space-x-1">
                  <UserCircle size={18} /> <span className="hidden md:inline">Profile</span>
                </Link>
              </Button>
              <Button variant="ghost" onClick={logout} className="flex items-center space-x-1">
                <LogOut size={18} /> <span className="hidden md:inline">Logout</span>
              </Button>
            </>
          ) : (
            <Button variant="default" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Link href="/auth/login" className="flex items-center space-x-1">
                <LogIn size={18} /> <span>Login</span>
              </Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
