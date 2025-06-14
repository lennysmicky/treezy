
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardFooter, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save, UserCog } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { initialMockAdminUsersData, type AdminUserForMock } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';

const translations = {
  en: {
    pageTitle: (nameOrId: string) => `Edit User: ${nameOrId}`,
    loadingUser: "Loading user data...",
    userNotFound: "User not found.",
    cardTitle: "User Information",
    cardDescription: "Update the user's details below.",
    nameLabel: "Full Name",
    emailLabel: "Email Address",
    roleLabel: "Role",
    roleUser: "User",
    roleAdmin: "Admin",
    statusLabel: "Status",
    statusActive: "Active",
    statusSuspended: "Suspended",
    updateButton: "Save Changes",
    savingButton: "Saving...",
    userUpdatedSuccess: "User updated successfully!",
    backToUsersButtonSr: "Back to Users List",
    errorNameRequired: "Full name is required.",
    errorEmailInvalid: "Invalid email address.",
  },
  fr: {
    pageTitle: (nameOrId: string) => `Modifier l'Utilisateur : ${nameOrId}`,
    loadingUser: "Chargement des données de l'utilisateur...",
    userNotFound: "Utilisateur non trouvé.",
    cardTitle: "Informations Utilisateur",
    cardDescription: "Mettez à jour les détails de l'utilisateur ci-dessous.",
    nameLabel: "Nom Complet",
    emailLabel: "Adresse E-mail",
    roleLabel: "Rôle",
    roleUser: "Utilisateur",
    roleAdmin: "Administrateur",
    statusLabel: "Statut",
    statusActive: "Actif",
    statusSuspended: "Suspendu",
    updateButton: "Enregistrer les Modifications",
    savingButton: "Enregistrement...",
    userUpdatedSuccess: "Utilisateur mis à jour avec succès !",
    backToUsersButtonSr: "Retour à la Liste des Utilisateurs",
    errorNameRequired: "Le nom complet est requis.",
    errorEmailInvalid: "Adresse e-mail invalide.",
  }
};

export default function AdminUserEditPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { language } = useAuth();
  const { toast } = useToast();
  const [user, setUser] = useState<AdminUserForMock | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const userId = params.id;

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const langTranslations = translations[lang] || translations.en;
    let entry = langTranslations[key];

    if (entry === undefined && lang !== 'en') {
      entry = translations.en[key];
    }
    
    if (typeof entry === 'function') {
      return entry(param);
    }
    
    return entry || key.toString();
  }, [language]);

  const userEditSchema = z.object({
    name: z.string().min(1, { message: t('errorNameRequired') }),
    email: z.string().email({ message: t('errorEmailInvalid') }),
    role: z.enum(['User', 'Admin']),
    status: z.enum(['Active', 'Suspended']),
  });
  
  type UserEditFormData = z.infer<typeof userEditSchema>;

  const { register, handleSubmit, control, formState: { errors }, reset } = useForm<UserEditFormData>({
    resolver: zodResolver(userEditSchema),
  });

  useEffect(() => {
    const foundUser = initialMockAdminUsersData.find(u => u.id === userId);
    if (foundUser) {
      setUser(foundUser);
      reset({
        name: foundUser.name,
        email: foundUser.email,
        role: foundUser.role as 'User' | 'Admin', // Cast because mockData role can be 'Admin'
        status: foundUser.status as 'Active' | 'Suspended',
      });
    }
    setIsLoading(false);
  }, [userId, reset]);

  const onSubmit = async (data: UserEditFormData) => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));

    const userIndex = initialMockAdminUsersData.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      initialMockAdminUsersData[userIndex] = {
        ...initialMockAdminUsersData[userIndex],
        name: data.name,
        email: data.email,
        role: data.role,
        isAdmin: data.role === 'Admin',
        status: data.status,
      };
      toast({ title: t('userUpdatedSuccess') });
      // router.push('/admin/users'); // Optionally navigate back
    } else {
      toast({ title: "Error", description: t('userNotFound'), variant: "destructive" });
    }
    setIsSubmitting(false);
  };

  if (isLoading) {
    return <p className="text-center py-10">{t('loadingUser')}</p>;
  }

  if (!user) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-semibold mb-2">{t('userNotFound')}</h2>
        <Button asChild variant="outline">
          <Link href="/admin/users">{t('backToUsersButtonSr')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/admin/users">
            <ArrowLeft className="h-4 w-4" />
            <span className="sr-only">{t('backToUsersButtonSr')}</span>
          </Link>
        </Button>
        <h1 className="text-2xl font-bold font-headline">{t('pageTitle', user.name || userId)}</h1>
      </div>

      <Card className="shadow-lg">
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
                <UserCog className="h-5 w-5 text-primary" />
                {t('cardTitle')}
            </CardTitle>
            <CardDescription>{t('cardDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">{t('nameLabel')}</Label>
              <Input id="name" {...register('name')} />
              {errors.name && <p className="text-sm text-destructive mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <Label htmlFor="email">{t('emailLabel')}</Label>
              <Input id="email" type="email" {...register('email')} />
              {errors.email && <p className="text-sm text-destructive mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <Label htmlFor="role">{t('roleLabel')}</Label>
              <Controller
                name="role"
                control={control}
                defaultValue={user.role as 'User' | 'Admin'}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="role">
                      <SelectValue placeholder={t('roleLabel')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="User">{t('roleUser')}</SelectItem>
                      <SelectItem value="Admin">{t('roleAdmin')}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.role && <p className="text-sm text-destructive mt-1">{errors.role.message}</p>}
            </div>
            <div>
              <Label htmlFor="status">{t('statusLabel')}</Label>
              <Controller
                name="status"
                control={control}
                defaultValue={user.status as 'Active' | 'Suspended'}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="status">
                      <SelectValue placeholder={t('statusLabel')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Active">{t('statusActive')}</SelectItem>
                      <SelectItem value="Suspended">{t('statusSuspended')}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.status && <p className="text-sm text-destructive mt-1">{errors.status.message}</p>}
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Save className="mr-2 h-4 w-4" />
              {isSubmitting ? t('savingButton') : t('updateButton')}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

    