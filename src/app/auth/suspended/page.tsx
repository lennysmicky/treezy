
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { ShieldAlert, Mail, LogIn } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const translations = {
  en: {
    pageTitle: "Account Suspended",
    pageDescription: "Your access to My Tree is currently suspended.",
    reasonMessage: "This may be due to a violation of our terms of service or other administrative reasons.",
    contactAdminPrompt: "Please contact the administration for more information or to request account reactivation.",
    contactAdminButton: "Contact Administration",
    backToLoginButton: "Back to Login",
    contactAdminToastTitle: "Contact Admin (Simulated)",
    contactAdminToastDescription: "In a real application, this would open a contact form or your email client.",
  },
  fr: {
    pageTitle: "Compte Suspendu",
    pageDescription: "Votre accès à My Tree est actuellement suspendu.",
    reasonMessage: "Cela peut être dû à une violation de nos conditions d'utilisation ou à d'autres raisons administratives.",
    contactAdminPrompt: "Veuillez contacter l'administration pour plus d'informations ou pour demander la réactivation de votre compte.",
    contactAdminButton: "Contacter l'Administration",
    backToLoginButton: "Retour à la Connexion",
    contactAdminToastTitle: "Contacter l'Admin (Simulation)",
    contactAdminToastDescription: "Dans une application réelle, cela ouvrirait un formulaire de contact ou votre client de messagerie.",
  }
};

export default function SuspendedAccountPage() {
  const { language } = useAuth();
  const { toast } = useToast();

  const t = (key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  };

  const handleContactAdmin = () => {
    // Simulate contacting admin
    toast({
      title: t('contactAdminToastTitle'),
      description: t('contactAdminToastDescription'),
    });
    // In a real app, this might be:
    // window.location.href = "mailto:admin@mytree.com?subject=Account Suspension Inquiry";
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-200px)] py-12">
      <Card className="w-full max-w-lg shadow-2xl border-destructive">
        <CardHeader className="text-center">
          <ShieldAlert className="mx-auto h-16 w-16 text-destructive mb-4" />
          <CardTitle className="text-3xl font-headline text-destructive">{t('pageTitle')}</CardTitle>
          <CardDescription className="text-lg">{t('pageDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-muted-foreground">{t('reasonMessage')}</p>
          <p>{t('contactAdminPrompt')}</p>
          <Button onClick={handleContactAdmin} variant="outline" className="w-full md:w-auto">
            <Mail className="mr-2 h-4 w-4" />
            {t('contactAdminButton')}
          </Button>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button asChild variant="link" className="text-primary">
            <Link href="/auth/login" className="flex items-center">
              <LogIn className="mr-2 h-4 w-4" />
              {t('backToLoginButton')}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
