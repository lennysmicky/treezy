
'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { TreePine, Mail, ArrowLeft } from 'lucide-react';

const translations = {
  en: {
    title: "Forgot Your Password?",
    description: "Enter your email address and we'll send you a link to reset your password (simulation).",
    emailLabel: "Email Address",
    emailPlaceholder: "you@example.com",
    sendResetLinkButton: "Send Reset Link",
    backToLoginLink: "Back to Login",
    successMessageTitle: "Reset Link Sent (Simulated)",
    successMessageDescription: "If an account exists for this email, a password reset link has been sent.",
    errorMessage: "Please enter a valid email address.",
  },
  fr: {
    title: "Mot de passe oublié ?",
    description: "Entrez votre adresse e-mail et nous vous enverrons un lien pour réinitialiser votre mot de passe (simulation).",
    emailLabel: "Adresse E-mail",
    emailPlaceholder: "vous@exemple.com",
    sendResetLinkButton: "Envoyer le lien de réinitialisation",
    backToLoginLink: "Retour à la connexion",
    successMessageTitle: "Lien de réinitialisation envoyé (Simulation)",
    successMessageDescription: "Si un compte existe pour cet e-mail, un lien de réinitialisation de mot de passe a été envoyé.",
    errorMessage: "Veuillez entrer une adresse e-mail valide.",
  }
};

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const { language } = useAuth();
  const { toast } = useToast();
  const [error, setError] = useState('');

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !/\S+@\S+\.\S+/.test(email)) {
      setError(t('errorMessage'));
      return;
    }
    // Simulate sending email
    toast({
      title: t('successMessageTitle'),
      description: t('successMessageDescription'),
    });
    setEmail(''); // Clear field after "sending"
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
              <Label htmlFor="email" className="flex items-center">
                <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                {t('emailLabel')}
              </Label>
              <Input
                id="email"
                type="email"
                placeholder={t('emailPlaceholder')}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={error ? 'border-destructive' : ''}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
              {t('sendResetLinkButton')}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="text-center text-sm">
          <Link href="/auth/login" className="font-medium text-primary hover:underline flex items-center">
            <ArrowLeft className="mr-1 h-4 w-4" /> {t('backToLoginLink')}
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
