
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import type { User } from '@/types/user';
import { TreePine } from 'lucide-react';
import { initialMockAdminUsersData } from '@/lib/mockData'; // Import user data with status
import { useRouter } from 'next/navigation'; // Import useRouter

const translations = {
  en: {
    title: "Login to My Tree",
    description: "Enter your credentials to access your account.",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "••••••••",
    forgotPasswordLink: "Forgot Password?",
    loginButton: "Login",
    noAccountPrompt: "Don't have an account?",
    signUpLink: "Sign up",
    errorMessage: "Invalid email or password.",
    // accountSuspendedError: "Your account is currently suspended. Please contact administration.", // Removed, handled by redirect
  },
  fr: {
    title: "Connexion à My Tree",
    description: "Entrez vos identifiants pour accéder à votre compte.",
    emailLabel: "Email",
    emailPlaceholder: "vous@exemple.com",
    passwordLabel: "Mot de passe",
    passwordPlaceholder: "••••••••",
    forgotPasswordLink: "Mot de passe oublié ?",
    loginButton: "Se connecter",
    noAccountPrompt: "Vous n'avez pas de compte ?",
    signUpLink: "S'inscrire",
    errorMessage: "Identifiants invalides.",
    // accountSuspendedError: "Votre compte est suspendu. Veuillez adresser un message à l'administration.", // Removed
  }
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, language } = useAuth();
  const [error, setError] = useState('');
  const router = useRouter(); // Initialize router

  const t = (key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Mock users for login (simplified)
    const mockUserCredentials = [
      { email: 'user@example.com', password: 'password', isAdmin: false, id: 'user@example.com', name: 'Test User' },
      { email: 'admin@example.com', password: 'password', isAdmin: true, id: 'admin@example.com', name: 'Admin User' },
      { email: 'charlie@example.com', password: 'password', isAdmin: false, id: '3', name: 'Charlie Brown'} // For testing suspended account
    ];

    const foundUserCredential = mockUserCredentials.find(u => u.email === email && u.password === password);

    if (foundUserCredential) {
      // Check status from initialMockAdminUsersData
      const userWithStatus = initialMockAdminUsersData.find(u => u.email === email);

      if (userWithStatus && userWithStatus.status === 'Suspended') {
        router.push('/auth/suspended'); // Redirect to suspended page
        return; 
      }
      
      const userToLogin: User = { 
        id: foundUserCredential.id, 
        email: foundUserCredential.email, 
        name: foundUserCredential.name, 
        isAdmin: foundUserCredential.isAdmin 
      };
      login(userToLogin);

    } else {
      setError(t('errorMessage'));
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-200px)] py-12">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <TreePine className="mx-auto h-12 w-12 text-primary mb-2" />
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
          <p>
            {t('noAccountPrompt')}{' '}
            <Link href="/auth/register" className="font-medium text-primary hover:underline">
              {t('signUpLink')}
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
