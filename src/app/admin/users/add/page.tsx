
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
import { useState } from 'react';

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
    userAddedSuccessTitle: "User Added (Simulated)",
    userAddedSuccessDescription: (email: string, role: string) => `User with email ${email} and role ${role} would be created.`,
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
    roleAdmin: "Administrateur", // Changed from "Admin"
    saveButton: "Enregistrer l'Utilisateur",
    userAddedSuccessTitle: "Utilisateur Ajouté (Simulation)",
    userAddedSuccessDescription: (email: string, role: string) => `L'utilisateur avec l'email ${email} et le rôle ${role} serait créé.`,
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

  const t = (key: keyof typeof translations.en, param1?: any, param2?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    const translationValue = translationSet[key];
    if (typeof translationValue === 'function') {
      return translationValue(param1, param2);
    }
    return translationValue || key.toString();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you'd send this data to your backend
    console.log("Simulating user creation:", { name, email, role, password }); // Log password for demo, never in production
    toast({
      title: t('userAddedSuccessTitle'),
      description: t('userAddedSuccessDescription', email, role),
    });
    // Reset form (optional)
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
                minLength={6} // Basic password length validation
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
