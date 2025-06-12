
'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Search, UserPlus, Edit, Trash2, ArrowLeft, UserX, UserCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const initialMockAdminUsersData = [
  { id: '1', name: 'Alice Wonderland', email: 'alice@example.com', role: 'User' as 'User' | 'Admin', status: 'Active' as UserStatus, joined: '2023-01-15' },
  { id: 'user@example.com', name: 'Test User', email: 'user@example.com', role: 'User' as 'User' | 'Admin', status: 'Active' as UserStatus, joined: '2023-02-20' },
  { id: 'admin@example.com', name: 'Admin User', email: 'admin@example.com', role: 'Admin' as 'User' | 'Admin', status: 'Active' as UserStatus, joined: '2023-03-10' },
  { id: '3', name: 'Charlie Brown', email: 'charlie@example.com', role: 'User' as 'User' | 'Admin', status: 'Suspended' as UserStatus, joined: '2023-04-05' },
];

type UserStatus = 'Active' | 'Suspended';
interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'User' | 'Admin';
  status: UserStatus;
  joined: string;
}


const translations = {
  en: {
    pageTitle: "User Management",
    searchPlaceholder: "Search users by name or email...",
    addUserButton: "Add User",
    headerName: "Name",
    headerEmail: "Email",
    headerRole: "Role",
    headerStatus: "Status",
    headerJoinedDate: "Joined Date",
    headerActions: "Actions",
    roleUser: "User",
    roleAdmin: "Administrator", // Corrected
    statusActive: "Active",
    statusSuspended: "Suspended",
    editUserTitle: "Edit User",
    deleteUserTitle: "Delete User",
    suspendUserTitle: "Suspend User",
    reactivateUserTitle: "Reactivate User",
    userSuspendedToast: "User suspended successfully.",
    userReactivatedToast: "User reactivated successfully.",
    backToAdminDashboard: "Back to Admin Dashboard",
    noUsersFound: "No users match your search.",
  },
  fr: {
    pageTitle: "Gestion des Utilisateurs",
    searchPlaceholder: "Rechercher des utilisateurs par nom ou email...",
    addUserButton: "Ajouter un Utilisateur",
    headerName: "Nom",
    headerEmail: "Email",
    headerRole: "Rôle",
    headerStatus: "Statut",
    headerJoinedDate: "Date d'Inscription",
    headerActions: "Actions",
    roleUser: "Utilisateur",
    roleAdmin: "Administrateur", // Corrected
    statusActive: "Actif",
    statusSuspended: "Suspendu",
    editUserTitle: "Modifier l'Utilisateur",
    deleteUserTitle: "Supprimer l'Utilisateur",
    suspendUserTitle: "Suspendre l'Utilisateur",
    reactivateUserTitle: "Réactiver l'Utilisateur",
    userSuspendedToast: "Utilisateur suspendu avec succès.",
    userReactivatedToast: "Utilisateur réactivé avec succès.",
    backToAdminDashboard: "Retour au Tableau de Bord Admin",
    noUsersFound: "Aucun utilisateur ne correspond à votre recherche.",
  }
};

export default function AdminUsersPage() {
  const { language } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  // Initialize usersData with the mock data
  const [usersData, setUsersData] = useState<AdminUser[]>(initialMockAdminUsersData);
  // Initialize filteredUsers with the initial usersData or empty array if search term is present
  const [filteredUsers, setFilteredUsers] = useState<AdminUser[]>(initialMockAdminUsersData);


  const t = (key: keyof typeof translations.en) => {
    const lang = language as 'en' | 'fr';
    return translations[lang]?.[key] || translations.en[key];
  };

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const newFilteredUsers = usersData.filter(user => {
      return (
        user.name.toLowerCase().includes(lowercasedFilter) ||
        user.email.toLowerCase().includes(lowercasedFilter)
      );
    });
    setFilteredUsers(newFilteredUsers);
  }, [searchTerm, usersData]);

  const updateUserStatus = (userId: string, newStatus: UserStatus) => {
    setUsersData(prevUsers =>
      prevUsers.map(user =>
        user.id === userId ? { ...user, status: newStatus } : user
      )
    );
  };

  const handleSuspendUser = (userId: string) => {
    updateUserStatus(userId, 'Suspended');
    toast({ title: t('userSuspendedToast') });
  };

  const handleReactivateUser = (userId: string) => {
    updateUserStatus(userId, 'Active');
    toast({ title: t('userReactivatedToast') });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" asChild>
                <Link href="/admin/dashboard">
                    <ArrowLeft className="h-4 w-4"/>
                    <span className="sr-only">{t('backToAdminDashboard')}</span>
                </Link>
            </Button>
            <h1 className="text-3xl font-bold font-headline">{t('pageTitle')}</h1>
        </div>
        <div className="flex gap-2 items-center w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder={t('searchPlaceholder')} 
              className="pl-8 w-full md:w-[250px]" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href="/admin/users/add">
              <UserPlus className="mr-2 h-4 w-4" /> {t('addUserButton')}
            </Link>
          </Button>
        </div>
      </div>
      
      <div className="border rounded-lg shadow-md overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('headerName')}</TableHead>
              <TableHead>{t('headerEmail')}</TableHead>
              <TableHead>{t('headerRole')}</TableHead>
              <TableHead>{t('headerStatus')}</TableHead>
              <TableHead>{t('headerJoinedDate')}</TableHead>
              <TableHead className="text-right">{t('headerActions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === 'Admin' ? 'default' : 'secondary'}
                           className={user.role === 'Admin' ? 'bg-primary text-primary-foreground' : ''}>
                      {user.role === 'Admin' ? t('roleAdmin') : t('roleUser')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.status === 'Active' ? 'outline' : 'destructive'}
                           className={user.status === 'Active' ? 'border-green-500 text-green-600' : ''}>
                       {user.status === 'Active' ? t('statusActive') : t('statusSuspended')}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.joined}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <Button variant="ghost" size="icon" asChild title={t('editUserTitle')}>
                      <Link href={`/admin/users/${user.id}`}>
                        <Edit className="h-4 w-4" />
                      </Link>
                    </Button>
                    {user.status === 'Active' ? (
                      <Button variant="ghost" size="icon" onClick={() => handleSuspendUser(user.id)} title={t('suspendUserTitle')}>
                        <UserX className="h-4 w-4 text-orange-600" />
                      </Button>
                    ) : (
                      <Button variant="ghost" size="icon" onClick={() => handleReactivateUser(user.id)} title={t('reactivateUserTitle')}>
                        <UserCheck className="h-4 w-4 text-green-600" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive hover:bg-destructive/10" title={t('deleteUserTitle')}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">{t('noUsersFound')}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
