
'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useParams } from 'next/navigation'; 
import { useCallback } from 'react';

const translations = {
  en: {
    pageTitle: (id: string) => `Admin User Detail: ${id}`,
    placeholderText: "This is a placeholder for the admin user detail page.",
    detailsText: (id: string) => `Details for user with ID: ${id} would be displayed here, along with editing and management options.`,
    backButtonSrText: "Back to Users",
  },
  fr: {
    pageTitle: (id: string) => `Détail Utilisateur Admin : ${id}`,
    placeholderText: "Ceci est un espace réservé pour la page de détail de l'utilisateur admin.",
    detailsText: (id: string) => `Les détails de l'utilisateur avec ID : ${id} seraient affichés ici, ainsi que les options d'édition et de gestion.`,
    backButtonSrText: "Retour aux Utilisateurs",
  }
};

export default function AdminUserDetailPage() {
  const params = useParams<{ id: string }>(); 
  const { language } = useAuth();

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);

  const id = params.id; 

  return (
    <div className="space-y-6">
        <div className="flex items-center gap-4">
         <Button variant="outline" size="icon" asChild>
            <Link href="/admin/users">
                <ArrowLeft className="h-4 w-4"/>
                <span className="sr-only">{t('backButtonSrText')}</span>
            </Link>
         </Button>
         <h1 className="text-2xl font-bold font-headline">{t('pageTitle', id)}</h1>
        </div>
      <p className="text-muted-foreground">{t('placeholderText')}</p>
      <p>{t('detailsText', id)}</p>
    </div>
  );
}
