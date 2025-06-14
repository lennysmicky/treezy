
'use client';

import { useAuth } from '@/hooks/useAuth';
import { mockTrees, mockSpecies } from '@/lib/mockData';
import type { Tree, HealthStatus } from '@/types/plant';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Leaf, AlertTriangle, ShieldCheck, PlusCircle, ListTree, Settings } from 'lucide-react';
import Image from 'next/image';
import { useMemo, useCallback } from 'react';

const translations = {
  en: {
    loadingDashboard: "Loading dashboard...",
    pleaseLogin: "Please log in to view your dashboard.",
    welcomeBack: (name: string) => `Welcome back, ${name}!`,
    welcomeBackEmail: (email: string) => `Welcome back, ${email}!`,
    overviewSubtitle: "Here's an overview of your arboreal collection.",
    addNewTreeButton: "Add New Tree",
    statTotalTrees: "Total Trees",
    statHealthy: "Healthy",
    statNeedsAttention: "Needs Attention",
    statDiseased: "Diseased",
    healthOverviewTitle: "Tree Health Overview",
    healthOverviewDesc: "Distribution of your trees by health status.",
    noTreesForHealthChart: "No trees tracked yet. Add a tree to see health data.",
    speciesDistributionTitle: "Species Distribution",
    speciesDistributionDesc: "Breakdown of your trees by common species name.",
    noTreesForSpeciesChart: "No trees tracked yet. Add a tree to see species data.",
    recentlyCheckedTitle: "Recently Checked Trees",
    noRecentTrees: "No trees have been checked recently.",
    viewDetailsLink: "View Details",
    viewAllTreesButton: "View All Trees",
    accountSettingsButton: "Account Settings",
    healthStatusHealthy: "Healthy",
    healthStatusNeedsAttention: "Needs Attention",
    healthStatusDiseased: "Diseased",
  },
  fr: {
    loadingDashboard: "Chargement du tableau de bord...",
    pleaseLogin: "Veuillez vous connecter pour voir votre tableau de bord.",
    welcomeBack: (name: string) => `Bon retour, ${name} !`,
    welcomeBackEmail: (email: string) => `Bon retour, ${email} !`,
    overviewSubtitle: "Voici un aperçu de votre collection arboricole.",
    addNewTreeButton: "Ajouter un Nouvel Arbre",
    statTotalTrees: "Total Arbres",
    statHealthy: "Sains",
    statNeedsAttention: "Nécessitant Attention",
    statDiseased: "Malades",
    healthOverviewTitle: "Aperçu de la Santé des Arbres",
    healthOverviewDesc: "Répartition de vos arbres par état de santé.",
    noTreesForHealthChart: "Aucun arbre suivi pour le moment. Ajoutez un arbre pour voir les données de santé.",
    speciesDistributionTitle: "Répartition par Espèces",
    speciesDistributionDesc: "Répartition de vos arbres par nom commun d'espèce.",
    noTreesForSpeciesChart: "Aucun arbre suivi pour le moment. Ajoutez un arbre pour voir les données sur les espèces.",
    recentlyCheckedTitle: "Arbres Récemment Vérifiés",
    noRecentTrees: "Aucun arbre n'a été vérifié récemment.",
    viewDetailsLink: "Voir les Détails",
    viewAllTreesButton: "Voir Tous les Arbres",
    accountSettingsButton: "Paramètres du Compte",
    healthStatusHealthy: "Sain",
    healthStatusNeedsAttention: "Nécessite Attention",
    healthStatusDiseased: "Malade",
  }
};

export default function ClientDashboardPage() {
  const { user, loading, language } = useAuth();

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    let entry = translationSet[key];
    if (entry === undefined && lang !== 'en') { entry = translations.en[key]; }
    if (typeof entry === 'function') { return entry(param); }
    return entry || key.toString();
  }, [language]);

  const userTrees = useMemo(() => {
    if (!user) return [];
    return mockTrees.filter(tree => tree.userId === user.id);
  }, [user]);
  
  const totalTrees = userTrees.length;

  const healthyTrees = useMemo(() => userTrees.filter(tree => tree.healthStatus === 'Healthy').length, [userTrees]);
  const attentionTrees = useMemo(() => userTrees.filter(tree => tree.healthStatus === 'Requires Attention').length, [userTrees]);
  const diseasedTrees = useMemo(() => userTrees.filter(tree => tree.healthStatus === 'Diseased').length, [userTrees]);

  const healthData = useMemo(() => [
    { name: t('healthStatusHealthy'), count: healthyTrees, fill: 'hsl(var(--chart-1))' },
    { name: t('healthStatusNeedsAttention'), count: attentionTrees, fill: 'hsl(var(--chart-4))' },
    { name: t('healthStatusDiseased'), count: diseasedTrees, fill: 'hsl(var(--chart-5))' },
  ], [healthyTrees, attentionTrees, diseasedTrees, t]);

  const speciesData = useMemo(() => {
    const speciesCounts = userTrees.reduce((acc, tree) => {
      const speciesInfo = mockSpecies.find(s => s.scientificName === tree.species);
      const speciesName = speciesInfo ? speciesInfo.commonName : tree.species;
      acc[speciesName] = (acc[speciesName] || 0) + 1;
      return acc;
    }, {} as { [key: string]: number });

    return Object.entries(speciesCounts).map(([name, count], index) => ({
      name,
      count,
      fill: `hsl(var(--chart-${(index % 5) + 1}))`
    }));
  }, [userTrees]);

  const recentTrees = useMemo(() => 
    [...userTrees].sort((a,b) => new Date(b.lastCheckedAt || 0).getTime() - new Date(a.lastCheckedAt || 0).getTime()).slice(0,3)
  , [userTrees]);

  if (loading) {
    return <div className="text-center py-10">{t('loadingDashboard')}</div>;
  }

  if (!user) {
    return <div className="text-center py-10">{t('pleaseLogin')}</div>;
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col md:flex-row justify-between items-center gap-4 p-6 bg-card rounded-lg shadow">
        <div>
          <h1 className="text-3xl font-bold font-headline">{user.name ? t('welcomeBack', user.name) : t('welcomeBackEmail', user.email)}</h1>
          <p className="text-muted-foreground">{t('overviewSubtitle')}</p>
        </div>
        <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Link href="/client/trees/add" className="flex items-center gap-2">
            <PlusCircle size={20} /> {t('addNewTreeButton')}
          </Link>
        </Button>
      </section>

      <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Leaf className="text-primary" />} title={t('statTotalTrees')} value={totalTrees.toString()} />
        <StatCard icon={<ShieldCheck className="text-green-500" />} title={t('statHealthy')} value={healthyTrees.toString()} />
        <StatCard icon={<AlertTriangle className="text-yellow-500" />} title={t('statNeedsAttention')} value={attentionTrees.toString()} />
        <StatCard icon={<AlertTriangle className="text-red-500" />} title={t('statDiseased')} value={diseasedTrees.toString()} />
      </section>

      <section className="grid lg:grid-cols-2 gap-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">{t('healthOverviewTitle')}</CardTitle>
            <CardDescription>{t('healthOverviewDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            {totalTrees > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={healthData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {healthData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="text-muted-foreground text-center pt-10">{t('noTreesForHealthChart')}</p>}
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline">{t('speciesDistributionTitle')}</CardTitle>
            <CardDescription>{t('speciesDistributionDesc')}</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
           {totalTrees > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={speciesData} layout="vertical" margin={{ right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={100} interval={0} />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" name="Number of Trees">
                  {speciesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            ) : <p className="text-muted-foreground text-center pt-10">{t('noTreesForSpeciesChart')}</p>}
          </CardContent>
        </Card>
      </section>
      
      <section>
        <h2 className="text-2xl font-semibold font-headline mb-4">{t('recentlyCheckedTitle')}</h2>
        {recentTrees.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentTrees.map(tree => {
            const speciesDetails = mockSpecies.find(s => s.scientificName === tree.species);
            return (
              <Card key={tree.id} className="shadow-lg hover:shadow-xl transition-shadow">
                <CardHeader>
                  {speciesDetails?.imageUrl && 
                    <div className="relative h-40 w-full mb-2 rounded-md overflow-hidden">
                       <Image src={speciesDetails.imageUrl} alt={tree.name} layout="fill" objectFit="cover" data-ai-hint={`${speciesDetails.commonName} tree`} />
                    </div>
                  }
                  <CardTitle className="font-headline">{tree.name}</CardTitle>
                  <CardDescription>{speciesDetails?.commonName || tree.species} - {tree.healthStatus}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Last checked: {new Date(tree.lastCheckedAt || Date.now()).toLocaleDateString()}</p>
                  <Button variant="link" asChild className="p-0 h-auto mt-2 text-primary">
                    <Link href={`/client/trees/${tree.id}`}>{t('viewDetailsLink')}</Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
        ) : (
          <p className="text-muted-foreground">{t('noRecentTrees')}</p>
        )}
      </section>

      <section className="text-center py-6">
        <div className="space-x-4">
            <Button variant="outline" asChild>
                <Link href="/client/trees" className="flex items-center gap-2">
                    <ListTree size={18}/> {t('viewAllTreesButton')}
                </Link>
            </Button>
            <Button variant="outline" asChild>
                <Link href="/client/settings" className="flex items-center gap-2">
                    <Settings size={18}/> {t('accountSettingsButton')}
                </Link>
            </Button>
        </div>
      </section>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
}

function StatCard({ icon, title, value }: StatCardProps) {
  return (
    <Card className="shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium font-headline">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}
