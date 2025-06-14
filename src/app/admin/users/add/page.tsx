
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { ArrowLeft, UserPlusIcon } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { useState, useCallback } from 'react';
import { initialMockAdminUsersData, type AdminUserForMock } from '@/lib/mockData';

const translations = {
  en: {
    pageTitle: "Add New User",
    cardTitle: "User Information",
    fullNameLabel: "Full Name",
    fullNamePlaceholder: "e.g., John Doe",
    emailLabel: "Email Address",
    emailPlaceholder: "e.g., user@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter a strong password",
    roleLabel: "Role",
    rolePlaceholder: "Select user role",
    roleUser: "User",
    roleAdmin: "Admin",
    saveButton: "Save User",
    userAddedSuccessTitle: "User Added",
    userAddedSuccessDescription: (email: string, role: string) => `User with email ${email} and role ${role} has been added.`,
    backButtonSrText: "Back to Users",
  },
  fr: {
    pageTitle: "Ajouter un Nouvel Utilisateur",
    cardTitle: "Informations Utilisateur",
    fullNameLabel: "Nom Complet",
    fullNamePlaceholder: "ex: Jean Dupont",
    emailLabel: "Adresse E-mail",
    emailPlaceholder: "ex: utilisateur@exemple.com",
    passwordLabel: "Mot de passe",
    passwordPlaceholder: "Entrez un mot de passe robuste",
    roleLabel: "Rôle",
    rolePlaceholder: "Sélectionner le rôle de l'utilisateur",
    roleUser: "Utilisateur",
    roleAdmin: "Administrateur",
    saveButton: "Enregistrer l'Utilisateur",
    userAddedSuccessTitle: "Utilisateur Ajouté",
    userAddedSuccessDescription: (email: string, role: string) => `L'utilisateur avec l'email ${email} et le rôle ${role} a été ajouté.`,
    backButtonSrText: "Retour aux Utilisateurs",
  }
};

export default function AdminAddUserPage() {
  const { language } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'User' | 'Admin'>('User');

  const t = useCallback((key: keyof typeof translations.en, param1?: any, param2?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param1, param2); }
    return entry || key.toString();
  }, [language]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newUser: AdminUserForMock = {
      id: Date.now().toString(), // Simple unique ID for mock data
      name,
      email,
      role,
      isAdmin: role === 'Admin',
      status: 'Active',
      joined: new Date().toISOString().split('T')[0], // Today's date
      avatarUrl: `https://placehold.co/100x100.png?text=${name.charAt(0) || 'U'}`,
      // password is not typically stored directly on the user object in this manner for real apps
    };

    initialMockAdminUsersData.push(newUser);
    // If you want to see the updated list in console (optional):
    // console.log("User added, current mockAdminUsersData:", initialMockAdminUsersData);

    toast({
      title: t('userAddedSuccessTitle'),
      description: t('userAddedSuccessDescription', email, role),
    });

    // Clear form fields
    setName('');
    setEmail('');
    setPassword('');
    setRole('User');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/admin/users">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">{t('backButtonSrText')}</span>
          </Link>
        </Button>
        <h1 className="text-2xl font-bold font-headline">{t('pageTitle')}</h1>
      </div>

      <Card className="shadow-lg">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <UserPlusIcon className="h-5 w-5 text-primary" />
              {t('cardTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="fullName">{t('fullNameLabel')}</Label>
              <Input
                id="fullName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('fullNamePlaceholder')}
                required
              />
            </div>
            <div>
              <Label htmlFor="email">{t('emailLabel')}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('emailPlaceholder')}
                required
              />
            </div>
            <div>
              <Label htmlFor="password">{t('passwordLabel')}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('passwordPlaceholder')}
                required
                minLength={6}
              />
            </div>
            <div>
              <Label htmlFor="role">{t('roleLabel')}</Label>
              <Select value={role} onValueChange={(value) => setRole(value as 'User' | 'Admin')}>
                <SelectTrigger id="role">
                  <SelectValue placeholder={t('rolePlaceholder')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="User">{t('roleUser')}</SelectItem>
                  <SelectItem value="Admin">{t('roleAdmin')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              {t('saveButton')}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
