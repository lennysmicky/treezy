
'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input'; // Kept for potential future use
import { Bell, Palette, Lock, Trash2 } from 'lucide-react'; // Removed Languages icon
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
// Removed Select imports as language selection is moved to Header
import React, { useState, useEffect } from 'react';

const translations = {
  en: {
    pageTitle: "Account Settings",
    pageDescription: "Manage your notification preferences, appearance, and account security.",
    // languageSettingTitle: "Language", // Commented out as it's moved
    // languageSelectPlaceholder: "Select language",
    // languageHelpText: "Select your preferred language. This setting is now available in the website header.",
    notificationsTitle: "Notifications",
    enableEmailNotificationsLabel: "Enable email notifications",
    appearanceTitle: "Appearance",
    enableDarkModeLabel: "Enable Dark Mode",
    passwordTitle: "Password",
    changePasswordButton: "Change Password",
    passwordHelpText: "Update your account password for better security.",
    saveChangesButton: "Save Changes",
    dangerZoneTitle: "Danger Zone",
    dangerZoneDescription: "Actions in this section are permanent and cannot be undone.",
    deleteAccountButton: "Delete Account",
    deleteAccountAlertTitle: "Are you absolutely sure?",
    deleteAccountAlertDescription: "This action cannot be undone. This will permanently delete your account and remove your data from our servers.",
    cancelButton: "Cancel",
    confirmDeleteButton: "Yes, delete account",
    deleteAccountHelpText: "Permanently delete your My Tree account and all associated data.",
    settingsSavedToastTitle: "Settings Saved",
    settingsSavedToastDescription: "Your notification preferences have been updated.",
    accountDeletionToastTitle: "Account Deletion Requested",
    accountDeletionToastDescription: "Your account deletion process has started.",
    // languageUpdatedToastTitle: "Language Preference Updated", // No longer needed here
    // languageUpdatedToastDescription: (langName: string) => `Language set to ${langName}. Content translation is partial in this prototype.`,
  },
  fr: {
    pageTitle: "Paramètres du Compte",
    pageDescription: "Gérez vos préférences de notification, votre apparence et la sécurité de votre compte.",
    // languageSettingTitle: "Langue",
    // languageSelectPlaceholder: "Sélectionnez la langue",
    // languageHelpText: "Sélectionnez votre langue préférée. Ce paramètre est maintenant disponible dans l'en-tête du site.",
    notificationsTitle: "Notifications",
    enableEmailNotificationsLabel: "Activer les notifications par e-mail",
    appearanceTitle: "Apparence",
    enableDarkModeLabel: "Activer le Mode Sombre",
    passwordTitle: "Mot de passe",
    changePasswordButton: "Changer le mot de passe",
    passwordHelpText: "Mettez à jour le mot de passe de votre compte pour une meilleure sécurité.",
    saveChangesButton: "Enregistrer les modifications",
    dangerZoneTitle: "Zone de Danger",
    dangerZoneDescription: "Les actions dans cette section sont permanentes et ne peuvent pas être annulées.",
    deleteAccountButton: "Supprimer le Compte",
    deleteAccountAlertTitle: "Êtes-vous absolument sûr(e) ?",
    deleteAccountAlertDescription: "Cette action ne peut pas être annulée. Cela supprimera définitivement votre compte et vos données de nos serveurs.",
    cancelButton: "Annuler",
    confirmDeleteButton: "Oui, supprimer le compte",
    deleteAccountHelpText: "Supprimez définitivement votre compte My Tree et toutes les données associées.",
    settingsSavedToastTitle: "Paramètres enregistrés",
    settingsSavedToastDescription: "Vos préférences de notification ont été mises à jour.",
    accountDeletionToastTitle: "Demande de suppression de compte",
    accountDeletionToastDescription: "Le processus de suppression de votre compte a commencé.",
    // languageUpdatedToastTitle: "Préférence linguistique mise à jour",
    // languageUpdatedToastDescription: (langName: string) => `Langue définie sur ${langName}. La traduction du contenu est partielle dans ce prototype.`,
  }
};

type TranslationKey = keyof typeof translations.en;

export default function ClientSettingsPage() {
  const { user, loading: authLoading, logout, language } = useAuth(); // Removed setLanguage as it's handled by Header
  const { toast } = useToast();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const t = (key: TranslationKey, param?: any) => {
    const translationSet = translations[language as 'en' | 'fr'] || translations.en;
    const translation = translationSet[key];
    if (typeof translation === 'function') {
      return translation(param);
    }
    return translation || key.toString();
  };


  useEffect(() => {
    const storedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(storedDarkMode);
    document.documentElement.classList.toggle('dark', storedDarkMode);
  }, []);

  const toggleDarkMode = (checked: boolean) => {
    setDarkMode(checked);
    localStorage.setItem('darkMode', String(checked));
    document.documentElement.classList.toggle('dark', checked);
  };

  // const handleLanguageChange = (newLang: string) => { // Function moved to Header
  //   setLanguage(newLang); 
  //   const langName = newLang === 'fr' ? 'Français' : 'English';
  //   toast({ 
  //     title: t('languageUpdatedToastTitle'), 
  //     description: t('languageUpdatedToastDescription', langName)
  //   });
  // };

  const handleSaveChanges = () => {
    console.log("Settings saved (Notifications):", { notificationsEnabled });
    toast({ 
        title: t('settingsSavedToastTitle'), 
        description: t('settingsSavedToastDescription')
    });
  };
  
  const handleDeleteAccount = () => {
    console.log("Account deletion initiated for user:", user?.id);
    toast({ 
        title: t('accountDeletionToastTitle'), 
        description: t('accountDeletionToastDescription'), 
        variant: "destructive" 
    });
    logout(); 
  };

  if (authLoading) {
    return <div className="text-center py-10">Loading settings...</div>;
  }

  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">Please log in to manage your settings.</p>
        <Button asChild><Link href="/auth/login">Login</Link></Button>
      </div>
    );
  }
  
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">{t('pageTitle')}</CardTitle>
          <CardDescription>{t('pageDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          <SettingItem icon={<Bell className="text-primary"/>} title={t('notificationsTitle')}>
            <div className="flex items-center space-x-2">
              <Switch id="notifications" checked={notificationsEnabled} onCheckedChange={setNotificationsEnabled} />
              <Label htmlFor="notifications">{t('enableEmailNotificationsLabel')}</Label>
            </div>
          </SettingItem>

          <SettingItem icon={<Palette className="text-primary"/>} title={t('appearanceTitle')}>
            <div className="flex items-center space-x-2">
              <Switch id="dark-mode" checked={darkMode} onCheckedChange={toggleDarkMode} />
              <Label htmlFor="dark-mode">{t('enableDarkModeLabel')}</Label>
            </div>
          </SettingItem>

          {/* Language selection section commented out as it's moved to Header
          <SettingItem icon={<Languages className="text-primary"/>} title={t('languageSettingTitle')}>
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={t('languageSelectPlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              {t('languageHelpText')}
            </p>
          </SettingItem>
          */}

          <SettingItem icon={<Lock className="text-primary"/>} title={t('passwordTitle')}>
             <Button variant="outline" asChild>
                <Link href="/client/profile">{t('changePasswordButton')}</Link>
             </Button>
             <p className="text-xs text-muted-foreground mt-1">{t('passwordHelpText')}</p>
          </SettingItem>
          
          <div className="pt-4 border-t">
             <Button onClick={handleSaveChanges} className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">{t('saveChangesButton')}</Button>
          </div>

        </CardContent>
      </Card>

      <Card className="border-destructive shadow-xl">
        <CardHeader>
          <CardTitle className="text-destructive font-headline flex items-center">
            <Trash2 className="mr-2"/> {t('dangerZoneTitle')}
          </CardTitle>
          <CardDescription className="text-destructive/80">
            {t('dangerZoneDescription')}
          </CardDescription>
        </CardHeader>
        <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">{t('deleteAccountButton')}</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('deleteAccountAlertTitle')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('deleteAccountAlertDescription')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t('cancelButton')}</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
                    {t('confirmDeleteButton')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
             <p className="text-xs text-muted-foreground mt-1">{t('deleteAccountHelpText')}</p>
        </CardContent>
      </Card>
    </div>
  );
}

interface SettingItemProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}

const SettingItem: React.FC<SettingItemProps> = ({ icon, title, children }) => (
  <div className="py-4 border-b last:border-b-0">
    <div className="flex items-start gap-4">
      <div className="mt-1">{icon}</div>
      <div>
        <h3 className="font-medium font-headline text-lg">{title}</h3>
        <div className="text-sm text-foreground/80 mt-1">{children}</div>
      </div>
    </div>
  </div>
);

