
'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { mockTrees, mockSpecies } from '@/lib/mockData';
import type { Tree, Species, TreeNote, HealthStatus as HealthStatusType } from '@/types/plant'; // Renamed HealthStatus import
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, ClipboardList, CheckCircle } from 'lucide-react';
import { useMemo, useCallback } from 'react'; // Import useCallback
import { HealthStatus as HealthStatusEnum } from '@/types/plant';
import React from 'react'; // Import React

const translations = {
  en: {
    pageTitle: "My Tree Statistics",
    loading: "Loading statistics...",
    loginPrompt: "Please log in to view statistics.",
    loginButton: "Login",
    noTreesTitle: "My Tree Statistics",
    noTreesDescription: "You haven't added any trees yet. Add some trees to see statistics.",
    addFirstTreeButton: "Add Your First Tree",
    growthObservationsTitle: "Growth Observations",
    growthObservationsDescription: "Recent notes related to your trees' growth.",
    noGrowthNotes: "No growth-related notes found.",
    healthBySpeciesTitle: "Health by Species",
    healthBySpeciesDescription: "Health status breakdown for each tree species you track.",
    noSpeciesData: "No species data to display.",
    maintenanceLogTitle: "Maintenance Log",
    maintenanceLogDescription: "Recent maintenance activities inferred from your notes.",
    noMaintenanceNotes: "No maintenance-related notes found. Try adding notes with keywords like 'pruned', 'fertilized', 'watered'.",
    healthy: "Healthy",
    requiresAttention: "Requires Attention",
    diseased: "Diseased",
    unknown: "Unknown",
    treeLinkPrompt: (treeName: string) => `Tree: ${treeName}`,
  },
  fr: {
    pageTitle: "Statistiques de My Tree",
    loading: "Chargement des statistiques...",
    loginPrompt: "Veuillez vous connecter pour voir les statistiques.",
    loginButton: "Connexion",
    noTreesTitle: "Statistiques de My Tree",
    noTreesDescription: "Vous n'avez pas encore ajouté d'arbres. Ajoutez des arbres pour voir les statistiques.",
    addFirstTreeButton: "Ajoutez Votre Premier Arbre",
    growthObservationsTitle: "Observations de Croissance",
    growthObservationsDescription: "Notes récentes relatives à la croissance de vos arbres.",
    noGrowthNotes: "Aucune note relative à la croissance trouvée.",
    healthBySpeciesTitle: "Santé par Espèce",
    healthBySpeciesDescription: "Répartition de l'état de santé pour chaque espèce d'arbre que vous suivez.",
    noSpeciesData: "Aucune donnée d'espèce à afficher.",
    maintenanceLogTitle: "Journal de Maintenance",
    maintenanceLogDescription: "Activités de maintenance récentes déduites de vos notes.",
    noMaintenanceNotes: "Aucune note relative à la maintenance trouvée. Essayez d'ajouter des notes avec des mots-clés comme 'taillé', 'fertilisé', 'arrosé'.",
    healthy: "Sain",
    requiresAttention: "Nécessite Attention",
    diseased: "Malade",
    unknown: "Inconnu",
    treeLinkPrompt: (treeName: string) => `Arbre : ${treeName}`,
  }
};


export default function ClientStatisticsPage() {
  const { user, loading: authLoading, language } = useAuth();

  const t = useCallback((key: keyof typeof translations.en, param?: any) => {
    const lang = language as 'en' | 'fr';
    const translationSet = translations[lang] || translations.en;
    const translationValue = translationSet[key];
    if (typeof translationValue === 'function') {
      return translationValue(param);
    }
    return translationValue || key.toString();
  }, [language]); // Ensure 't' function is recreated when language changes

  const userTrees = useMemo(() => {
    if (!user) return [];
    return mockTrees.filter(tree => tree.userId === user.id);
  }, [user]);

  const growthNotes = useMemo(() => {
    const notes: Array<{ treeName: string; noteText: string; noteDate: string; treeId: string }> = [];
    userTrees.forEach(tree => {
      tree.notes?.forEach(note => {
        if (note.text.toLowerCase().includes('growth') || note.text.toLowerCase().includes('grew') || note.text.toLowerCase().includes('croissance')) {
          notes.push({ treeName: tree.name, noteText: note.text, noteDate: note.createdAt, treeId: tree.id });
        }
      });
    });
    return notes.sort((a, b) => new Date(b.noteDate).getTime() - new Date(a.noteDate).getTime());
  }, [userTrees]);

  const healthBySpeciesData = useMemo(() => {
    const speciesHealth: Record<string, Record<HealthStatusType, number>> = {};
    userTrees.forEach(tree => {
      const speciesInfo = mockSpecies.find(s => s.scientificName === tree.species);
      const speciesName = speciesInfo?.commonName || tree.species;
      if (!speciesHealth[speciesName]) {
        speciesHealth[speciesName] = { 
            [HealthStatusEnum.Healthy]: 0, 
            [HealthStatusEnum.RequiresAttention]: 0, 
            [HealthStatusEnum.Diseased]: 0, 
            [HealthStatusEnum.Unknown]: 0 
        };
      }
      const status = tree.healthStatus || HealthStatusEnum.Unknown;
      speciesHealth[speciesName][status]++;
    });

    return Object.entries(speciesHealth).map(([name, counts]) => ({
      name,
      ...counts,
    }));
  }, [userTrees]);

  const healthColors: Record<HealthStatusType, string> = {
    [HealthStatusEnum.Healthy]: 'hsl(var(--chart-1))',
    [HealthStatusEnum.RequiresAttention]: 'hsl(var(--chart-4))',
    [HealthStatusEnum.Diseased]: 'hsl(var(--chart-5))',
    [HealthStatusEnum.Unknown]: 'hsl(var(--muted))',
  };

  const maintenanceKeywords = ['pruned', 'fertilized', 'treated', 'watered', 'checked', 'inspected', 'mulched', 'taillé', 'fertilisé', 'traité', 'arrosé', 'inspecté'];
  const maintenanceActivities = useMemo(() => {
    const activities: Array<{ treeName: string; activity: string; date: string; treeId: string }> = [];
    userTrees.forEach(tree => {
      tree.notes?.forEach(note => {
        if (maintenanceKeywords.some(keyword => note.text.toLowerCase().includes(keyword))) {
          activities.push({ treeName: tree.name, activity: note.text, date: note.createdAt, treeId: tree.id });
        }
      });
    });
    return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [userTrees]);

  if (authLoading) return <div className="text-center py-10">{t('loading')}</div>;
  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">{t('loginPrompt')}</p>
        <Button asChild><Link href="/auth/login">{t('loginButton')}</Link></Button>
      </div>
    );
  }

  if (userTrees.length === 0) {
    return (
      <div className="space-y-8 text-center py-10">
        <h1 className="text-3xl font-bold font-headline">{t('noTreesTitle')}</h1>
        <p className="text-muted-foreground mt-4">{t('noTreesDescription')}</p>
        <Button asChild className="mt-6 bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link href="/client/trees/add">{t('addFirstTreeButton')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold font-headline">{t('pageTitle')}</h1>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline"><TrendingUp className="text-primary h-6 w-6" /> {t('growthObservationsTitle')}</CardTitle>
          <CardDescription>{t('growthObservationsDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          {growthNotes.length > 0 ? (
            <ul className="space-y-3 max-h-80 overflow-y-auto p-1">
              {growthNotes.map((item, index) => (
                <li key={index} className="p-3 border rounded-md bg-card hover:shadow-md transition-shadow">
                  <p className="font-semibold"><Link href={`/client/trees/${item.treeId}`} className="text-primary hover:underline">{item.treeName}</Link></p>
                  <p className="text-sm text-muted-foreground italic">"{item.noteText}"</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(item.noteDate).toLocaleDateString()}</p>
                </li>
              ))}
            </ul>
          ) : <p className="text-muted-foreground py-4 text-center">{t('noGrowthNotes')}</p>}
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline"><CheckCircle className="text-primary h-6 w-6" /> {t('healthBySpeciesTitle')}</CardTitle>
          <CardDescription>{t('healthBySpeciesDescription')}</CardDescription>
        </CardHeader>
        <CardContent className="h-[400px] pt-6">
          {healthBySpeciesData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={healthBySpeciesData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={120} interval={0} tick={{fontSize: 12}}/>
                <Tooltip />
                <Legend wrapperStyle={{fontSize: "12px"}}/>
                <Bar dataKey={HealthStatusEnum.Healthy} stackId="a" fill={healthColors[HealthStatusEnum.Healthy]} name={t('healthy')} />
                <Bar dataKey={HealthStatusEnum.RequiresAttention} stackId="a" fill={healthColors[HealthStatusEnum.RequiresAttention]} name={t('requiresAttention')} />
                <Bar dataKey={HealthStatusEnum.Diseased} stackId="a" fill={healthColors[HealthStatusEnum.Diseased]} name={t('diseased')} />
                <Bar dataKey={HealthStatusEnum.Unknown} stackId="a" fill={healthColors[HealthStatusEnum.Unknown]} name={t('unknown')} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-muted-foreground py-4 text-center">{t('noSpeciesData')}</p>}
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline"><ClipboardList className="text-primary h-6 w-6" /> {t('maintenanceLogTitle')}</CardTitle>
          <CardDescription>{t('maintenanceLogDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          {maintenanceActivities.length > 0 ? (
            <ul className="space-y-3 max-h-80 overflow-y-auto p-1">
              {maintenanceActivities.map((item, index) => (
                <li key={index} className="p-3 border rounded-md bg-card hover:shadow-md transition-shadow">
                  <p className="font-semibold"><Link href={`/client/trees/${item.treeId}`} className="text-primary hover:underline">{item.treeName}</Link></p>
                  <p className="text-sm text-muted-foreground italic">"{item.activity}"</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(item.date).toLocaleDateString()}</p>
                </li>
              ))}
            </ul>
          ) : <p className="text-muted-foreground py-4 text-center">{t('noMaintenanceNotes')}</p>}
        </CardContent>
      </Card>
    </div>
  );
}

