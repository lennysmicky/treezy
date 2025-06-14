
'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Mail, Send, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { mockReactivationRequests, type ReactivationRequest } from '@/lib/mockData';

const translations = {
  en: {
    pageTitle: "Request Account Reactivation",
    pageDescription: "Please provide your email and a brief message to request reactivation of your account.",
    emailLabel: "Your Email Address",
    emailPlaceholder: "you@example.com",
    messageLabel: "Your Message",
    messagePlaceholder: "Please explain why your account should be reactivated...",
    sendRequestButton: "Send Reactivation Request",
    backToLoginLink: "Back to Login",
    requestSentTitle: "Request Sent",
    requestSentDescription: "Your reactivation request has been sent. Administration will review it shortly.",
    errorMessage: "Please fill in all fields.",
    emailValidationError: "Please enter a valid email address.",
  },
  fr: {
    pageTitle: "Demande de Réactivation de Compte",
    pageDescription: "Veuillez fournir votre e-mail et un bref message pour demander la réactivation de votre compte.",
    emailLabel: "Votre Adresse E-mail",
    emailPlaceholder: "vous@exemple.com",
    messageLabel: "Votre Message",
    messagePlaceholder: "Veuillez expliquer pourquoi votre compte devrait être réactivé...",
    sendRequestButton: "Envoyer la Demande de Réactivation",
    backToLoginLink: "Retour à la Connexion",
    requestSentTitle: "Demande Envoyée",
    requestSentDescription: "Votre demande de réactivation a été envoyée. L'administration l'examinera sous peu.",
    errorMessage: "Veuillez remplir tous les champs.",
    emailValidationError: "Veuillez entrer une adresse e-mail valide.",
  }
};

export default function RequestReactivationPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const { language } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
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
    if (!email || !message) {
      setError(t('errorMessage'));
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError(t('emailValidationError'));
      return;
    }

    const newRequest: ReactivationRequest = {
      id: Date.now().toString(),
      email,
      message,
      requestedAt: new Date().toISOString(),
      status: 'pending',
    };
    mockReactivationRequests.push(newRequest);
    console.log("[RequestReactivationPage] Reactivation Request added to mockData:", JSON.stringify(newRequest));
    console.log("[RequestReactivationPage] Current mockReactivationRequests:", JSON.stringify(mockReactivationRequests));

    toast({
      title: t('requestSentTitle'),
      description: t('requestSentDescription'),
    });
    setTimeout(() => {
      router.push('/auth/login');
    }, 2000);
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-200px)] py-12">
      <Card className="w-full max-w-lg shadow-2xl">
        <CardHeader className="text-center">
          <Send className="mx-auto h-12 w-12 text-primary mb-2" />
          <CardTitle className="text-3xl font-headline">{t('pageTitle')}</CardTitle>
          <CardDescription>{t('pageDescription')}</CardDescription>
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
                className={error.includes('email') || error === t('errorMessage') && !email ? 'border-destructive' : ''}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="message" className="flex items-center">
                <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                {t('messageLabel')}
              </Label>
              <Textarea
                id="message"
                placeholder={t('messagePlaceholder')}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={5}
                className={error === t('errorMessage') && !message ? 'border-destructive' : ''}
              />
            </div>
            {error && <p className="text-sm text-destructive text-center">{error}</p>}
            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground flex items-center">
              <Send className="mr-2 h-4 w-4" />
              {t('sendRequestButton')}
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
