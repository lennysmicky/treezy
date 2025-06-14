
'use client';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Users, TreePine, ListChecks, BarChart3, MailWarning, MessageCircle, FileText } from 'lucide-react'; 
import { mockReactivationRequests, mockUserMessages, mockReports } from '@/lib/mockData'; 
import React, { useCallback } from 'react'; 
import { Badge } from '@/components/ui/badge';


const translations = {
  en: {
    loading: "Loading admin dashboard...",
    accessDeniedTitle: "Access Denied",
    accessDeniedDescription: "You do not have permission to view this page.",
    goToHomepageButton: "Go to Homepage",
    adminDashboardTitle: "Admin Dashboard",
    overviewSubtitle: "Overview of the My Tree platform.",
    statTotalUsers: "Total Users",
    statTotalTreesTracked: "Total Trees Tracked",
    statSpeciesManaged: "Species Managed",
    statPendingReports: "Pending Reports",
    statPendingReactivation: "Pending Reactivations",
    statUnreadMessages: "Unread Messages", 
    viewDetailsLink: "View Details",
    recentActivityTitle: "Recent Activity",
    recentActivityPlaceholder: "Placeholder for recent platform activity.",
    activityUserRegistered: (email: string) => `User '${email}' registered.`,
    activityNewSpeciesAdded: (species: string) => `New species '${species}' added.`,
    activityTreeUpdated: (tree: string) => `Tree '${tree}' updated by admin.`,
    activityReportGenerated: (report: string) => `Report generated for '${report}'.`,
    quickLinksTitle: "Quick Links",
    quickLinksDescription: "Navigate to key admin sections.",
    manageUsersButton: "Manage Users",
    manageTreesButton: "Manage Trees",
    manageSpeciesButton: "Manage Species",
    addNewSpeciesButton: "Add New Species",
    manageReactivationRequestsButton: "Manage Reactivation Requests",
    manageMessagesButton: "Manage Messages", 
    manageReportsButton: "Manage Reports",
  },
  fr: {
    loading: "Chargement du tableau de bord administrateur...",
    accessDeniedTitle: "Accès Refusé",
    accessDeniedDescription: "Vous n'avez pas la permission de voir cette page.",
    goToHomepageButton: "Aller à la page d'accueil",
    adminDashboardTitle: "Tableau de Bord Admin",
    overviewSubtitle: "Aperçu de la plateforme My Tree.",
    statTotalUsers: "Total Utilisateurs",
    statTotalTreesTracked: "Total Arbres Suivis",
    statSpeciesManaged: "Espèces Gérées",
    statPendingReports: "Rapports en Attente",
    statPendingReactivation: "Réactivations en Attente",
    statUnreadMessages: "Messages Non Lus", 
    viewDetailsLink: "Voir les Détails",
    recentActivityTitle: "Activité Récente",
    recentActivityPlaceholder: "Espace réservé pour l'activité récente de la plateforme.",
    activityUserRegistered: (email: string) => `Utilisateur '${email}' enregistré.`,
    activityNewSpeciesAdded: (species: string) => `Nouvelle espèce '${species}' ajoutée.`,
    activityTreeUpdated: (tree: string) => `Arbre '${tree}' mis à jour par l'admin.`,
    activityReportGenerated: (report: string) => `Rapport généré pour '${report}'.`,
    quickLinksTitle: "Liens Rapides",
    quickLinksDescription: "Naviguez vers les sections clés de l'administration.",
    manageUsersButton: "Gérer les Utilisateurs",
    manageTreesButton: "Gérer les Arbres",
    manageSpeciesButton: "Gérer les Espèces",
    addNewSpeciesButton: "Ajouter une Nouvelle Espèce",
    manageReactivationRequestsButton: "Gérer les Demandes de Réactivation",
    manageMessagesButton: "Gérer les Messages", 
    manageReportsButton: "Gérer les Rapports",
  }
};

export default function AdminDashboardPage() {
  const { user, loading, language } = useAuth();
  const [, forceRender] = React.useState(0);


  const t = useCallback((key: keyof typeof translations.en | keyof typeof translations.fr, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key as keyof typeof translations.en]; // Ensure key is valid for 'en'
    if (entry === undefined && lang !== 'en') { entry = translations.en[key as keyof typeof translations.en]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);
  
  let pendingReactivationCount = 0;
  if (Array.isArray(mockReactivationRequests)) {
    pendingReactivationCount = mockReactivationRequests.filter(req => req.status === 'pending').length;
  }
  
  let unreadMessagesCount = 0;
  if(Array.isArray(mockUserMessages)){
      unreadMessagesCount = mockUserMessages.filter(msg => msg.receiverId === 'admin' && !msg.isReadByReceiver).length;
  }

  let pendingReportsCount = 0;
  if (Array.isArray(mockReports)) {
    pendingReportsCount = mockReports.filter(report => report.status === 'pending').length;
  }


  React.useEffect(() => {
    const interval = setInterval(() => {
      const currentPendingReactivation = Array.isArray(mockReactivationRequests) ? mockReactivationRequests.filter(req => req.status === 'pending').length : 0;
      const currentUnreadMessages = Array.isArray(mockUserMessages) ? mockUserMessages.filter(msg => msg.receiverId === 'admin' && !msg.isReadByReceiver).length : 0;
      const currentPendingReports = Array.isArray(mockReports) ? mockReports.filter(report => report.status === 'pending').length : 0;
      
      let needsRender = false;
      if (currentPendingReactivation !== pendingReactivationCount) {
        pendingReactivationCount = currentPendingReactivation; 
        needsRender = true;
      }
      if (currentUnreadMessages !== unreadMessagesCount) {
        unreadMessagesCount = currentUnreadMessages; 
        needsRender = true;
      }
      if (currentPendingReports !== pendingReportsCount) {
        pendingReportsCount = currentPendingReports;
        needsRender = true;
      }
      if(needsRender) {
        forceRender(c => c + 1);
      }
    }, 2000); 
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]); // Dependencies are correct, counts are updated via forceRender from interval logic

  if (loading) return <p>{t('loading')}</p>;
  if (!user || !user.isAdmin) {
    return (
      <div className="text-center py-10">
        <h1 className="text-2xl font-bold">{t('accessDeniedTitle')}</h1>
        <p className="text-muted-foreground">{t('accessDeniedDescription')}</p>
        <Button asChild className="mt-4"><Link href="/">{t('goToHomepageButton')}</Link></Button>
      </div>
    );
  }
  
  const stats = [
    { title: t('statTotalUsers'), value: "125", icon: <Users className="w-6 h-6 text-primary" />, href: "/admin/users" },
    { title: t('statTotalTreesTracked'), value: "876", icon: <TreePine className="w-6 h-6 text-primary" />, href: "/admin/trees" },
    { title: t('statSpeciesManaged'), value: "42", icon: <ListChecks className="w-6 h-6 text-primary" />, href: "/admin/species" },
    { title: t('statPendingReports'), value: pendingReportsCount.toString(), icon: <FileText className="w-6 h-6 text-primary" />, href: "/admin/reports" },
    { title: t('statPendingReactivation'), value: pendingReactivationCount.toString(), icon: <MailWarning className="w-6 h-6 text-primary" />, href: "/admin/reactivation-requests" },
    { title: t('statUnreadMessages'), value: unreadMessagesCount.toString(), icon: <MessageCircle className="w-6 h-6 text-primary" />, href: "/admin/messages" },
  ];


  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">{t('adminDashboardTitle')}</h1>
      <p className="text-muted-foreground">{t('overviewSubtitle')}</p>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map(stat => (
          <Card key={stat.title} className="shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-headline">{stat.title}</CardTitle>
              {stat.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <Button variant="link" asChild className="p-0 h-auto text-xs text-muted-foreground">
                <Link href={stat.href}>{t('viewDetailsLink')}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">{t('recentActivityTitle')}</CardTitle>
            <CardDescription>{t('recentActivityPlaceholder')}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-muted-foreground space-y-2">
                <li>{t('activityUserRegistered', 'john.doe@example.com')}</li>
                <li>{t('activityNewSpeciesAdded', 'Ginkgo Biloba')}</li>
                <li>{t('activityTreeUpdated', 'Majestic Redwood')}</li>
                <li>{t('activityReportGenerated', 'Central Park Conservation')}</li>
            </ul>
          </CardContent>
        </Card>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">{t('quickLinksTitle')}</CardTitle>
             <CardDescription>{t('quickLinksDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <Button variant="outline" asChild>
              <Link href="/admin/users" className="flex items-center justify-center w-full">
                <span>{t('manageUsersButton')}</span>
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/trees" className="flex items-center justify-center w-full">
                <span>{t('manageTreesButton')}</span>
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/species" className="flex items-center justify-center w-full">
                <span>{t('manageSpeciesButton')}</span>
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/species/add" className="flex items-center justify-center w-full">
                <span>{t('addNewSpeciesButton')}</span>
              </Link>
            </Button>
             <Button variant="outline" asChild>
              <Link href="/admin/reports" className="flex items-center justify-center w-full">
                <span>{t('manageReportsButton')}</span>
                 {pendingReportsCount > 0 && (
                  <Badge variant="destructive" className="ml-2 px-1.5 py-0.5 text-xs h-5 leading-none">
                    {pendingReportsCount}
                  </Badge>
                )}
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/reactivation-requests" className="flex items-center justify-center w-full">
                <span>{t('manageReactivationRequestsButton')}</span>
                {pendingReactivationCount > 0 && (
                  <Badge variant="destructive" className="ml-2 px-1.5 py-0.5 text-xs h-5 leading-none">
                    {pendingReactivationCount}
                  </Badge>
                )}
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/admin/messages" className="flex items-center justify-center w-full">
                <span>{t('manageMessagesButton')}</span>
                {unreadMessagesCount > 0 && (
                  <Badge variant="destructive" className="ml-2 px-1.5 py-0.5 text-xs h-5 leading-none">
                    {unreadMessagesCount}
                  </Badge>
                )}
              </Link>
            </Button> 
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
