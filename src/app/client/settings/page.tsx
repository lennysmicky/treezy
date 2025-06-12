
'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Bell, Palette, Lock, Trash2, Languages } from 'lucide-react'; // Added Languages icon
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"; // Added Select components
import React, { useState, useEffect } from 'react';

export default function ClientSettingsPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { toast } = useToast();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('en'); // Default to English

  useEffect(() => {
    const storedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(storedDarkMode);
    document.documentElement.classList.toggle('dark', storedDarkMode);

    const storedLanguage = localStorage.getItem('myTreeLanguage');
    if (storedLanguage) {
      setLanguage(storedLanguage);
    }
  }, []);

  const toggleDarkMode = (checked: boolean) => {
    setDarkMode(checked);
    localStorage.setItem('darkMode', String(checked));
    document.documentElement.classList.toggle('dark', checked);
  };

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    localStorage.setItem('myTreeLanguage', newLang);
    const langName = newLang === 'fr' ? 'Français' : 'English';
    const message = newLang === 'fr' ? 
      `Langue définie sur ${langName}. Ceci est un prototype, le contenu n'est pas entièrement traduit.` :
      `Language set to ${langName}. This is a prototype, content is not fully translated.`;
    toast({ 
      title: newLang === 'fr' ? "Préférence linguistique mise à jour" : "Language Preference Updated", 
      description: message
    });
  };

  const handleSaveChanges = () => {
    console.log("Settings saved (Notifications):", { notificationsEnabled });
    toast({ 
        title: language === 'fr' ? "Paramètres enregistrés" : "Settings Saved", 
        description: language === 'fr' ? "Vos préférences de notification ont été mises à jour." : "Your notification preferences have been updated." 
    });
  };
  
  const handleDeleteAccount = () => {
    console.log("Account deletion initiated for user:", user?.id);
    toast({ 
        title: language === 'fr' ? "Demande de suppression de compte" : "Account Deletion Requested", 
        description: language === 'fr' ? "Le processus de suppression de votre compte a commencé." : "Your account deletion process has started.", 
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
  
  const pageTitle = language === 'fr' ? "Paramètres du Compte" : "Account Settings";
  const pageDescription = language === 'fr' ? "Gérez vos préférences de notification, votre apparence et la sécurité de votre compte." : "Manage your notification preferences, appearance, and account security.";
  const languageSettingTitle = language === 'fr' ? "Langue" : "Language";
  const languageSelectPlaceholder = language === 'fr' ? "Sélectionnez la langue" : "Select language";
  const languageHelpText = language === 'fr' ? "Sélectionnez votre langue préférée. (Prototype : le contenu ne sera pas réellement traduit)." : "Select your preferred language. (Prototype: content will not actually be translated).";
  const notificationsTitle = language === 'fr' ? "Notifications" : "Notifications";
  const enableEmailNotificationsLabel = language === 'fr' ? "Activer les notifications par e-mail" : "Enable email notifications";
  const appearanceTitle = language === 'fr' ? "Apparence" : "Appearance";
  const enableDarkModeLabel = language === 'fr' ? "Activer le Mode Sombre" : "Enable Dark Mode";
  const passwordTitle = language === 'fr' ? "Mot de passe" : "Password";
  const changePasswordButton = language === 'fr' ? "Changer le mot de passe" : "Change Password";
  const passwordHelpText = language === 'fr' ? "Mettez à jour le mot de passe de votre compte pour une meilleure sécurité." : "Update your account password for better security.";
  const saveChangesButton = language === 'fr' ? "Enregistrer les modifications" : "Save Changes";
  const dangerZoneTitle = language === 'fr' ? "Zone de Danger" : "Danger Zone";
  const dangerZoneDescription = language === 'fr' ? "Les actions dans cette section sont permanentes et ne peuvent pas être annulées." : "Actions in this section are permanent and cannot be undone.";
  const deleteAccountButton = language === 'fr' ? "Supprimer le Compte" : "Delete Account";
  const deleteAccountAlertTitle = language === 'fr' ? "Êtes-vous absolument sûr(e) ?" : "Are you absolutely sure?";
  const deleteAccountAlertDescription = language === 'fr' ? "Cette action ne peut pas être annulée. Cela supprimera définitivement votre compte et vos données de nos serveurs." : "This action cannot be undone. This will permanently delete your account and remove your data from our servers.";
  const cancelButton = language === 'fr' ? "Annuler" : "Cancel";
  const confirmDeleteButton = language === 'fr' ? "Oui, supprimer le compte" : "Yes, delete account";
  const deleteAccountHelpText = language === 'fr' ? "Supprimez définitivement votre compte My Tree et toutes les données associées." : "Permanently delete your My Tree account and all associated data.";


  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">{pageTitle}</CardTitle>
          <CardDescription>{pageDescription}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          <SettingItem icon={<Bell className="text-primary"/>} title={notificationsTitle}>
            <div className="flex items-center space-x-2">
              <Switch id="notifications" checked={notificationsEnabled} onCheckedChange={setNotificationsEnabled} />
              <Label htmlFor="notifications">{enableEmailNotificationsLabel}</Label>
            </div>
          </SettingItem>

          <SettingItem icon={<Palette className="text-primary"/>} title={appearanceTitle}>
            <div className="flex items-center space-x-2">
              <Switch id="dark-mode" checked={darkMode} onCheckedChange={toggleDarkMode} />
              <Label htmlFor="dark-mode">{enableDarkModeLabel}</Label>
            </div>
          </SettingItem>

          <SettingItem icon={<Languages className="text-primary"/>} title={languageSettingTitle}>
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder={languageSelectPlaceholder} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              {languageHelpText}
            </p>
          </SettingItem>

          <SettingItem icon={<Lock className="text-primary"/>} title={passwordTitle}>
             <Button variant="outline">{changePasswordButton}</Button>
             <p className="text-xs text-muted-foreground mt-1">{passwordHelpText}</p>
          </SettingItem>
          
          <div className="pt-4 border-t">
             <Button onClick={handleSaveChanges} className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">{saveChangesButton}</Button>
          </div>

        </CardContent>
      </Card>

      <Card className="border-destructive shadow-xl">
        <CardHeader>
          <CardTitle className="text-destructive font-headline flex items-center">
            <Trash2 className="mr-2"/> {dangerZoneTitle}
          </CardTitle>
          <CardDescription className="text-destructive/80">
            {dangerZoneDescription}
          </CardDescription>
        </CardHeader>
        <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">{deleteAccountButton}</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{deleteAccountAlertTitle}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {deleteAccountAlertDescription}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{cancelButton}</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
                    {confirmDeleteButton}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
             <p className="text-xs text-muted-foreground mt-1">{deleteAccountHelpText}</p>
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
