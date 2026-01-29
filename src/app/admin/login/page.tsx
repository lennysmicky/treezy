
'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import type { User } from '@/types/user';
import { Shield } from 'lucide-react';
import { initialMockAdminUsersData } from '@/lib/mockData';
import { useRouter } from 'next/navigation';

// Translations specific to admin login
const translations = {
  en: {
    title: "Admin Login",
    description: "Enter your administrator credentials to access the dashboard.",
    emailLabel: "Email",
    emailPlaceholder: "admin@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "••••••••",
    forgotPasswordLink: "Forgot Password?",
    loginButton: "Login as Admin",
    errorMessage: "Invalid credentials or not an administrator.",
    notAdminError: "Access denied. You are not an administrator.",
    backToHome: "Back to Homepage"
  },
  fr: {
    title: "Connexion Admin",
    description: "Entrez vos identifiants administrateur pour accéder au tableau de bord.",
    emailLabel: "Email",
    emailPlaceholder: "admin@example.com",
    passwordLabel: "Mot de passe",
    passwordPlaceholder: "••••••••",
    forgotPasswordLink: "Mot de passe oublié ?",
    loginButton: "Connexion Admin",
    errorMessage: "Identifiants invalides ou vous n'êtes pas administrateur.",
    notAdminError: "Accès refusé. Vous n'êtes pas un administrateur.",
    backToHome: "Retour à l'accueil"
  }
};

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, language } = useAuth();
  const [error, setError] = useState('');
  const router = useRouter();

  const t = useCallback((key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    return translationSet[key] || translations.en[key];
  }, [language]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Using the same credentials logic, but will add an admin check
    const mockUserCredentials = [
      { email: 'user@example.com', password: 'password', isAdmin: false, id: 'user@example.com', name: 'Test User', avatarUrl: 'https://placehold.co/100x100.png' },
      { email: 'admin@example.com', password: 'password', isAdmin: true, id: 'admin@example.com', name: 'Admin User', avatarUrl: 'https://placehold.co/100x100.png' },
      { email: 'charlie@example.com', password: 'password', isAdmin: false, id: '3', name: 'Charlie Brown', avatarUrl: 'https://placehold.co/100x100.png'}
    ];

    const foundUserCredential = mockUserCredentials.find(u => u.email === email && u.password === password);

    if (foundUserCredential) {
      // Check if user is actually an admin
      if (!foundUserCredential.isAdmin) {
        setError(t('notAdminError'));
        return;
      }

      const userWithStatus = initialMockAdminUsersData.find(u => u.email === email);

      if (userWithStatus && userWithStatus.status === 'Suspended') {
        router.push('/auth/suspended');
        return;
      }

      const userToLogin: User = {
        id: foundUserCredential.id,
        email: foundUserCredential.email,
        name: foundUserCredential.name,
        isAdmin: foundUserCredential.isAdmin,
        avatarUrl: foundUserCredential.avatarUrl,
      };
      login(userToLogin);
      router.push('/admin/dashboard'); // Explicitly redirect to admin dashboard

    } else {
      setError(t('errorMessage'));
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-200px)] py-12">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <Shield className="mx-auto h-12 w-12 text-primary mb-2" />
          <CardTitle className="text-3xl font-headline">{t('title')}</CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">{t('emailLabel')}</Label>
              <Input
                id="email"
                type="email"
                placeholder={t('emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t('passwordLabel')}</Label>
                <Link
                  href="/auth/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  {t('forgotPasswordLink')}
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                placeholder={t('passwordPlaceholder')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-sm text-destructive text-center">{error}</p>}
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              {t('loginButton')}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="text-center text-sm">
           <Link href="/" className="font-medium text-primary hover:underline">
              {t('backToHome')}
            </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
