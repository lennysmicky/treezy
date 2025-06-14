
'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserCircle, Edit3, Mail, ShieldCheck, Lock, Image as ImageIcon } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/types/user';
import { useToast } from '@/hooks/use-toast';
import ImageUpload from '@/components/client/ImageUpload';

const translations = {
  en: {
    loadingProfile: "Loading profile...",
    loginPrompt: "Please log in to view your profile.",
    loginButton: "Login",
    userProfileTitle: (name?: string) => name || "User Profile",
    manageInfoDescription: "Manage your personal information and account settings.",
    fullNameLabel: "Full Name",
    emailAddressLabel: "Email Address",
    profilePictureLabel: "Profile Picture",
    imageSelectedHelpText: "New image selected. Save to apply.",
    cancelButton: "Cancel",
    saveChangesButton: "Save Changes",
    notSet: "Not set",
    roleLabel: "Role",
    administratorRole: "Administrator",
    editProfileButton: "Edit Profile",
    changePasswordTitle: "Change Password",
    changePasswordDescription: "Update your account password for better security.",
    currentPasswordLabel: "Current Password",
    currentPasswordHelpText: "For demonstration purposes, this field is not validated.",
    newPasswordLabel: "New Password",
    confirmNewPasswordLabel: "Confirm New Password",
    passwordMismatchError: "New passwords don't match.",
    passwordLengthError: "New password must be at least 6 characters long.",
    changePasswordButton: "Change Password",
    accountSettingsTitle: "Account Settings",
    accountSettingsDescription: "Further account management options.",
    goToSettingsButton: "Go to Settings",
    profileUpdatedToastTitle: "Profile Updated",
    profileUpdatedToastDescription: "Your profile information has been saved.",
    passwordChangedToastTitle: "Password Changed (Simulated)",
    passwordChangedToastDescription: "Your password has been updated.",
  },
  fr: {
    loadingProfile: "Chargement du profil...",
    loginPrompt: "Veuillez vous connecter pour voir votre profil.",
    loginButton: "Connexion",
    userProfileTitle: (name?: string) => name || "Profil Utilisateur",
    manageInfoDescription: "Gérez vos informations personnelles et les paramètres de votre compte.",
    fullNameLabel: "Nom Complet",
    emailAddressLabel: "Adresse E-mail",
    profilePictureLabel: "Photo de Profil",
    imageSelectedHelpText: "Nouvelle image sélectionnée. Enregistrez pour appliquer.",
    cancelButton: "Annuler",
    saveChangesButton: "Enregistrer les Modifications",
    notSet: "Non défini",
    roleLabel: "Rôle",
    administratorRole: "Administrateur",
    editProfileButton: "Modifier le Profil",
    changePasswordTitle: "Changer le Mot de Passe",
    changePasswordDescription: "Mettez à jour le mot de passe de votre compte pour une meilleure sécurité.",
    currentPasswordLabel: "Mot de Passe Actuel",
    currentPasswordHelpText: "À des fins de démonstration, ce champ n'est pas validé.",
    newPasswordLabel: "Nouveau Mot de Passe",
    confirmNewPasswordLabel: "Confirmer le Nouveau Mot de Passe",
    passwordMismatchError: "Les nouveaux mots de passe ne correspondent pas.",
    passwordLengthError: "Le nouveau mot de passe doit comporter au moins 6 caractères.",
    changePasswordButton: "Changer le Mot de Passe",
    accountSettingsTitle: "Paramètres du Compte",
    accountSettingsDescription: "Autres options de gestion de compte.",
    goToSettingsButton: "Aller aux Paramètres",
    profileUpdatedToastTitle: "Profil Mis à Jour",
    profileUpdatedToastDescription: "Vos informations de profil ont été enregistrées.",
    passwordChangedToastTitle: "Mot de Passe Changé (Simulation)",
    passwordChangedToastDescription: "Votre mot de passe a été mis à jour.",
  }
};

export default function ClientProfilePage() {
  const { user, login, loading: authLoading, language } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setAvatarPreview(user.avatarUrl || null);
    }
  }, [user]);

  const handleImageSelect = (file: File | null) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setAvatarPreview(user?.avatarUrl || null);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      const updatedUser: User = { 
        ...user, 
        name, 
        email, 
        avatarUrl: avatarPreview || user.avatarUrl 
      };
      login(updatedUser); 
      toast({ title: t('profileUpdatedToastTitle'), description: t('profileUpdatedToastDescription') });
      setIsEditing(false);
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (newPassword !== confirmNewPassword) {
      setPasswordError(t('passwordMismatchError'));
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError(t('passwordLengthError'));
      return;
    }
    console.log("Password change attempt for user:", user?.email);
    toast({ title: t('passwordChangedToastTitle'), description: t('passwordChangedToastDescription') });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
  };

  if (authLoading) {
    return <div className="text-center py-10">{t('loadingProfile')}</div>;
  }

  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">{t('loginPrompt')}</p>
        <Button asChild><Link href="/auth/login">{t('loginButton')}</Link></Button>
      </div>
    );
  }

  const fallbackInitial = user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="shadow-xl">
        <CardHeader className="text-center">
          <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary shadow-md">
            <AvatarImage src={avatarPreview || `https://placehold.co/100x100.png`} alt={user.name || user.email} data-ai-hint="profile avatar" />
            <AvatarFallback className="text-3xl bg-accent text-accent-foreground">
              {fallbackInitial}
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-3xl font-headline">{t('userProfileTitle', user.name)}</CardTitle>
          <CardDescription>{t('manageInfoDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <Label htmlFor="profile-name">{t('fullNameLabel')}</Label>
                <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="profile-email">{t('emailAddressLabel')}</Label>
                <Input id="profile-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-avatar">{t('profilePictureLabel')}</Label>
                <ImageUpload onImageSelect={handleImageSelect} currentImageUrl={user.avatarUrl} />
                 {avatarPreview && avatarPreview !== user.avatarUrl && <p className="text-xs text-muted-foreground">{t('imageSelectedHelpText')}</p>}
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <Button type="button" variant="outline" onClick={() => {
                  setIsEditing(false);
                  setName(user.name || '');
                  setEmail(user.email || '');
                  setAvatarPreview(user.avatarUrl || null); 
                }}>{t('cancelButton')}</Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">{t('saveChangesButton')}</Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <InfoItem icon={<UserCircle />} label={t('fullNameLabel')} value={user.name || t('notSet')} />
              <InfoItem icon={<Mail />} label={t('emailAddressLabel')} value={user.email} />
              {user.isAdmin && (
                 <InfoItem icon={<ShieldCheck className="text-primary"/>} label={t('roleLabel')} value={t('administratorRole')} />
              )}
              <Button onClick={() => setIsEditing(true)} variant="outline" className="w-full flex items-center gap-2">
                <Edit3 size={16} /> {t('editProfileButton')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><Lock />{t('changePasswordTitle')}</CardTitle>
          <CardDescription>{t('changePasswordDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <Label htmlFor="currentPassword">{t('currentPasswordLabel')}</Label>
              <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" />
              <p className="text-xs text-muted-foreground mt-1">{t('currentPasswordHelpText')}</p>
            </div>
            <div>
              <Label htmlFor="newPassword">{t('newPasswordLabel')}</Label>
              <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <div>
              <Label htmlFor="confirmNewPassword">{t('confirmNewPasswordLabel')}</Label>
              <Input id="confirmNewPassword" type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} placeholder="••••••••" />
            </div>
            {passwordError && <p className="text-sm text-destructive">{passwordError}</p>}
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground w-full md:w-auto">{t('changePasswordButton')}</Button>
          </form>
        </CardContent>
      </Card>
      
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline">{t('accountSettingsTitle')}</CardTitle>
          <CardDescription>{t('accountSettingsDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <Link href="/client/settings">{t('goToSettingsButton')}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

interface InfoItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const InfoItem: React.FC<InfoItemProps> = ({ icon, label, value }) => (
  <div className="flex items-start py-2 border-b last:border-b-0">
    <div className="w-6 h-6 mr-3 text-muted-foreground flex-shrink-0">{icon}</div>
    <div className="flex-grow">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium text-sm">{value}</p>
    </div>
  </div>
);
